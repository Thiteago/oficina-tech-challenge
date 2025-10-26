import { Router } from 'express';
import { InventoryController } from '../controllers/inventory.controller.js';
import { authMiddleware, requireRole } from '../../../../../shared/infra/http/middlewares/auth.js';

const router = Router();

router.get('/', authMiddleware, requireRole(['ADMIN', 'MECHANIC']), (req, res) => InventoryController.list(req, res));
router.get('/:id', authMiddleware, requireRole(['ADMIN', 'MECHANIC']), (req, res) => InventoryController.get(req, res));

export default router;