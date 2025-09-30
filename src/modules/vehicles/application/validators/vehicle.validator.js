import prisma from "../../../../shared/infra/database/prisma.js";
import { Plate } from "../../domain/value-objects/plate.vo.js";

export class VehicleValidator {
  constructor(vehicleRepository) {
    this.vehicleRepository = vehicleRepository;
  }

  async validateBase(data) {
    const errors = [];
    const { make, model, year, vin, licensePlate, clientId } = data || {};

    if (!make) errors.push("Marca é obrigatória");
    if (!model) errors.push("Modelo é obrigatório");
    if (!year || year < 1886) errors.push("Ano é inválido");
    if (!vin) errors.push("VIN é obrigatório");
    if (!licensePlate) errors.push("Placa é obrigatória");
    if (!clientId) errors.push("ID do cliente é obrigatório");
    
    if (clientId) {
      const clientExists = await prisma.client.findUnique({ where: { id: clientId } });
      if (!clientExists) errors.push("Cliente não existente");
    }

    return errors;
  }

  async validateCreate(data) {
    const errors = await this.validateBase(data);
    
    const { vin, licensePlate } = data;

    if (vin) {
      const existingVin = await this.vehicleRepository.findByVin(vin);
      if (existingVin) errors.push("VIN já existe");
    }

    if (licensePlate) {
      const plate = new Plate(licensePlate);
      const existingPlate = await this.vehicleRepository.findByLicensePlate(
        plate.getValue()
      );
      if (existingPlate) errors.push("Placa já existe");
    }

    return errors;
  }

  async validateUpdate(id, data) {
    const errors = await this.validateBase(data);

    const { vin, licensePlate } = data;

    if (vin) {
      const existingVin = await this.vehicleRepository.findByVin(vin);
      if (existingVin && existingVin.id !== id) {
        errors.push("VIN já existe em outro veículo");
      }
    }

    if (licensePlate) {
      const plate = new Plate(licensePlate);
        const existingPlate = await this.vehicleRepository.findByLicensePlate(
          plate.getValue()
        );
      if (existingPlate && existingPlate.id !== id) {
        errors.push("Placa já existe em outro veículo");
      }
    }

    return errors;
  }
}
