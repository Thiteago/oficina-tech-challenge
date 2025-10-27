import { ClientService } from "../../application/services/client.service.js";

export class ClientController {
  static async get(req, res) {
    try {
      const { errors, client } = await ClientService.get(req.params.id);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(client);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async list(req, res) {
    try {
      const { clients } = await ClientService.list();
      return res.status(200).json(clients);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async create(req, res) {
    try {
      const { errors, client } = await ClientService.create(req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(201).json(client);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async update(req, res) {
    try {
      const { errors, client } = await ClientService.update(req.params.id, req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(200).json(client);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async restore(req, res) {
    try {
      const { errors, client } = await ClientService.restore(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(200).json(client);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async delete(req, res) {
    try {
      const {errors} = await ClientService.delete(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(204).send();
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async findByDocument(req, res) {
    try {
      const { errors, client } = await ClientService.findByDocument(req.body.document);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(client);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }
}