import { VehicleRepository } from "../../../src/modules/vehicle/infra/prisma/vehicle.repository.js";
import { Vehicle } from "../../../src/modules/vehicle/domain/entities/vehicle.entity.js";

jest.mock("../../../src/shared/infra/database/prisma.js", () => ({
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

import prisma from "../../../src/shared/infra/database/prisma.js";

describe("VehicleRepository", () => {
  let repository;

  beforeEach(() => {
    repository = new VehicleRepository();
    jest.clearAllMocks();
  });

  it("deve criar um veículo", async () => {
    const fakeData = { id: "1", make: "Toyota", model: "Corolla", licensePlate: "ABC123", vin: "1HGCM82633A123456", year: 2020, clientId: "1" };
    prisma.vehicle.create.mockResolvedValue(fakeData);

    const result = await repository.create(fakeData);

    expect(prisma.vehicle.create).toHaveBeenCalledWith({ data: fakeData });
    expect(result).toBeInstanceOf(Vehicle);
    expect(result.make).toBe("Toyota");
    expect(result.model).toBe("Corolla");
    expect(result.licensePlate).toBe("ABC123");
  });

  it("deve buscar veículo por ID", async () => {
    const fakeVehicle = { id: "1", make: "Ford" };
    prisma.vehicle.findUnique.mockResolvedValue(fakeVehicle);

    const result = await repository.findById("1");

    expect(prisma.vehicle.findUnique).toHaveBeenCalledWith({ where: { id: "1" } });
    expect(result).toBeInstanceOf(Vehicle);
  });

  it("deve retornar null se veículo não for encontrado", async () => {
    prisma.vehicle.findUnique.mockResolvedValue(null);
    const result = await repository.findById("not-found");
    expect(result).toBeNull();
  });

  it("deve listar todos os veículos não deletados", async () => {
    const fakeVehicles = [
      { id: "1", make: "Tesla" },
      { id: "2", make: "Honda" },
    ];
    prisma.vehicle.findMany.mockResolvedValue(fakeVehicles);

    const result = await repository.findAll();

    expect(prisma.vehicle.findMany).toHaveBeenCalledWith({ where: { deletedAt: null } });
    expect(result.length).toBe(2);
    expect(result[0]).toBeInstanceOf(Vehicle);
  });

  it("deve atualizar veículo", async () => {
    const fakeVehicle = { id: "1", make: "Fiat" };
    prisma.vehicle.update.mockResolvedValue(fakeVehicle);

    const result = await repository.update("1", { make: "Fiat" });

    expect(prisma.vehicle.update).toHaveBeenCalledWith({
      where: { id: "1", deletedAt: null },
      data: { make: "Fiat" },
    });
    expect(result).toBeInstanceOf(Vehicle);
  });

  it("deve fazer soft delete do veículo", async () => {
    const fakeVehicle = { id: "1", deletedAt: new Date() };
    prisma.vehicle.update.mockResolvedValue(fakeVehicle);

    const result = await repository.softDelete("1");

    expect(prisma.vehicle.update).toHaveBeenCalledWith({
      where: { id: "1" },
      data: expect.objectContaining({ deletedAt: expect.any(Date) }),
    });
    expect(result).toEqual(fakeVehicle);
  });

  it("deve restaurar veículo deletado", async () => {
    const fakeVehicle = { id: "1", deletedAt: null };
    prisma.vehicle.update.mockResolvedValue(fakeVehicle);

    const result = await repository.restore("1");

    expect(prisma.vehicle.update).toHaveBeenCalledWith({
      where: { id: "1" },
      data: { deletedAt: null },
    });
    expect(result).toEqual(fakeVehicle);
  });
});
