import { restaurantDatabase } from "@/lib/mongo";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const restaurantId = new URL(request.url).searchParams.get("restaurant")?.trim();
  if (!restaurantId) return Response.json({ error: "Restaurant id is required." }, { status: 400 });

  try {
    const settings = await (await restaurantDatabase())
      .collection("restaurantSettings")
      .findOne({ restaurantId }, { projection: { _id: 0, email: 1, phone: 1 } });
    return Response.json({ email: settings?.email ?? "hello@bloomandbirch.com", phone: settings?.phone ?? "+1 (555) 012-3456" });
  } catch {
    return Response.json({ error: process.env.MONGODB_URI ? "Could not load saved restaurant contact details." : "MONGODB_URI is missing." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const restaurantId = typeof body.restaurantId === "string" ? body.restaurantId.trim().slice(0, 100) : "";
    const email = typeof body.email === "string" ? body.email.trim().slice(0, 254) : "";
    const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 32) : "";
    if (!restaurantId || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.replace(/\D/g, "").length < 7) {
      return Response.json({ error: "Enter a valid email and phone number." }, { status: 400 });
    }

    const result = await (await restaurantDatabase()).collection("restaurantSettings").updateOne(
      { restaurantId },
      { $set: { restaurantId, email, phone, updatedAt: new Date() } },
      { upsert: true },
    );
    return Response.json({ saved: true, id: result.upsertedId ? String(result.upsertedId) : restaurantId });
  } catch {
    return Response.json({ error: process.env.MONGODB_URI ? "Could not save restaurant contact details. Check the MongoDB connection." : "MONGODB_URI is missing." }, { status: 503 });
  }
}
