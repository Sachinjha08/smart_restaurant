import { restaurantDatabase } from "@/lib/mongo";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const restaurant = new URL(request.url).searchParams.get("restaurant");
    const db = await restaurantDatabase();
    const customers = await db.collection("customers").find(restaurant ? { restaurantId: restaurant } : {}).sort({ lastVisitAt: -1 }).limit(500).toArray();
    const orders = await db.collection("guestOrders").find(restaurant ? { restaurantId: restaurant } : {}).sort({ createdAt: -1 }).limit(500).toArray();
    const alerts = await db.collection("tableAlerts").find(restaurant ? { restaurantId: restaurant, status: "open" } : { status: "open" }).sort({ createdAt: -1 }).limit(100).toArray();
    const reviews = await db.collection("guestReviews").find(restaurant ? { restaurantId: restaurant } : {}).sort({ createdAt: -1 }).limit(100).toArray();
    return Response.json({ customers: customers.map(({ _id, ...customer }) => ({ ...customer, id: String(_id) })), orders: orders.map(({ _id, ...order }) => ({ ...order, id: String(_id) })), alerts: alerts.map(({ _id, ...alert }) => ({ ...alert, id: String(_id) })), reviews: reviews.map(({ _id, ...review }) => ({ ...review, id: String(_id) })) });
  } catch {
    return Response.json({ error: process.env.MONGODB_URI ? "MongoDB is not responding. Check that the MongoDB service is running." : "MONGODB_URI is missing. Add it to .env and restart the dev server." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
    const phone = typeof body.phone === "string" ? body.phone.replace(/[^\d+]/g, "").slice(0, 16) : "";
    const restaurantId = typeof body.restaurantId === "string" ? body.restaurantId.slice(0, 100) : "";
    const table = typeof body.table === "string" ? body.table.slice(0, 20) : "";
    const items = Array.isArray(body.items) ? body.items.slice(0, 100).map((item: { name?: unknown; quantity?: unknown; price?: unknown }) => ({ name: String(item.name ?? "").slice(0, 120), quantity: Math.max(1, Math.min(100, Number(item.quantity) || 1)), price: Math.max(0, Number(item.price) || 0) })) : [];
    const total = Number(body.total);
    if (name.length < 2 || phone.replace(/\D/g, "").length < 10 || !restaurantId || !table || items.length === 0 || !Number.isFinite(total) || total < 0) {
      return Response.json({ error: "Enter a valid name, 10 digit phone number, and at least one order item." }, { status: 400 });
    }
    const db = await restaurantDatabase();
    const now = new Date();
    const customer = await db.collection("customers").findOneAndUpdate(
      { restaurantId, phone },
      { $set: { name, lastVisitAt: now }, $setOnInsert: { restaurantId, phone, createdAt: now }, $inc: { visitCount: 1 } },
      { upsert: true, returnDocument: "after" },
    );
    const order = { customerId: customer?._id, customerName: name, phone, restaurantId, table, items, total: Math.round(total * 100) / 100, paymentStatus: "unverified", orderStatus: "placed", estimatedMinutes: 20, createdAt: now };
    const result = await db.collection("guestOrders").insertOne(order);
    return Response.json({ customerId: String(customer?._id), orderId: String(result.insertedId), estimatedMinutes: 20 }, { status: 201 });
  } catch {
    return Response.json({ error: process.env.MONGODB_URI ? "Could not save this visit because MongoDB is not responding. Check that the MongoDB service is running." : "MONGODB_URI is missing. Add it to .env and restart the dev server." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const restaurantId = typeof body.restaurantId === "string" ? body.restaurantId.slice(0, 100) : "";
    const table = typeof body.table === "string" ? body.table.slice(0, 20) : "";
    const type = body.type === "review" ? "review" : body.type === "alert" ? "alert" : "";
    if (!restaurantId || !table || !type) return Response.json({ error: "Restaurant, table, and request type are required." }, { status: 400 });
    const db = await restaurantDatabase();
    if (type === "alert") {
      const result = await db.collection("tableAlerts").insertOne({ restaurantId, table, status: "open", createdAt: new Date() });
      return Response.json({ saved: true, id: String(result.insertedId) }, { status: 201 });
    }
    const rating = Number(body.rating);
    const message = typeof body.message === "string" ? body.message.trim().slice(0, 1000) : "";
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return Response.json({ error: "Choose a rating from 1 to 5." }, { status: 400 });
    await db.collection("guestReviews").insertOne({ restaurantId, table, rating, message, createdAt: new Date() });
    return Response.json({ saved: true }, { status: 201 });
  } catch {
    return Response.json({ error: process.env.MONGODB_URI ? "Could not save this request." : "MONGODB_URI is missing." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const orderId = typeof body.orderId === "string" ? body.orderId : "";
    const status = typeof body.status === "string" ? body.status.toLowerCase() : "";
    if (!/^[a-f\d]{24}$/i.test(orderId) || !["placed", "preparing", "ready", "served"].includes(status)) {
      return Response.json({ error: "Invalid order status update." }, { status: 400 });
    }
    const { ObjectId } = await import("mongodb");
    const result = await (await restaurantDatabase()).collection("guestOrders").updateOne(
      { _id: new ObjectId(orderId) },
      { $set: { orderStatus: status, updatedAt: new Date() } },
    );
    if (!result.matchedCount) return Response.json({ error: "Order not found." }, { status: 404 });
    return Response.json({ saved: true });
  } catch {
    return Response.json({ error: process.env.MONGODB_URI ? "Could not update order status in MongoDB." : "MONGODB_URI is missing." }, { status: 503 });
  }
}
