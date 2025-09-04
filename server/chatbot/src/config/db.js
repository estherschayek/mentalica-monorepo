// config/db.js
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

export default async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected to:", conn.connection.name); 
  } catch (err) {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  }
}
