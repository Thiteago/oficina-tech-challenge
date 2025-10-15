import { VehicleService } from "../../../src/modules/vehicle/application/services/vehicle.service.js";
import { VehicleValidator } from "../../../src/modules/vehicle/application/validators/vehicle.validator.js";
import { VehicleRepository } from "../../../src/modules/vehicle/infra/prisma/vehicle.repository.js";
import { ClientRepository } from "../../../src/modules/client/infra/prisma/client.repository.js";

jest.mock("../../../src/modules/vehicle/application/validators/vehicle.validator.js");
jest.mock("../../../src/modules/vehicle/infra/prisma/vehicle.repository.js");
jest.mock("../../../src/modules/client/infra/prisma/client.repository.js");

describe("VehicleService", () => {
  let vehicleRepositoryMock;
  let clientRepositoryMock;

  beforeEach(() => {
    jest.clearAllMocks();
    vehicleRepositoryMock = new VehicleRepository();
    clientRepositoryMock = new ClientRepository();
  });

  describe("create", () => {
    it("deve criar um veículo com sucesso quando não há erros", async () => {
      const data = { make: "Toyota", model: "Corolla", vin: "123", licensePlate: "ABC-1234", clientId: 1 };

      VehicleValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue([]),
      }));

      vehicleRepositoryMock.create = jest.fn().mockResolvedValue({ ...data });

      const result = await VehicleService.create(data);
      expect(result).toHaveProperty("vehicle");
      expect(result.errors).toBeUndefined();
      expect(result).toMatchObject(data);
      expect(vehicleRepositoryMock.create).toHaveBeenCalledWith(data);
    });

    it("deve retornar erros de validação", async () => {
      VehicleValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue(["VIN já existe"]),
      }));

      const result = await VehicleService.create({ vin: "123" });

      expect(result.errors).toEqual(["VIN já existe"]);
    });
  });

  describe("get", () => {
    it("deve retornar um veículo quando encontrado", async () => {
      const vehicle = { id: 1, make: "Honda" };
      vehicleRepositoryMock.findById = jest.fn().mockResolvedValue(vehicle);

      const result = await VehicleService.get(1);
      expect(result.vehicle).toEqual(vehicle);
    });

    it("deve retornar erro se veículo não encontrado", async () => {
      vehicleRepositoryMock.findById = jest.fn().mockResolvedValue(null);

      const result = await VehicleService.get(999);
      expect(result.errors).toContain("Veículo não encontrado");
    });
  });

  describe("list", () => {
    it("deve retornar uma lista de veículos", async () => {
      const vehicles = [{ id: 1 }, { id: 2 }];
      vehicleRepositoryMock.findAll = jest.fn().mockResolvedValue(vehicles);

      const result = await VehicleService.list();
      expect(result.vehicles).toEqual(vehicles);
    });
  });

  describe("update", () => {
    it("deve atualizar um veículo com sucesso", async () => {
      const data = { make: "Fiat" };
      VehicleValidator.mockImplementation(() => ({
        validateUpdate: jest.fn().mockResolvedValue([]),
      }));

      vehicleRepositoryMock.update = jest.fn().mockResolvedValue({ id: 1, ...data });

      const result = await VehicleService.update(1, data);
      expect(result.vehicle).toMatchObject(data);
    });

    it("deve retornar erros de validação ao atualizar", async () => {
      VehicleValidator.mockImplementation(() => ({
        validateUpdate: jest.fn().mockResolvedValue(["Placa já existe"]),
      }));

      const result = await VehicleService.update(1, {});
      expect(result.errors).toContain("Placa já existe");
    });
  });

  describe("restore", () => {
    it("deve restaurar veículo com sucesso", async () => {
      VehicleValidator.mockImplementation(() => ({
        validateRestore: jest.fn().mockResolvedValue([]),
      }));

      vehicleRepositoryMock.restore = jest.fn().mockResolvedValue({ id: 1, deletedAt: null });

      const result = await VehicleService.restore(1);
      expect(result.vehicle).toEqual({ id: 1, deletedAt: null });
    });

    it("deve retornar erros de validação no restore", async () => {
      VehicleValidator.mockImplementation(() => ({
        validateRestore: jest.fn().mockResolvedValue(["Veículo não encontrado"]),
      }));

      const result = await VehicleService.restore(1);
      expect(result.errors).toContain("Veículo não encontrado");
    });
  });

  describe("delete", () => {
    it("deve realizar soft delete com sucesso", async () => {
      VehicleValidator.mockImplementation(() => ({
        validateDelete: jest.fn().mockResolvedValue([]),
      }));

      vehicleRepositoryMock.softDelete = jest.fn();

      await VehicleService.delete(1);
      expect(vehicleRepositoryMock.softDelete).toHaveBeenCalledWith(1);
    });

    it("deve retornar erro ao deletar", async () => {
      VehicleValidator.mockImplementation(() => ({
        validateDelete: jest.fn().mockResolvedValue(["Veículo não encontrado"]),
      }));

      const result = await VehicleService.delete(1);
      expect(result.errors).toContain("Veículo não encontrado");
    });
  });
});