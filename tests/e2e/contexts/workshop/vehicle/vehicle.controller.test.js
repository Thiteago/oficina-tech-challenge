import { VehicleController } from '../../../../../src/contexts/workshop/vehicle/presentation/controllers/vehicle.controller.js';
import { VehicleService } from "../../../../../src/contexts/workshop/vehicle/application/services/vehicle.service.js";

jest.mock('../../../../../src/contexts/workshop/vehicle/application/services/vehicle.service.js');
jest.mock('../../../../../src/contexts/workshop/vehicle/infra/prisma/vehicle.repository.js');
jest.mock('../../../../../src/contexts/workshop/client/infra/prisma/client.repository.js');

describe('VehicleController', () => {
  let mockReq;
  let mockRes;
  let mockNext;

  beforeEach(() => {
    jest.clearAllMocks();

    mockReq = {
      body: {},
      params: {},
      query: {}
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      sendStatus: jest.fn().mockReturnThis()
    };

    mockNext = jest.fn();
  });

  describe('create', () => {
    it('deve retornar 201 e o veículo criado com sucesso', async () => {
      const vehicleData = {
        make: 'Toyota',
        model: 'Corolla',
        year: 2020,
        vin: '12345ABC',
        licensePlate: 'XYZ9876',
        clientId: 'client-1'
      };

      const createdVehicle = {
        id: '1',
        ...vehicleData,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockReq.body = vehicleData;

      VehicleService.prototype.create.mockResolvedValue({
        errors: null,
        vehicle: createdVehicle
      });

      await VehicleController.create(mockReq, mockRes);

      expect(VehicleService.prototype.create).toHaveBeenCalledWith(vehicleData);
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(createdVehicle);
    });

    it('deve retornar 400 com erros de validação', async () => {
      const invalidData = {
        make: '',
        year: 'invalid'
      };

      const validationErrors = ['Marca é obrigatória', 'Ano é inválido'];

      mockReq.body = invalidData;

      VehicleService.prototype.create.mockResolvedValue({
        errors: validationErrors,
        vehicle: null
      });

      await VehicleController.create(mockReq, mockRes);

      expect(VehicleService.prototype.create).toHaveBeenCalledWith(invalidData);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: validationErrors });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.body = { make: 'Toyota', model: 'Corolla' };

      VehicleService.prototype.create.mockRejectedValue(new Error('Database error'));

      await VehicleController.create(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('get', () => {
    it('deve retornar 200 e o veículo quando encontrado', async () => {
      const vehicleId = '1';
      const vehicle = {
        id: vehicleId,
        make: 'Honda',
        model: 'Civic',
        year: 2021
      };

      mockReq.params.id = vehicleId;

      VehicleService.prototype.get.mockResolvedValue({
        errors: null,
        vehicle: vehicle
      });

      await VehicleController.get(mockReq, mockRes);

      expect(VehicleService.prototype.get).toHaveBeenCalledWith(vehicleId);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(vehicle);
    });

    it('deve retornar 404 quando veículo não for encontrado', async () => {
      const vehicleId = 'non-existent';

      mockReq.params.id = vehicleId;

      VehicleService.prototype.get.mockResolvedValue({
        errors: 'Vehicle not found',
        vehicle: null
      });

      await VehicleController.get(mockReq, mockRes);

      expect(VehicleService.prototype.get).toHaveBeenCalledWith(vehicleId);
      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Vehicle not found' });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      VehicleService.prototype.get.mockRejectedValue(new Error('Database error'));

      await VehicleController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('list', () => {
    it('deve retornar 200 e lista de veículos', async () => {
      const vehicles = [
        { id: '1', make: 'Toyota', model: 'Corolla' },
        { id: '2', make: 'Honda', model: 'Civic' }
      ];

      VehicleService.prototype.list.mockResolvedValue({
        vehicles: vehicles
      });

      await VehicleController.list(mockReq, mockRes);

      expect(VehicleService.prototype.list).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(vehicles);
    });

    it('deve retornar 200 com array vazio quando não houver veículos', async () => {
      VehicleService.prototype.list.mockResolvedValue({
        vehicles: []
      });

      await VehicleController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith([]);
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      VehicleService.prototype.list.mockRejectedValue(new Error('Database error'));

      await VehicleController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('update', () => {
    it('deve retornar 200 e veículo atualizado com sucesso', async () => {
      const vehicleId = '1';
      const updateData = { model: 'Corolla Cross', year: 2023 };
      const updatedVehicle = {
        id: vehicleId,
        make: 'Toyota',
        model: 'Corolla Cross',
        year: 2023
      };

      mockReq.params.id = vehicleId;
      mockReq.body = updateData;

      VehicleService.prototype.update.mockResolvedValue({
        errors: null,
        vehicle: updatedVehicle
      });

      await VehicleController.update(mockReq, mockRes);

      expect(VehicleService.prototype.update).toHaveBeenCalledWith(vehicleId, updateData);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(updatedVehicle);
    });

    it('deve retornar 400 com erros de validação no update', async () => {
      const vehicleId = '1';
      const invalidUpdate = { year: 'invalid' };

      mockReq.params.id = vehicleId;
      mockReq.body = invalidUpdate;

      VehicleService.prototype.update.mockResolvedValue({
        errors: ['Year must be a number'],
        vehicle: null
      });

      await VehicleController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Year must be a number'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      mockReq.body = { model: 'Updated' };

      VehicleService.prototype.update.mockRejectedValue(new Error('Database error'));

      await VehicleController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('restore', () => {
    it('deve retornar 200 e veículo restaurado com sucesso', async () => {
      const vehicleId = '1';
      const restoredVehicle = {
        id: vehicleId,
        make: 'Toyota',
        model: 'Corolla',
        deletedAt: null
      };

      mockReq.params.id = vehicleId;

      VehicleService.prototype.restore.mockResolvedValue({
        errors: null,
        vehicle: restoredVehicle
      });

      await VehicleController.restore(mockReq, mockRes);

      expect(VehicleService.prototype.restore).toHaveBeenCalledWith(vehicleId);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(restoredVehicle);
    });

    it('deve retornar 400 com erros ao restaurar veículo', async () => {
      const vehicleId = 'non-existent';

      mockReq.params.id = vehicleId;

      VehicleService.prototype.restore.mockResolvedValue({
        errors: 'Vehicle not found',
        vehicle: null
      });

      await VehicleController.restore(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Vehicle not found' });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      VehicleService.prototype.restore.mockRejectedValue(new Error('Database error'));

      await VehicleController.restore(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('delete', () => {
    it('deve retornar 204 quando veículo for deletado com sucesso', async () => {
      const vehicleId = '1';

      mockReq.params.id = vehicleId;

      VehicleService.prototype.delete.mockResolvedValue({
        errors: null
      });

      await VehicleController.delete(mockReq, mockRes);

      expect(VehicleService.prototype.delete).toHaveBeenCalledWith(vehicleId);
      expect(mockRes.sendStatus).toHaveBeenCalledWith(204);
    });

    it('deve retornar 400 com erros ao deletar veículo', async () => {
      const vehicleId = 'non-existent';

      mockReq.params.id = vehicleId;

      VehicleService.prototype.delete.mockResolvedValue({
        errors: 'Vehicle not found'
      });

      await VehicleController.delete(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Vehicle not found' });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      VehicleService.prototype.delete.mockRejectedValue(new Error('Database error'));

      await VehicleController.delete(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  // Testes de edge cases
  describe('Edge Cases', () => {
    it('deve lidar com body vazio no create', async () => {
      mockReq.body = {};

      VehicleService.prototype.create.mockResolvedValue({
        errors: ['All fields are required'],
        vehicle: null
      });

      await VehicleController.create(mockReq, mockRes);

      expect(VehicleService.prototype.create).toHaveBeenCalledWith({});
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('deve lidar com ID vazio no get', async () => {
      mockReq.params.id = '';

      VehicleService.prototype.get.mockResolvedValue({
        errors: 'Invalid vehicle ID',
        vehicle: null
      });

      await VehicleController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('deve lidar com update com body vazio', async () => {
      mockReq.params.id = '1';
      mockReq.body = {};

      VehicleService.prototype.update.mockResolvedValue({
        errors: ['No data provided for update'],
        vehicle: null
      });

      await VehicleController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });
  });
});