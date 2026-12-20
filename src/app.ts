import express from "express";
import globalErrorHandler from "./middleware/globalErrorHandler.js";
import { authRoutes } from "./modules/auth/auth.route.js";
import { eventRoutes } from "./modules/event/event.route.js";

const app = express();

app.use(express.json());

app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/events", eventRoutes);

app.get("/", (req, res) => {
  res.json({ success: true, message: "EventHive API is running" });
});

// Global Error Handler
app.use(globalErrorHandler);

export default app;
