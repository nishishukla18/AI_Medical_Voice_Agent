// import "dotenv/config";
// import express from "express";
// import cors from "cors";
// import cookieParser from "cookie-parser";
// import http from "http";
// import { Server } from "socket.io";

// import connectDB from "./config/db.js";

// import authRoutes from "./routes/authRoutes.js";
// import postRoutes from "./routes/postRoutes.js";
// import commentRoutes from "./routes/commentRoutes.js";
// import aiRoutes from "./routes/aiRoutes.js"
// import moodRoutes from "./routes/moodRoutes.js"
// import chatRoutes from "./routes/chatRoutes.js"
// import sosRoutes from "./routes/sosRoutes.js"
// import journalRoutes from "./routes/journalRoutes.js"

// import setupChatSocket from "./sockets/chatSocket.js";



// connectDB();

// const app = express();

// const server = http.createServer(app);

// const io = new Server(server, {
//   cors: {
//     origin: process.env.CLIENT_URL,
//     credentials: true
//   }
// });

// app.use(
//   cors({
//     origin: process.env.CLIENT_URL,
//     credentials: true
//   })
// );

// app.use(express.json());

// app.use(cookieParser());

// app.get("/", (req, res) => {
//   res.json({
//     message: "Anonymous Community API running"
//   });
// });

// app.use(
//   "/api/auth",
//   authRoutes
// );

// app.use(
//   "/api/posts",
//   postRoutes
// );

// app.use(
//   "/api/comments",
//   commentRoutes
// );

// app.use(
//   "/api/ai",
//   aiRoutes
// );

// app.use(
//   "/api/moods",
//   moodRoutes
// );

// app.use(
//   "/api/chat",
//   chatRoutes
// );

// app.use(
//   "/api/sos",
//   sosRoutes
// );

// app.use(
//   "/api/journal",
//   journalRoutes
// );

// setupChatSocket(io);

// const PORT =
//   process.env.PORT || 5000;

// server.listen(PORT, () => {
//   console.log(
//     `Server running on port ${PORT}`
//   );
// });

import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import moodRoutes from "./routes/moodRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import sosRoutes from "./routes/sosRoutes.js";
import journalRoutes from "./routes/journalRoutes.js";

import setupChatSocket from "./sockets/chatSocket.js";


connectDB();

const app = express();

// Needed on Vercel/Render/etc. so secure cookies work behind their proxy
app.set("trust proxy", 1);

const server = http.createServer(app);


/* ---------- CORS ----------
   CLIENT_URL can hold one or several origins, comma separated, e.g.
   http://localhost:5173,https://ai-medical-voice-agent-d2s8.vercel.app
   Trailing slashes are ignored. */
const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // no origin = server-to-server or tools like curl/Postman
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false); // CORS headers omitted, browser blocks it
  },
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization", "x-journal-token"],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
};

const io = new Server(server, { cors: corsOptions });

app.use(cors(corsOptions));

app.use(express.json());

app.use(cookieParser());


app.get("/", (req, res) => {
  res.json({
    message: "Anonymous Community API running"
  });
});

app.use("/api/auth", authRoutes);

app.use("/api/posts", postRoutes);

app.use("/api/comments", commentRoutes);

app.use("/api/ai", aiRoutes);

app.use("/api/moods", moodRoutes);

app.use("/api/chat", chatRoutes);

app.use("/api/sos", sosRoutes);

app.use("/api/journal", journalRoutes);

setupChatSocket(io);


const PORT = process.env.PORT || 5000;

// Vercel runs the exported app as a serverless function and does not allow listen().
// Locally (and on Render/Railway) we start a normal server, which Socket.IO needs.
if (!process.env.VERCEL) {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;