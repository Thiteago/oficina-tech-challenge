import { Router } from "express";
import { VehicleController } from "../controllers/vehicle.controller.js";
import { authMiddleware } from "../../../../../shared/infra/http/middlewares/auth.js";

const router = Router();

router.post("/", authMiddleware, (req, res) => VehicleController.create(req, res));
router.get("/", authMiddleware, (req, res) => VehicleController.list(req, res));
router.get("/:id", authMiddleware, (req, res) => VehicleController.get(req, res));
router.patch("/:id", authMiddleware, (req, res) => VehicleController.update(req, res));
router.patch("/:id/restore",  authMiddleware, (req, res) => VehicleController.restore(req, res));
router.delete("/:id", authMiddleware, (req, res) => VehicleController.delete(req, res));

export default router;
