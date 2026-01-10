import prisma from "../../../../../shared/infra/database/prisma.js";
import { Vehicle } from "../../domain/entities/vehicle.entity.js";

export class VehicleRepository {
  async create(data) {
    const vehicle = await prisma.vehicle.create({ data });
    return new Vehicle(vehicle);
  }

  async findById(id) {
    const vehicle = await prisma.vehicle.findUnique({ where: { id } });
    return vehicle ? new Vehicle(vehicle) : null;
  }

  async findAll() {
    const vehicles = await prisma.vehicle.findMany({where: { deletedAt: null }});
    return vehicles.map(vehicle => new Vehicle(vehicle)) || [];
  }

  async update(id, data) {
    const vehicle = await prisma.vehicle.update({
      where: { id, deletedAt: null },
      data,
    });
    return new Vehicle(vehicle);
  }

  async softDelete(id) {
    return await prisma.vehicle.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async delete(id) {
    return await prisma.vehicle.delete({
      where: { id },
    });
  }

  async findByIdIncludeDeleted(id) {
    return prisma.vehicle.findUnique({
      where: { id }
    });
  }

  async restore(id) {
    return prisma.vehicle.update({
      where: { id },
      data: { deletedAt: null }
    });
  }

  async findByVin(vin) {
    const vehicle = await prisma.vehicle.findUnique({ where: { vin } });
    return vehicle ? new Vehicle(vehicle) : null;
  }

  async findByLicensePlate(licensePlate) {
    const vehicle = await prisma.vehicle.findUnique({ where: { licensePlate } });
    return vehicle ? new Vehicle(vehicle) : null;
  }

  async findByClientId(clientId) {
    const vehicles = await prisma.vehicle.findMany({ where: { clientId } });
    return vehicles.map(vehicle => new Vehicle(vehicle));
  }
}
