import prisma from "../../../../../shared/infra/database/prisma.js";
import { Mechanic } from "../../domain/entities/mechanic.entity.js";
import bcrypt from "bcryptjs";

export class MechanicRepository {
  async create(data) {
    const { user, ...mechanicData } = data;
    
    const result = await prisma.$transaction(async (transaction) => {
      const passwordHash = await bcrypt.hash(user.password, 10);
      const newUser = await transaction.user.create({
        data: {
          email: user.email,
          name: user.name,
          password: passwordHash,
          role: "MECHANIC",
        },
      });

      const mechanic = await transaction.mechanic.create({
        data: {
          ...mechanicData,
          user: { connect: { id: newUser.id } },
        },
        include: {
          user: true,
          serviceOrders: true,
        },
      });
      return mechanic;
    });

    return new Mechanic(result);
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