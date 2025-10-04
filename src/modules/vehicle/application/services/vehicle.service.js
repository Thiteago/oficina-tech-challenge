import { VehicleValidator } from "../validators/vehicle.validator.js";
import { VehicleRepository } from "../../infra/prisma/vehicle.repository.js";
import { ClientRepository } from "../../../client/infra/prisma/client.repository.js";

const vehicleRepository = new VehicleRepository();
const clientRepository = new ClientRepository();
export class VehicleService {
  static async create(data) {
    const validator = new VehicleValidator(data, vehicleRepository, clientRepository);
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
    const validator = new VehicleValidator(data, vehicleRepository, clientRepository);
    const errors = await validator.validateUpdate(id);

    if (errors.length > 0) {
      return { errors };
    }

    const vehicle = await vehicleRepository.update(id, data);
    return { vehicle };
  }

  static async restore(id) {
    const validator = new VehicleValidator(vehicleRepository, clientRepository);
    const errors = await validator.validateRestore(id);

    if (errors.length > 0) return { errors };

    const vehicle = await vehicleRepository.restore(id);
    return { vehicle };
  }

  static async delete(id) {
    const validator = new VehicleValidator(vehicleRepository, clientRepository);
    const errors = await validator.validateDelete(id);
    if (errors.length > 0) {
      return { errors };
    }
    await vehicleRepository.softDelete(id);
    return { success: true };
  }
}
