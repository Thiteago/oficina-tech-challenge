import prisma from "../../../../../shared/infra/database/prisma.js"
import { Inventory } from "../../../inventory/domain/entities/inventory.entity.js";

export class InventoryRepository {
  async findAll() {
    const inventories = await prisma.inventory.findMany({include: { resource: true } });
    return inventories.map(inventory => new Inventory(inventory)) || [];
  }

  async findManyByCondition(condition){
    return await prisma.inventory.findMany(condition);
  }

  async findById(id) {
    const inventory = await prisma.inventory.findUnique({ where: { id }, include: { resource: true } });
    return inventory ? new Inventory(inventory) : null;
  }

  async findByResourceId(resourceId) {
    const inventory = await prisma.inventory.findUnique({ where: { resourceId }, include: { resource: true } });
    return inventory ? new Inventory(inventory) : null;
  }

  async create(data) {
    const inventory = await prisma.inventory.create({ data });
    return new Inventory(inventory);
  }

  async update(id, data) {
    const inventory = await prisma.inventory.update({
      where: { id },
      data,
    });
    return new Inventory(inventory);
  }
}