import { Router } from "express";
import ClientModel from "./models/ClientModel.js";
import ClientRepository from "./domain/ClientRepository.js";
import ClientService from "./domain/ClientService.js";

const router = Router();
const service = new ClientService(new ClientRepository(ClientModel));
const handle = fn => async (req, res, next) => { try { await fn(req, res); } catch (error) { next(error); } };

router.get("/", handle(async (_req, res) => res.json(await service.list())));
router.get("/:id", handle(async (req, res) => res.json(await service.get(req.params.id))));
router.post("/", handle(async (req, res) => res.status(201).json(await service.create(req.body))));
router.put("/:id", handle(async (req, res) => res.json(await service.update(req.params.id, req.body))));
router.delete("/:id", handle(async (req, res) => { await service.delete(req.params.id); res.status(204).end(); }));
export default router;
