import express from "express";
import cors from "cors";
import "dotenv/config";
import mongoose from "mongoose";
import routes from "./routes.js";
const app = express();
app.use(cors()); app.use(express.json());
app.get("/health", (_req, res) => res.json({ service: "equipment-service", status: "UP" }));
app.use("/api/equipments", routes);
app.use((error, _req, res, _next) => {
  if (error.name === "CastError") return res.status(400).json({ message: "Identifiant invalide" });
  res.status(error.statusCode || 500).json({ message: error.statusCode ? error.message : "Erreur interne du service matériel" });
});
const port = Number(process.env.PORT || 4002);
await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/eventia_equipments");
app.listen(port, () => console.log(`equipment-service sur le port ${port}`));
