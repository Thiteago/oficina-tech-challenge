import { VehicleService } from "../../application/services/vehicle.service.js";
import { VehicleRepository } from "../../infra/prisma/vehicle.repository.js";
import { ClientRepository } from "../../../client/infra/prisma/client.repository.js";

const vehicleRepo = new VehicleRepository();
const clientRepo = new ClientRepository();

const vehicleService = new VehicleService(vehicleRepo, clientRepo);

export class VehicleController {
  static async create(req, res) {
    try {
      const { errors, vehicle } = await vehicleService.create(req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(201).json(vehicle);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async get(req, res) {
    try {
      const { errors, vehicle } = await vehicleService.get(req.params.id);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(vehicle);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async list(req, res) {
    try {
      const { vehicles } = await vehicleService.list();
      return res.status(200).json(vehicles);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async update(req, res) {
    try {
      const { errors, vehicle } = await vehicleService.update(req.params.id, req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(200).json(vehicle);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async restore(req, res) {
    try {
      const {errors, vehicle } = await vehicleService.restore(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      res.status(200).json(vehicle);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async delete(req, res) {
    try {
      const { errors } = await vehicleService.delete(req.params.id);
      if (errors?.length > 0) return res.status(400).json({ error: errors });
      return res.sendStatus(204);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }
}
