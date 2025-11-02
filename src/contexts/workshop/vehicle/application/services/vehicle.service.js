import { VehicleValidator } from "../validators/vehicle.validator.js";

export class VehicleService {
  constructor(vehicleRepository, clientRepository) {
    this.vehicleRepository = vehicleRepository;
    this.clientRepository = clientRepository;
  }

  async create(data) {
    const validator = new VehicleValidator(data, this.vehicleRepository, this.clientRepository);
    const errors = await validator.validateCreate();

    if (errors && errors.length > 0) return { errors };

    const vehicle = await this.vehicleRepository.create(data);
    return { vehicle };
  }

  async get(id) {
    const vehicle = await this.vehicleRepository.findById(id);
    if (!vehicle) {
      return { errors: ["Veículo não encontrado"] };
    }
    return { vehicle };
  }

  async list() {
    const vehicles = await this.vehicleRepository.findAll();
    return { vehicles };
  }

  async update(id, data) {
    const validator = new VehicleValidator(data, this.vehicleRepository, this.clientRepository);
    const errors = await validator.validateUpdate(id);

    if (errors && errors.length > 0) return { errors };

    const vehicle = await this.vehicleRepository.update(id, data);
    return { vehicle };
  }

  async restore(id) {
    const validator = new VehicleValidator({}, this.vehicleRepository, this.clientRepository);
    const errors = await validator.validateRestore(id);

    if (errors && errors.length > 0) return { errors };

    const vehicle = await this.vehicleRepository.restore(id);
    return { vehicle };
  }

  async delete(id) {
    const validator = new VehicleValidator({}, this.vehicleRepository, this.clientRepository);
    const errors = await validator.validateDelete(id);
    if (errors && errors.length > 0) return { errors };
    await this.vehicleRepository.softDelete(id);
    return { errors };
  }
}
