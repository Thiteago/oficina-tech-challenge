import { Router } from "express";
import { healthLive, healthReady } from "./health.controller.js";

const router = Router();

router.get("/live", healthLive);
router.get("/ready", healthReady);

export default router;