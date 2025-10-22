import prisma from "../../../../../shared/infra/database/prisma.js";
import { Mechanic } from "../../domain/entities/mechanic.entity.js";

export class MechanicRepository {
  async create(data) {
    const mechanic = await prisma.mechanic.create({ data });
    return new Mechanic(mechanic);
  }

  async findById(id) {
    const mechanic = await prisma.mechanic.findUnique({ where: { id }, include: { user: true } });
    return mechanic ? new Mechanic(mechanic) : null;
  }

  async findAll() {
    const mechanics = await prisma.mechanic.findMany({ include: { user: true } });
    return mechanics.map(mechanic => new Mechanic(mechanic)) || [];
  }

  async update(id, data) {
    const mechanic = await prisma.mechanic.update({
      where: { id, deletedAt: null },
      data,
    });
    return new Mechanic(mechanic);
  }

  async softDelete(id) {
    return await prisma.mechanic.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async findByIdIncludeDeleted(id) {
    return prisma.mechanic.findUnique({
      where: { id }
    });
  }

  async restore(id) {
    return prisma.mechanic.update({
      where: { id },
      data: { deletedAt: null }
    });
  }
}