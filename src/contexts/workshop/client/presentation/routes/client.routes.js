import { Router } from 'express';
import { ClientController } from '../controllers/client.controller.js';
import { authMiddleware, requireRole } from '../../../../../shared/infra/http/middlewares/auth.js';

const router = Router();

router.get('/', authMiddleware, requireRole(['ADMIN']), (req, res) => ClientController.list(req, res));
router.get('/:id', authMiddleware, requireRole(['ADMIN', 'CLIENT']), (req, res) => ClientController.get(req, res));
router.post('/', authMiddleware, requireRole(['ADMIN', 'CLIENT']), (req, res) => ClientController.create(req, res));
router.patch('/:id/restore', authMiddleware, requireRole(['ADMIN', 'CLIENT']), (req, res) => ClientController.restore(req, res));
router.patch('/:id', authMiddleware, requireRole(['ADMIN', 'CLIENT']), (req, res) => ClientController.update(req, res));
router.delete('/:id', authMiddleware, requireRole(['ADMIN', 'CLIENT']), (req, res) => ClientController.delete(req, res));
router.post('/findByDocument', authMiddleware, requireRole(['ADMIN', 'CLIENT']), (req, res) => ClientController.findByDocument(req, res));

export default router;