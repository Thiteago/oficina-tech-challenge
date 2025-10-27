import { ServicesService } from '../../application/services/services.service.js';
import { ServiceRepository } from '../../infra/prisma/service.repository.js';
import { ResourceRepository } from '../../../../inventory/resources/infra/prisma/resource.repository.js';

const serviceRepository = new ServiceRepository();
const resourceRepository = new ResourceRepository();
const servicesService = new ServicesService(serviceRepository, resourceRepository);

export class ServiceController {
  static async create(req, res) {
    try {
      const { errors, service } = await servicesService.create(req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(201).json(service);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async get(req, res) {
    try {
      const { errors, service } = await servicesService.get(req.params.id);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(service);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async list(req, res) {
    try {
      const { services } = await servicesService.list();
      return res.status(200).json(services);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async update(req, res) {
    try {
      const { errors, service } = await servicesService.update(req.params.id, req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(200).json(service);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async restore(req, res) {
    try {
      const { errors, service } = await servicesService.restore(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      res.status(200).json(service);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async delete(req, res) {
    try {
      const { errors } = await servicesService.delete(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      return res.sendStatus(204);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
}
