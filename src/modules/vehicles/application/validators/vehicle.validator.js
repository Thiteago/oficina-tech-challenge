import { Plate } from "../../domain/value-objects/plate.vo.js";

export class VehicleValidator {
  constructor(data, vehicleRepository, clientRepository) {
    this.vehicleRepository = vehicleRepository;
    this.clientRepository = clientRepository;
    this.data = data || {};
  }

  async validateBase() {
    const errors = [];
    const { make, model, year, vin, licensePlate, clientId } = this.data || {};

    if (!make) errors.push("Marca é obrigatória");
    if (!model) errors.push("Modelo é obrigatório");
    if (!year || year < 1886) errors.push("Ano é inválido");
    if (!vin) errors.push("VIN é obrigatório");
    if (!licensePlate) errors.push("Placa é obrigatória");
    if (!clientId) errors.push("ID do cliente é obrigatório");
    
    if (clientId) {
      const clientExists = await this.clientRepository.findById(clientId);
      if (!clientExists) errors.push("Cliente não existente");
    }

    return errors;
  }

  async validateCreate() {
    const errors = await this.validateBase(this.data)
    
    const { vin, licensePlate } = this.data;

    if (vin) {
      const existingVin = await this.vehicleRepository.findByVin(vin);
      if (existingVin) errors.push("VIN já existe");
    }

    if (licensePlate) {
      try{
        const plate = new Plate(licensePlate);
        const existingPlate = await this.vehicleRepository.findByLicensePlate(
          plate.value
        );
        if (existingPlate) errors.push("Placa já existe");
      } catch(e) {
        errors.push(e.message);
      } 
    }

    return errors;
  }

  async validateUpdate(idVehicle) {
    const errors = [];
    const { vin, licensePlate, clientId } = this.data;
  
    const vehicle = await this.vehicleRepository.findById(idVehicle);
    if (!vehicle) {
      errors.push("Veículo não encontrado");
      return errors;
    }

    if(!clientId || !vin || !licensePlate) {
      errors.push("É obrigatório informar clientId, vin e licensePlate");
      return errors;
    }
  
    if (clientId) {
      const clientExists = await this.clientRepository.findById(clientId);
      if (!clientExists) {
        errors.push("Cliente não existente");
      } else {
        const clientVehicles = await this.vehicleRepository.findByClientId(clientId);
        const vehicleFromClient = clientVehicles.find(vehicleClient => vehicleClient.id === vehicle.id);
        if (!vehicleFromClient) {
          errors.push("Veículo não pertence ao cliente informado");
        }
      }
    }
  
    if (vin) {
      const existingVin = await this.vehicleRepository.findByVin(vin);
      if (existingVin && existingVin.id !== idVehicle) {
        errors.push("VIN já existe em outro veículo");
      }
    }
  
    if (licensePlate) {
      try {
        const plate = new Plate(licensePlate);
        const existingPlate = await this.vehicleRepository.findByLicensePlate(plate.value);
        if (existingPlate && existingPlate.id !== idVehicle) {
          errors.push("Placa já existe em outro veículo");
        }
      } catch (e) {
        errors.push(e.message);
      }
    }
    return errors;
  }  

  async validateDelete(idVehicle) {
    const errors = []
    const { clientId } = this.data;

    const clientExists = await this.clientRepository.findById(clientId);
    if (!clientExists) errors.push("Cliente não encontrado");

    const vehicle = await this.vehicleRepository.findById(idVehicle);
    if (!vehicle) errors.push("Veículo não encontrado");
    
    if(clientExists && vehicle) {
      const clientVehicles = await this.vehicleRepository.findByClientId(clientExists.id);
      if (clientVehicles.length <= 0) {
        errors.push("Cliente deve ter ao menos um veículo");
      }

      const vehicleFromClient = clientVehicles.find(vehicleClient => vehicleClient.id === vehicle.id);
      if (!vehicleFromClient) {
        errors.push("Veículo não pertence ao cliente");
      }
    }

    return errors;
  }
}
