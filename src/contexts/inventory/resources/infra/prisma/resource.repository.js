import prisma from "../../../../../shared/infra/database/prisma.js";
import { Resource } from "../../domain/entities/resource.entity.js";

export class ResourceRepository {
  async create(data) {
    const resource = await prisma.resource.create({ data });
    return new Resource(resource);
  }

  async findByName(name) {
    const resource = await prisma.resource.findUnique({ where: { name } });
    return resource ? new Resource(resource) : null;
  }

  async findAll() {
    const resources = await prisma.resource.findMany({ where: { deletedAt: null } });
    return resources.map(resource => new Resource(resource)) || [];
  }

  async findById(id) {
    const resource = await prisma.resource.findUnique({ where: { id } });
    return resource ? new Resource(resource) : null;
  }

  async update(id, data) {
    const resource = await prisma.resource.update({
      where: { id },
      data,
    });
    return new Resource(resource);
  }

  async softDelete(id) {
    return await prisma.resource.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}