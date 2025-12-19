import { VehicleService } from "../../../../../src/contexts/workshop/vehicle/application/services/vehicle.service.js";
import { VehicleValidator } from "../../../../../src/contexts/workshop/vehicle/application/validators/vehicle.validator.js";

jest.mock('../../../../../src/contexts/workshop/vehicle/application/validators/vehicle.validator.js');

const mockValidatorInstance = {
  validateCreate: jest.fn(),
  validateUpdate: jest.fn(),
  validateRestore: jest.fn(),
  validateDelete: jest.fn(),
  validateBase: jest.fn(),
  validateClient: jest.fn()
};

const mockVehicleRepoInstance = {
  create: jest.fn(),
  findAll: jest.fn(),
  findByClientId: jest.fn(),
  findById: jest.fn(),
  findByIdIncludeDeleted: jest.fn(),
  findByLicensePlate: jest.fn(),
  findByVin: jest.fn(),
  restore: jest.fn(),
  softDelete: jest.fn(),
  update: jest.fn(),
};

const mockClientRepoInstance = {
  findById: jest.fn(),
};

describe("VehicleService", () => {
  let vehicleService;

  beforeEach(() => {
    jest.clearAllMocks();
    VehicleValidator.mockImplementation(() => mockValidatorInstance);
    vehicleService = new VehicleService(mockVehicleRepoInstance, mockClientRepoInstance);
  });

  describe('create', () => {
    const vehicleData = { make: 'Toyota', model: 'Corolla', year: 2022, vin: '123', licensePlate: 'ABC1234', clientId: 'c1' };
    const createdVehicle = { id: 'v1', ...vehicleData };

    it('deve criar um veículo com sucesso se a validação passar', async () => {
      mockValidatorInstance.validateCreate.mockResolvedValue([]);
      mockVehicleRepoInstance.create.mockResolvedValue(createdVehicle);

      const result = await vehicleService.create(vehicleData);

      expect(result).toEqual({ vehicle: createdVehicle });
      expect(VehicleValidator).toHaveBeenCalledWith(vehicleData, mockVehicleRepoInstance, mockClientRepoInstance);
      expect(mockValidatorInstance.validateCreate).toHaveBeenCalled();
      expect(mockVehicleRepoInstance.create).toHaveBeenCalledWith(vehicleData);
    });

    it('deve retornar erros se a validação falhar e não deve chamar o repositório', async () => {
      const validationErrors = ["VIN já existe"];
      mockValidatorInstance.validateCreate.mockResolvedValue(validationErrors);

      const result = await vehicleService.create(vehicleData);

      expect(mockValidatorInstance.validateCreate).toHaveBeenCalled();
      expect(mockVehicleRepoInstance.create).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });
  });
  describe('get', () => {
    it('deve retornar um veículo se encontrado pelo id', async () => {
      const vehicleId = 'v1';
      const foundVehicle = { id: vehicleId, make: 'Honda', model: 'Civic' };
      mockVehicleRepoInstance.findById.mockResolvedValue(foundVehicle);

      const result = await vehicleService.get(vehicleId);

      expect(mockVehicleRepoInstance.findById).toHaveBeenCalledWith(vehicleId);
      expect(result).toEqual({ vehicle: foundVehicle });
    });

    it('deve retornar um erro se o veículo não for encontrado', async () => {
      const vehicleId = 'id-nao-existente';
      mockVehicleRepoInstance.findById.mockResolvedValue(null);

      const result = await vehicleService.get(vehicleId);

      expect(mockVehicleRepoInstance.findById).toHaveBeenCalledWith(vehicleId);
      expect(result).toEqual({ errors: ["Veículo não encontrado"] });
    });
  });

  describe('list', () => {
    it('deve retornar uma lista de veículos', async () => {
      const vehicles = [{ id: 'v1', make: 'Toyota' }, { id: 'v2', make: 'Honda' }];
      mockVehicleRepoInstance.findAll.mockResolvedValue(vehicles);

      const result = await vehicleService.list();

      expect(mockVehicleRepoInstance.findAll).toHaveBeenCalled();
      expect(result).toEqual({ vehicles });
    });

    it('deve retornar uma lista vazia se não houver veículos', async () => {
      mockVehicleRepoInstance.findAll.mockResolvedValue([]);

      const result = await vehicleService.list();

      expect(mockVehicleRepoInstance.findAll).toHaveBeenCalled();
      expect(result).toEqual({ vehicles: [] });
    });
  });

  describe('update', () => {
    const vehicleId = 'v1';
    const updateData = { model: 'Corolla Cross' };
    const updatedVehicle = { id: vehicleId, make: 'Toyota', ...updateData };

    it('deve atualizar um veículo com sucesso se a validação passar', async () => {
      mockValidatorInstance.validateUpdate.mockResolvedValue([]);
      mockVehicleRepoInstance.update.mockResolvedValue(updatedVehicle);

      const result = await vehicleService.update(vehicleId, updateData);

      expect(VehicleValidator).toHaveBeenCalledWith(updateData, mockVehicleRepoInstance, mockClientRepoInstance);
      expect(mockValidatorInstance.validateUpdate).toHaveBeenCalledWith(vehicleId);
      expect(mockVehicleRepoInstance.update).toHaveBeenCalledWith(vehicleId, updateData);
      expect(result).toEqual({ vehicle: updatedVehicle });
    });

    it('deve retornar erros se a validação de atualização falhar', async () => {
      const validationErrors = ["Placa já existe em outro veículo"];
      mockValidatorInstance.validateUpdate.mockResolvedValue(validationErrors);

      const result = await vehicleService.update(vehicleId, updateData);

      expect(mockValidatorInstance.validateUpdate).toHaveBeenCalledWith(vehicleId);
      expect(mockVehicleRepoInstance.update).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });
  });

  describe('restore', () => {
    const vehicleId = 'v1-deletado';
    const restoredVehicle = { id: vehicleId, deletedAt: null };

    it('deve restaurar um veículo com sucesso se a validação passar', async () => {
      mockValidatorInstance.validateRestore.mockResolvedValue([]);
      mockVehicleRepoInstance.restore.mockResolvedValue(restoredVehicle);

      const result = await vehicleService.restore(vehicleId);

      expect(VehicleValidator).toHaveBeenCalledWith({}, mockVehicleRepoInstance, mockClientRepoInstance);
      expect(mockValidatorInstance.validateRestore).toHaveBeenCalledWith(vehicleId);
      expect(mockVehicleRepoInstance.restore).toHaveBeenCalledWith(vehicleId);
      expect(result).toEqual({ vehicle: restoredVehicle });
    });

    it('deve retornar erro se a validação de restauração falhar', async () => {
      const validationErrors = ["Veículo não está deletado"];
      mockValidatorInstance.validateRestore.mockResolvedValue(validationErrors);

      const result = await vehicleService.restore(vehicleId);

      expect(mockValidatorInstance.validateRestore).toHaveBeenCalledWith(vehicleId);
      expect(mockVehicleRepoInstance.restore).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });
  });

  describe('delete', () => {
    const vehicleId = 'v1';

    it('deve deletar (soft delete) um veículo com sucesso se a validação passar', async () => {
      mockValidatorInstance.validateDelete.mockResolvedValue([]);
      mockVehicleRepoInstance.softDelete.mockResolvedValue();

      const result = await vehicleService.delete(vehicleId);

      expect(VehicleValidator).toHaveBeenCalledWith({}, mockVehicleRepoInstance, mockClientRepoInstance);
      expect(mockValidatorInstance.validateDelete).toHaveBeenCalledWith(vehicleId);
      expect(mockVehicleRepoInstance.softDelete).toHaveBeenCalledWith(vehicleId);
      expect(result).toEqual({"errors": []});
    });

    it('deve retornar um erro se o veículo a ser deletado não for encontrado', async () => {
      const validationErrors = ["Veículo não encontrado"];
      mockValidatorInstance.validateDelete.mockResolvedValue(validationErrors);

      const result = await vehicleService.delete(vehicleId);

      expect(mockValidatorInstance.validateDelete).toHaveBeenCalledWith(vehicleId);
      expect(mockVehicleRepoInstance.softDelete).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });
  });
});