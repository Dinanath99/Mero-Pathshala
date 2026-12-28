import mongoose from "mongoose";

let pending;
export default async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  const uri = process.env.MONGO_URI || process.env.MONGO ||
    (!process.env.VERCEL && "mongodb://localhost:27017/meropathsala");
  if (!uri) throw new Error("MongoDB is not configured");
  pending ??= mongoose.connect(uri, { serverSelectionTimeoutMS: 5000, maxPoolSize: 5 })
    .finally(() => { pending = undefined; });
  await pending;
}
