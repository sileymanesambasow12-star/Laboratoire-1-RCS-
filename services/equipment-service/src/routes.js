import { Router } from "express";
import EquipmentModel from "./models/EquipmentModel.js";
import EquipmentRepository from "./domain/EquipmentRepository.js";
import EquipmentService from "./domain/EquipmentService.js";

const router = Router();
const service = new EquipmentService(new EquipmentRepository(EquipmentModel));
const handle = fn => async (req, res, next) => { try { await fn(req, res); } catch (error) { next(error); } };

router.get("/", handle(async (_req, res) => res.json(await service.list())));
router.get("/:id", handle(async (req, res) => res.json(await service.get(req.params.id))));
router.post("/", handle(async (req, res) => res.status(201).json(await service.create(req.body))));
router.put("/:id/reserve", handle(async (req, res) => res.json(await service.reserve(req.params.id, req.body.quantity))));
router.put("/:id/release", handle(async (req, res) => res.json(await service.release(req.params.id, req.body.quantity))));
router.put("/:id", handle(async (req, res) => res.json(await service.update(req.params.id, req.body))));
router.delete("/:id", handle(async (req, res) => { await service.delete(req.params.id); res.status(204).end(); }));
export default router;
