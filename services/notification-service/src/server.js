import express from "express";
import cors from "cors";
import "dotenv/config";
import mongoose from "mongoose";
import routes from "./routes.js";
const app = express();
app.use(cors()); app.use(express.json());
app.get("/health", (_req, res) => res.json({ service: "notification-service", status: "UP" }));
app.use("/api/notifications", routes);
app.use((error, _req, res, _next) => res.status(error.statusCode || 500).json({
  message: error.statusCode ? error.message : "Erreur interne du service de notifications"
}));
const port = Number(process.env.PORT || 4004);
await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/eventia_notifications");
app.listen(port, () => console.log(`notification-service sur le port ${port}`));
