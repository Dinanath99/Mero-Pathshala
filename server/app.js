import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import connectDB from "./database/db.js";
import courseRoute from "./routes/course.route.js";
import courseProgressRoute from "./routes/courseProgress.route.js";
import mediaRoute from "./routes/media.route.js";
import purchaseRoute from "./routes/purchaseCourse.route.js";
import userRoute from "./routes/user.route.js";
import chatRoute from "./routes/chat.route.js";
import enrollmentRoute from "./routes/enrollment.route.js";

const app = express();

// default middleware
app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/v1", async (_req, res, next) => {
  if (!process.env.SECRET_KEY) {
    return res.status(503).json({ message: "Authentication is not configured" });
  }
  try {
    await connectDB();
  } catch {
    return res.status(503).json({ message: "Database unavailable" });
  }
  next();
});

// apis
app.use("/api/v1/media", mediaRoute);
app.use("/api/v1/user", userRoute);
app.use("/api/v1/course", courseRoute);
app.use("/api/v1/purchase", purchaseRoute);
app.use("/api/v1/progress", courseProgressRoute);
app.use("/api/v1/ai", chatRoute);
app.use("/api/v1/enrollment", enrollmentRoute);

export default app;
