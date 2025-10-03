import { Plate } from "../../domain/value-objects/plate.vo.js";

export class VehicleValidator {
  constructor(data, vehicleRepository, clientRepository) {
    this.vehicleRepository = vehicleRepository;
    this.clientRepository = clientRepository;
    this.data = data || {};
    this.errors = [];
  }

  async validateBase() {
    const { make, model, year, vin, licensePlate, clientId } = this.data || {};

    if (!make) this.errors.push("Marca é obrigatória");
    if (!model) this.errors.push("Modelo é obrigatório");
    if (!year || year < 1886) this.errors.push("Ano é inválido");
    if (!vin) this.errors.push("VIN é obrigatório");
    if (!licensePlate) this.errors.push("Placa é obrigatória");
    if (!clientId) this.errors.push("ID do cliente é obrigatório");
    
    if (clientId) {
      const clientExists = await this.clientRepository.findById(clientId);
      if (!clientExists) this.errors.push("Cliente não existente");
    }

    return this.errors;
  }

  async validateCreate() {
    await this.validateBase(this.data)
    
    const { vin, licensePlate, clientId } = this.data;

    if(!clientId || !vin || !licensePlate) {
      this.errors.push("É obrigatório informar clientId, vin e licensePlate");
      return this.errors;
    }

    if (vin) {
      const existingVin = await this.vehicleRepository.findByVin(vin);
      if (existingVin) this.errors.push("VIN já existe");
    }

    if (licensePlate) {
      try{
        const plate = new Plate(licensePlate);
        const existingPlate = await this.vehicleRepository.findByLicensePlate(
          plate.value
        );
        if (existingPlate) this.errors.push("Placa já existe");
      } catch(e) {
        this.errors.push(e.message);
      } 
    }

    if (clientId) {
      const clientExists = await this.clientRepository.findById(clientId);
      if (!clientExists) this.errors.push("Cliente não existente")
    }

    return this.errors;
  }

  async validateUpdate(idVehicle) {
    const { vin, licensePlate, clientId } = this.data;
  
    const vehicle = await this.vehicleRepository.findById(idVehicle);
    if (!vehicle) {
      this.errors.push("Veículo não encontrado");
      return this.errors;
    }

    if(!clientId || !vin || !licensePlate) {
      this.errors.push("É obrigatório informar clientId, vin e licensePlate");
      return this.errors;
    }
  
    if (clientId) {
      const clientExists = await this.clientRepository.findById(clientId);
      if (!clientExists) {
        this.errors.push("Cliente não existente");
      } else {
        const clientVehicles = await this.vehicleRepository.findByClientId(clientId);
        const vehicleFromClient = clientVehicles.find(vehicleClient => vehicleClient.id === vehicle.id);
        if (!vehicleFromClient) {
          this.errors.push("Veículo não pertence ao cliente informado");
        }
      }
    }
  
    if (vin) {
      const existingVin = await this.vehicleRepository.findByVin(vin);
      if (existingVin && existingVin.id !== idVehicle) {
        this.errors.push("VIN já existe em outro veículo");
      }
    }
  
    if (licensePlate) {
      try {
        const plate = new Plate(licensePlate);
        const existingPlate = await this.vehicleRepository.findByLicensePlate(plate.value);
        if (existingPlate && existingPlate.id !== idVehicle) {
          this.errors.push("Placa já existe em outro veículo");
        }
      } catch (e) {
        this.errors.push(e.message);
      }
    }
    return this.errors;
  }  

  async validateRestore(idVehicle) {
    const vehicle = await this.vehicleRepository.findByIdIncludeDeleted(idVehicle);
    if (!vehicle) {
      this.errors.push("Veículo não encontrado");
      return this.errors;
    }
    if (!vehicle.deletedAt) {
      this.errors.push("Veículo não está deletado");
    }
    return this.errors;
  }

  async validateDelete(idVehicle) {
    const vehicle = await this.vehicleRepository.findById(idVehicle);
    if (!vehicle) this.errors.push("Veículo não encontrado");
    return this.errors;
  }
}
