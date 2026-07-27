import express from "express";
import cors from "cors";
import "dotenv/config";
import mongoose from "mongoose";
import routes from "./routes.js";

const app = express();
app.use(cors());
app.use(express.json());
app.get("/health", (_req, res) => res.json({ service: "client-service", status: "UP" }));
app.use("/api/clients", routes);
app.use((error, _req, res, _next) => {
  if (error.name === "CastError") return res.status(400).json({ message: "Identifiant invalide" });
  if (error.code === 11000) return res.status(409).json({ message: "Ce courriel est déjà utilisé" });
  res.status(error.statusCode || 500).json({ message: error.statusCode ? error.message : "Erreur interne du service client" });
});

const port = Number(process.env.PORT || 4001);
await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/eventia_clients");
app.listen(port, () => console.log(`client-service sur le port ${port}`));
