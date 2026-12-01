// import mongoose from "mongoose";

// const connectDB = async () => {
//   try {
//     const connection = await mongoose.connect(process.env.MONGO_URI);

//     console.log(`MongoDB connected: ${connection.connection.host}`);
//   } catch (error) {
//     console.error("MongoDB connection failed:", error.message);
    
//   }
// };

// export default connectDB;

import mongoose from "mongoose";

// Serverless-friendly: reuse one connection across requests instead of reconnecting each time.
let cached = global._mongoose;
if (!cached) cached = global._mongoose = { conn: null, promise: null };

const connectDB = async () => {
  if (cached.conn) return cached.conn;

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not set");
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 8000, // fail fast with a clear error instead of hanging ~20s
    });
  }

  try {
    cached.conn = await cached.promise;
    console.log("MongoDB connected");
  } catch (err) {
    cached.promise = null; // allow a retry on the next request
    console.error("MongoDB connection failed:", err.message);
    throw err;
  }
  return cached.conn;
};

export default connectDB;
