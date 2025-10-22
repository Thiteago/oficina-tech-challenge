import { VehicleRepository } from "../../../../../src/contexts/workshop/vehicle/infra/prisma/vehicle.repository.js";
import { Vehicle } from "../../../../../src/contexts/workshop/vehicle/domain/entities/vehicle.entity.js";
import prisma from "../../../../../src/shared/infra/database/prisma.js";

jest.mock('../../../../../src/shared/infra/database/prisma.js', () => ({
  __esModule: true,
  default: {
    vehicle: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
  },
}));

describe("VehicleRepository", () => {
  let vehicleRepository;

 beforeEach(() => {
    jest.clearAllMocks();
    vehicleRepository = new VehicleRepository();
  });

  describe("create", () => {
    it("deve chamar prisma.vehicle.create e retornar uma instância de Vehicle", async () => {
      const vehicleData = { make: 'Toyota', model: 'Corolla', year: 2020, vin: '12345ABC', licensePlate: 'XYZ9876', clientId: 'client-1' };
      const createdDbRecord = { id: '1', ...vehicleData};
      prisma.vehicle.create.mockResolvedValue(createdDbRecord);

      const result = await vehicleRepository.create(vehicleData);

      expect(prisma.vehicle.create).toHaveBeenCalledWith({ data: vehicleData });
      expect(prisma.vehicle.create).toHaveBeenCalledTimes(1);

      expect(result).toBeInstanceOf(Vehicle);
      expect(result.id).toBe(createdDbRecord.id);
      expect(result.make).toBe(vehicleData.make);
    });
  });

  describe("findById", () => {
    it("deve retornar uma instância de Vehicle quando o veículo é encontrado", async () => {
      const vehicleId = '1';
      const dbRecord = { id: vehicleId, make: 'Honda' };
      prisma.vehicle.findUnique.mockResolvedValue(dbRecord);

      const result = await vehicleRepository.findById(vehicleId);

      expect(prisma.vehicle.findUnique).toHaveBeenCalledWith({ where: { id: vehicleId } });
      expect(result).toBeInstanceOf(Vehicle);
      expect(result.id).toBe(vehicleId);
    });

    it("deve retornar null quando o veículo não é encontrado", async () => {
      const vehicleId = 'not-found';
      prisma.vehicle.findUnique.mockResolvedValue(null);

      const result = await vehicleRepository.findById(vehicleId);

      expect(prisma.vehicle.findUnique).toHaveBeenCalledWith({ where: { id: vehicleId } });
      expect(result).toBeNull();
    });
  });

  describe("findAll", () => {
    it("deve retornar um array de instâncias de Vehicle", async () => {
      const dbRecords = [{ id: '1', make: 'Toyota' }, { id: '2', make: 'Honda' }];
      prisma.vehicle.findMany.mockResolvedValue(dbRecords);

      const result = await vehicleRepository.findAll();

      expect(prisma.vehicle.findMany).toHaveBeenCalledWith({ where: { deletedAt: null } });
      expect(result).toBeInstanceOf(Array);
      expect(result.length).toBe(2);
      expect(result[0]).toBeInstanceOf(Vehicle);
      expect(result[1].make).toBe('Honda');
    });
  });

  describe("update", () => {
    it("deve chamar prisma.vehicle.update com os dados corretos e retornar um Vehicle", async () => {
      const vehicleId = '1';
      const updateData = { model: 'Corolla Cross' };
      const updatedDbRecord = { id: vehicleId, make: 'Toyota', model: 'Corolla Cross' };
      prisma.vehicle.update.mockResolvedValue(updatedDbRecord);

      const result = await vehicleRepository.update(vehicleId, updateData);

      expect(prisma.vehicle.update).toHaveBeenCalledWith({
        where: { id: vehicleId, deletedAt: null },
        data: updateData,
      });
      expect(result).toBeInstanceOf(Vehicle);
      expect(result.model).toBe('Corolla Cross');
    });
  });

  describe("softDelete", () => {
    it("deve chamar prisma.vehicle.update para definir a data de exclusão", async () => {
      const vehicleId = '1';
      prisma.vehicle.update.mockResolvedValue({});

      await vehicleRepository.softDelete(vehicleId);

      expect(prisma.vehicle.update).toHaveBeenCalledWith({
        where: { id: vehicleId },
        data: { deletedAt: expect.any(Date) },
      });
    });
  });

  describe("restore", () => {
    it("deve chamar prisma.vehicle.update para definir deletedAt como null", async () => {
      const vehicleId = '1';
      prisma.vehicle.update.mockResolvedValue({});

      await vehicleRepository.restore(vehicleId);

      expect(prisma.vehicle.update).toHaveBeenCalledWith({
        where: { id: vehicleId },
        data: { deletedAt: null },
      });
    });
  });

  describe("findByVin", () => {
    it("deve chamar findUnique com o VIN e retornar um Vehicle", async () => {
      const vin = '12345ABC';
      const dbRecord = { id: '1', vin };
      prisma.vehicle.findUnique.mockResolvedValue(dbRecord);

      const result = await vehicleRepository.findByVin(vin);

      expect(prisma.vehicle.findUnique).toHaveBeenCalledWith({ where: { vin } });
      expect(result).toBeInstanceOf(Vehicle);
    });
  });

  describe("findByLicensePlate", () => {
    it("deve chamar findUnique com a placa e retornar um Vehicle", async () => {
      const licensePlate = 'ABC1234';
      const dbRecord = { id: '1', licensePlate };
      prisma.vehicle.findUnique.mockResolvedValue(dbRecord);

      const result = await vehicleRepository.findByLicensePlate(licensePlate);

      expect(prisma.vehicle.findUnique).toHaveBeenCalledWith({ where: { licensePlate } });
      expect(result).toBeInstanceOf(Vehicle);
    });
  });

  describe("findByClientId", () => {
    it("deve chamar findMany com o clientId e retornar um array de Vehicles", async () => {
      const clientId = 'client-1';
      const dbRecords = [{ id: '1', clientId }, { id: '2', clientId }];
      prisma.vehicle.findMany.mockResolvedValue(dbRecords);

      const result = await vehicleRepository.findByClientId(clientId);

      expect(prisma.vehicle.findMany).toHaveBeenCalledWith({ where: { clientId } });
      expect(result.length).toBe(2);
      expect(result[0]).toBeInstanceOf(Vehicle);
    });
  });
});
