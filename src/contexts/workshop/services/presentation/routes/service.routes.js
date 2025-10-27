import { Router } from "express";
import { ServiceController } from "../controllers/service.controller.js";
import { authMiddleware, requireRole } from "../../../../../shared/infra/http/middlewares/auth.js";

const router = Router();

router.post("/", authMiddleware, requireRole(["ADMIN"]), (req, res) => ServiceController.create(req, res));
router.get("/:id", authMiddleware, requireRole(["ADMIN", "MECHANIC"]), (req, res) => ServiceController.get(req, res));
router.get("/", authMiddleware, requireRole(["ADMIN", "MECHANIC"]), (req, res) => ServiceController.list(req, res));
router.patch("/:id", authMiddleware, requireRole(["ADMIN"]), (req, res) => ServiceController.update(req, res));
router.delete("/:id", authMiddleware, requireRole(["ADMIN"]), (req, res) => ServiceController.delete(req, res));
router.patch("/:id/restore", authMiddleware, requireRole(["ADMIN"]), (req, res) => ServiceController.restore(req, res));

export default router;