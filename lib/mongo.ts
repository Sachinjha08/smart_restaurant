import { MongoClient } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & { mongoClientPromise?: Promise<MongoClient> };

export async function restaurantDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured.");
  if (!globalForMongo.mongoClientPromise) {
    globalForMongo.mongoClientPromise = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 }).connect();
  }
  const connection = await globalForMongo.mongoClientPromise;
  return connection.db(process.env.MONGODB_DB_NAME || "smart_restaurant");
}

export function mongoErrorMessage(error: unknown) {
  const failure = error as { name?: string; code?: number; codeName?: string };
  console.error("MongoDB request failed", { name: failure?.name, code: failure?.code, codeName: failure?.codeName });
  if (!process.env.MONGODB_URI) return "MONGODB_URI is missing. Add it to the Render environment variables and redeploy.";
  if (failure?.code === 18 || failure?.codeName === "AuthenticationFailed") {
    return "MongoDB rejected the database login. Check the Atlas database username and password in MONGODB_URI.";
  }
  if (failure?.code === 13 || failure?.codeName === "Unauthorized") {
    return "The MongoDB user is missing database permissions. Grant read and write access to this database in Atlas.";
  }
  if (failure?.name === "MongoServerSelectionError" || failure?.name === "MongoNetworkError" || failure?.name === "MongoParseError" || ["ETIMEOUT", "ENOTFOUND", "ECONNREFUSED", "ECONNRESET"].includes(String(failure?.code))) {
    return "MongoDB could not be reached. Check your internet/DNS connection and allow this computer's public IP in Atlas Network Access.";
  }
  return "MongoDB could not complete this request. Check the Render service logs for the MongoDB error details.";
}
