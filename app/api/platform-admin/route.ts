import { ObjectId } from "mongodb";
import { isPlatformAdmin } from "@/lib/platform-admin-auth";
import { restaurantDatabase } from "@/lib/mongo";

export const runtime = "nodejs";

const allowedPermissions = ["orders", "kitchen", "menu", "tables", "customers", "team", "payments", "reviews", "settings"] as const;

export async function GET(request: Request) {
  if (!isPlatformAdmin(request)) return Response.json({ error: "Admin sign-in required." }, { status: 401 });
  try {
    const db = await restaurantDatabase();
    const [restaurants, charges, payments] = await Promise.all([
      db.collection("platformRestaurants").find({}).sort({ createdAt: -1 }).limit(500).toArray(),
      db.collection("platformCharges").find({}).sort({ dueDate: -1 }).limit(1000).toArray(),
      db.collection("platformPayments").find({}).sort({ receivedAt: -1 }).limit(1000).toArray(),
    ]);
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);
    const paidThisMonth = payments.filter((payment) => payment.receivedAt instanceof Date && payment.receivedAt >= thisMonth).reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    return Response.json({
      restaurants: restaurants.map(({ _id, ...restaurant }) => ({ ...restaurant, id: String(_id) })),
      charges: charges.map(({ _id, ...charge }) => ({ ...charge, id: String(_id) })),
      payments: payments.map(({ _id, ...payment }) => ({ ...payment, id: String(_id) })),
      metrics: {
        restaurants: restaurants.length,
        authorized: restaurants.filter((restaurant) => restaurant.accessEnabled).length,
        monthlyRevenue: paidThisMonth,
        outstanding: charges.filter((charge) => charge.status === "due" || charge.status === "partial").reduce((sum, charge) => sum + Math.max(0, Number(charge.amount || 0) - Number(charge.paidAmount || 0)), 0),
      },
    });
  } catch {
    return Response.json({ error: "Could not load platform records from MongoDB." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!isPlatformAdmin(request)) return Response.json({ error: "Admin sign-in required." }, { status: 401 });
  try {
    const body = await request.json();
    const action = String(body.action ?? "");
    const db = await restaurantDatabase();

    if (action === "restaurant") {
      const name = typeof body.name === "string" ? body.name.trim().slice(0, 120) : "";
      const ownerName = typeof body.ownerName === "string" ? body.ownerName.trim().slice(0, 120) : "";
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 254) : "";
      const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 32) : "";
      const address = typeof body.address === "string" ? body.address.trim().slice(0, 500) : "";
      const gstNumber = typeof body.gstNumber === "string" ? body.gstNumber.trim().slice(0, 30) : "";
      const frequency = body.frequency === "annual" ? "annual" : body.frequency === "monthly" ? "monthly" : "";
      const amount = Number(body.amount);
      const accessEnabled = body.accessEnabled === true;
      const permissions = Array.isArray(body.permissions) ? body.permissions.filter((permission: unknown) => allowedPermissions.includes(permission as (typeof allowedPermissions)[number])) : [];
      if (name.length < 2 || ownerName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.replace(/\D/g, "").length < 7 || address.length < 5 || !frequency || !Number.isFinite(amount) || amount < 0) {
        return Response.json({ error: "Enter the restaurant, owner, contact, address, and a valid billing plan." }, { status: 400 });
      }

      const now = new Date();
      const restaurant = { name, ownerName, email, phone, address, gstNumber, frequency, amount: Math.round(amount * 100) / 100, accessEnabled, permissions: accessEnabled ? permissions : [], createdAt: now, updatedAt: now };
      const created = await db.collection("platformRestaurants").insertOne(restaurant);
      await db.collection("restaurantSettings").updateOne(
        { restaurantId: String(created.insertedId) },
        { $set: { restaurantId: String(created.insertedId), email, phone, restaurantName: name, address, updatedAt: now } },
        { upsert: true },
      );
      let chargeId: string | null = null;
      if (restaurant.amount > 0) {
        const due = await db.collection("platformCharges").insertOne({ restaurantId: String(created.insertedId), amount: restaurant.amount, paidAmount: 0, frequency, periodKey: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`, periodStart: now, dueDate: now, status: "due", createdAt: now });
        chargeId = String(due.insertedId);
      }
      return Response.json({ id: String(created.insertedId), chargeId }, { status: 201 });
    }

    if (action === "access") {
      const restaurantId = typeof body.restaurantId === "string" ? body.restaurantId : "";
      if (!ObjectId.isValid(restaurantId)) return Response.json({ error: "Invalid restaurant id." }, { status: 400 });
      const accessEnabled = body.accessEnabled === true;
      const permissions = Array.isArray(body.permissions) ? body.permissions.filter((permission: unknown) => allowedPermissions.includes(permission as (typeof allowedPermissions)[number])) : [];
      const result = await db.collection("platformRestaurants").updateOne({ _id: new ObjectId(restaurantId) }, { $set: { accessEnabled, permissions: accessEnabled ? permissions : [], updatedAt: new Date() } });
      if (!result.matchedCount) return Response.json({ error: "Restaurant not found." }, { status: 404 });
      return Response.json({ saved: true });
    }

    if (action === "charge") {
      const restaurantId = typeof body.restaurantId === "string" ? body.restaurantId : "";
      if (!ObjectId.isValid(restaurantId)) return Response.json({ error: "Invalid restaurant id." }, { status: 400 });
      const restaurant = await db.collection("platformRestaurants").findOne({ _id: new ObjectId(restaurantId) });
      if (!restaurant || Number(restaurant.amount) <= 0) return Response.json({ error: "A restaurant with a plan fee is required." }, { status: 404 });
      const latestCharge = await db.collection("platformCharges").findOne({ restaurantId }, { sort: { periodStart: -1 } });
      const periodStart = latestCharge ? new Date(latestCharge.periodStart) : new Date(restaurant.createdAt);
      if (restaurant.frequency === "annual") periodStart.setFullYear(periodStart.getFullYear() + 1);
      else periodStart.setMonth(periodStart.getMonth() + 1);
      const periodKey = restaurant.frequency === "annual" ? String(periodStart.getFullYear()) : `${periodStart.getFullYear()}-${String(periodStart.getMonth() + 1).padStart(2, "0")}`;
      const alreadyExists = await db.collection("platformCharges").findOne({ restaurantId, periodKey });
      if (alreadyExists) return Response.json({ error: "A charge for this billing period already exists." }, { status: 409 });
      const due = await db.collection("platformCharges").insertOne({ restaurantId, amount: restaurant.amount, paidAmount: 0, frequency: restaurant.frequency, periodKey, periodStart, dueDate: periodStart, status: "due", createdAt: new Date() });
      return Response.json({ chargeId: String(due.insertedId) }, { status: 201 });
    }

    if (action === "payment") {
      const chargeId = typeof body.chargeId === "string" ? body.chargeId : "";
      const amount = Number(body.amount);
      const method = typeof body.method === "string" ? body.method.trim().slice(0, 60) : "Manual";
      const reference = typeof body.reference === "string" ? body.reference.trim().slice(0, 120) : "";
      if (!ObjectId.isValid(chargeId) || !Number.isFinite(amount) || amount <= 0 || !method) return Response.json({ error: "Enter a valid charge, payment amount, and method." }, { status: 400 });
      const chargeCollection = db.collection("platformCharges");
      const charge = await chargeCollection.findOne({ _id: new ObjectId(chargeId) });
      if (!charge) return Response.json({ error: "Charge not found." }, { status: 404 });
      const balance = Math.max(0, Number(charge.amount) - Number(charge.paidAmount || 0));
      if (amount > balance) return Response.json({ error: `Payment is greater than the remaining balance of ₹${balance.toFixed(2)}.` }, { status: 400 });
      const receivedAt = new Date();
      await db.collection("platformPayments").insertOne({ restaurantId: charge.restaurantId, chargeId, amount: Math.round(amount * 100) / 100, method, reference, receivedAt, recordedAt: receivedAt });
      const paidAmount = Number(charge.paidAmount || 0) + amount;
      await chargeCollection.updateOne({ _id: charge._id }, { $set: { paidAmount, status: paidAmount >= Number(charge.amount) ? "paid" : "partial", paidAt: paidAmount >= Number(charge.amount) ? receivedAt : null, updatedAt: receivedAt } });
      return Response.json({ saved: true });
    }

    return Response.json({ error: "Unsupported platform admin action." }, { status: 400 });
  } catch {
    return Response.json({ error: "Could not save this platform admin record to MongoDB." }, { status: 503 });
  }
}
