import express from "express";
import UserController from "../controllers/user.controller.js";
import { authMiddleware, requireRole } from "../../../../../shared/infra/http/middlewares/auth.js";

const router = express.Router();
const userController = new UserController();

router.get("/current_user", authMiddleware, (req, res) => userController.currentUser(req, res));

router.get("/:id", authMiddleware, requireRole(["ADMIN"]), (req, res) => userController.getUser(req, res));
router.patch("/:id", authMiddleware, requireRole(["ADMIN"]), (req, res) => userController.updateUser(req, res));
router.delete("/:id", authMiddleware, requireRole(["ADMIN"]), (req, res) => userController.deactivateUser(req, res));

export default router;