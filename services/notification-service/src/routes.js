import { Router } from "express";
import NotificationModel from "./models/NotificationModel.js";
import NotificationRepository from "./domain/NotificationRepository.js";
import NotificationService from "./domain/NotificationService.js";

const router = Router();
const service = new NotificationService(new NotificationRepository(NotificationModel));
const handle = fn => async (req, res, next) => { try { await fn(req, res); } catch (error) { next(error); } };
router.get("/", handle(async (_req, res) => res.json(await service.list())));
router.post("/", handle(async (req, res) => res.status(201).json(await service.create(req.body))));
export default router;
