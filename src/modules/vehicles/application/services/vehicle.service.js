import { VehicleValidator } from "../validators/vehicle.validator.js";
import { VehicleRepository } from "../../infra/prisma/vehicle.repository.js";

const vehicleRepository = new VehicleRepository();

export class VehicleService {
  static async create(data) {
    const validator = new VehicleValidator(data, vehicleRepository);
    const errors = await validator.validateCreate();

    if (errors.length > 0) {
      return { errors };
    }

    const vehicle = await vehicleRepository.create(data);
    return { vehicle };
  }

  static async get(id) {
    const vehicle = await vehicleRepository.findById(id);
    if (!vehicle) {
      return { errors: ["Veículo não encontrado"] };
    }
    return { vehicle };
  }

  static async list() {
    const vehicles = await vehicleRepository.findAll();
    return { vehicles };
  }

  static async update(id, data) {
    const validator = new VehicleValidator(data, vehicleRepository);
    const errors = await validator.validateUpdate(id);

    if (errors.length > 0) {
      return { errors };
    }

    const vehicle = await vehicleRepository.update(id, data);
    return { vehicle };
  }

  static async delete(id) {
    await vehicleRepository.delete(id);
    return { success: true };
  }
}
