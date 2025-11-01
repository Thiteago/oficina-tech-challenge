import { MechanicService } from '../../application/services/mechanic.service.js';
import { MechanicRepository } from '../../infra/prisma/mechanic.repository.js';
import { UserRepository } from '../../../../identity/auth/infra/prisma/user.repository.js';

const mechanicRepo = new MechanicRepository();
const userRepo = new UserRepository();

const mechanicService = new MechanicService(mechanicRepo, userRepo);

export class MechanicController {
  static async create(req, res) {
    try {
      const { errors, mechanic } = await mechanicService.create(req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(201).json(mechanic);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async get(req, res) {
    try {
      const { errors, mechanic } = await mechanicService.get(req.params.id);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(mechanic);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async list(req, res) {
    try {
      const { mechanics } = await mechanicService.list();
      return res.status(200).json(mechanics);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async update(req, res) {
    try {
      const { errors, mechanic } = await mechanicService.update(req.params.id, req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(200).json(mechanic);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async restore(req, res) {
    try {
      const { errors, mechanic } = await mechanicService.restore(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      res.status(200).json(mechanic);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async delete(req, res) {
    try {
      const { errors } = await mechanicService.delete(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      return res.sendStatus(204);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
}