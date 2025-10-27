import { VehicleService } from "../../application/services/vehicle.service.js";

export class VehicleController {
  static async create(req, res) {
    try {
      const { errors, vehicle } = await VehicleService.create(req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(201).json(vehicle);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async get(req, res) {
    try {
      const { errors, vehicle } = await VehicleService.get(req.params.id);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(vehicle);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async list(req, res) {
    try {
      const { vehicles } = await VehicleService.list();
      return res.status(200).json(vehicles);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async update(req, res) {
    try {
      const { errors, vehicle } = await VehicleService.update(req.params.id, req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(200).json(vehicle);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async restore(req, res) {
    try {
      const {errors, vehicle } = await VehicleService.restore(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      res.status(200).json(vehicle);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async delete(req, res) {
    try {
      const {errors} = await VehicleService.delete(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      return res.sendStatus(204);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }
}
