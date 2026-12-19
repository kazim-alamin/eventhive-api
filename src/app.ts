import express from "express";
import globalErrorHandler from "./middleware/globalErrorHandler.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ success: true, message: "EventHive API is running" });
});

// Global Error Handler
app.use(globalErrorHandler);

export default app;
