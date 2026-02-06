import express from "express";
import { AuthController} from "../controllers/auth.controller.js";
import { internalAuth } from '../../../../../shared/infra/http/middlewares/auth.js';

const router = express.Router();

router.post("/login", (req, res) => AuthController.login(req, res));
router.post("/register", (req, res) => AuthController.register(req, res));
router.post("/refresh", (req, res) => AuthController.refresh(req, res));
router.post("/validate-user", internalAuth, (req, res) => AuthController.validateUser(req, res));

export default router;