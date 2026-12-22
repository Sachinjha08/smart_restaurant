import { MongoClient } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & { mongoClientPromise?: Promise<MongoClient> };

export async function restaurantDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured.");
  if (!globalForMongo.mongoClientPromise) globalForMongo.mongoClientPromise = new MongoClient(uri).connect();
  const connection = await globalForMongo.mongoClientPromise;
  return connection.db(process.env.MONGODB_DB_NAME || "smart_restaurant");
}
