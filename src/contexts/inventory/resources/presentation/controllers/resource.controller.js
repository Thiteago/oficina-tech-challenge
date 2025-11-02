import { ResourceService } from '../../application/services/resource.service.js';
import { ResourceRepository } from '../../infra/prisma/resource.repository.js';

const resourceRepository = new ResourceRepository();
const resourceService = new ResourceService(resourceRepository);
export class ResourceController {
  static async create(req, res) {
    try {
      const { errors, resource } = await resourceService.create(req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(201).json(resource);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async list(req, res) {
    try {
      const { resources } = await resourceService.list();
      return res.status(200).json(resources);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async get(req, res) {
    try {
      const { errors, resource } = await resourceService.get(req.params.id);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(resource);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async update(req, res) {
    try {
      const { errors, resource } = await resourceService.update(req.params.id, req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(200).json(resource);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async delete(req, res) {
    try {
      const {errors} = await resourceService.delete(req.params.id);
      if (errors?.length > 0) return res.status(400).json({ error: errors });
      return res.sendStatus(204);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async restore(req, res) {
    try {
      const {errors, resource } = await resourceService.restore(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(200).json(resource);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }
}