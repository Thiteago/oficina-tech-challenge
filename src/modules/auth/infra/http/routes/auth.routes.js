import express from "express";
import AuthController from "../../../infra/http/controllers/auth.controller.js";
import { authMiddleware } from "../../../../../shared/infra/http/middlewares/auth.js";

const router = express.Router();

const authController = new AuthController();

router.post("/login", (req, res) => authController.login(req, res));
router.post("/register", (req, res) => authController.register(req, res));
router.post("/refresh", (req, res) => authController.refresh(req, res));

router.get("/current_user", authMiddleware, (req, res) => authController.currentUser(req, res));

export default router;