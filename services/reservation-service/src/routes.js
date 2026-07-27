import { Router } from "express";
import ReservationModel from "./models/ReservationModel.js";
import ReservationRepository from "./domain/ReservationRepository.js";
import ReservationService from "./domain/ReservationService.js";

const router = Router();
const service = new ReservationService(new ReservationRepository(ReservationModel));
const handle = fn => async (req, res, next) => { try { await fn(req, res); } catch (error) { next(error); } };
router.get("/", handle(async (_req, res) => res.json(await service.list())));
router.get("/:id", handle(async (req, res) => res.json(await service.get(req.params.id))));
router.post("/", handle(async (req, res) => res.status(201).json(await service.create(req.body))));
router.patch("/:id/cancel", handle(async (req, res) => res.json(await service.cancel(req.params.id))));
router.put("/:id/cancel", handle(async (req, res) => res.json(await service.cancel(req.params.id))));
export default router;
