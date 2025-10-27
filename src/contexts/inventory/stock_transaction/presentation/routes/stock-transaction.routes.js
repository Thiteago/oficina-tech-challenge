import { Router } from 'express';
import { StockTransactionController } from '../controllers/stock-transaction.controller.js';
import { authMiddleware, requireRole } from '../../../../../shared/infra/http/middlewares/auth.js';

const router = Router();

router.post('/', authMiddleware, requireRole(['ADMIN', 'MECHANIC']), (req, res) => StockTransactionController.create(req, res));
router.get('/', authMiddleware, requireRole(['ADMIN', 'MECHANIC']), (req, res) => StockTransactionController.list(req, res));
router.get('/:id', authMiddleware, requireRole(['ADMIN', 'MECHANIC']), (req, res) => StockTransactionController.get(req, res));
router.delete('/:id', authMiddleware, requireRole(['ADMIN']), (req, res) => StockTransactionController.delete(req, res));

export default router;