import { ServicesService } from '../../application/services/services.service.js';

export class ServiceController {
  static async create(req, res) {
    try {
      const { errors, service } = await ServicesService.create(req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(201).json(service);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async get(req, res) {
    try {
      const { errors, service } = await ServicesService.get(req.params.id);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(service);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async list(req, res) {
    try {
      const { services } = await ServicesService.list();
      return res.status(200).json(services);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async update(req, res) {
    try {
      const { errors, service } = await ServicesService.update(req.params.id, req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(200).json(service);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async restore(req, res) {
    try {
      const { errors, service } = await ServicesService.restore(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      res.status(200).json(service);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async delete(req, res) {
    try {
      const { errors } = await ServicesService.delete(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      return res.sendStatus(204);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
}
