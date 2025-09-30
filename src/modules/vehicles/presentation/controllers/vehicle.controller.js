import { VehicleRepository } from "../../infra/prisma/vehicle.repository.js";
import { VehicleValidator } from "../../application/validators/vehicle.validator.js";

const vehicleRepository = new VehicleRepository();
const vehicleValidator = new VehicleValidator(vehicleRepository);

export class VehicleController {
  static async create(req, res) {
    try {
      const errors = vehicleValidator.validateCreate(req.body);
      if (errors.length > 0) {
        return res.status(400).json({ error: errors });
      }
      const vehicle = await vehicleRepository.create(req.body);
      res.status(201).json(vehicle);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async get(req, res) {
    try {
      const vehicle = await vehicleRepository.findById(req.params.id);
      if (!vehicle) {
        return res.status(404).json({ error: "Veículo não encontrado" });
      }
      res.json(vehicle);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async list(req, res) {
    try {
      const vehicles = await vehicleRepository.findAll();
      res.json(vehicles);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async update(req, res) {
    try {
      const errors = vehicleValidator.validateUpdate(req.body);
      if (errors.length > 0) {
        return res.status(400).json({ error: errors });
      }

      const vehicle = await vehicleRepository.update(req.params.id, req.body);
      res.json(vehicle);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async delete(req, res) {
    try {
      await vehicleRepository.delete(req.params.id);
      res.status(204).json({ message: "Veículo Deletado" });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  }
}
