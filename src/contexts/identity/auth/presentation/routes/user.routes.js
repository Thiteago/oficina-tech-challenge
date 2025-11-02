import express from "express";
import {UserController} from "../controllers/user.controller.js";
import { authMiddleware, requireRole } from "../../../../../shared/infra/http/middlewares/auth.js";

const router = express.Router();

router.get("/current_user", authMiddleware, (req, res) => UserController.currentUser(req, res));

router.get("/:id", authMiddleware, requireRole(["ADMIN"]), (req, res) => UserController.getUser(req, res));
router.patch("/:id", authMiddleware, requireRole(["ADMIN"]), (req, res) => UserController.updateUser(req, res));
router.delete("/:id", authMiddleware, requireRole(["ADMIN"]), (req, res) => UserController.deactivateUser(req, res));
router.get("/", authMiddleware, requireRole(["ADMIN"]), (req, res) => UserController.listUsers(req, res));

export default router;