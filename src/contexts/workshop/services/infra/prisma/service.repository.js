import prisma from "../../../../../shared/infra/database/prisma.js";
import { Service } from "../../domain/entities/service.entity.js";

export class ServiceRepository {
  async create(data) {
    const { resources } = data;
    if (resources) {
      delete data.resources;
    }
    const service = await prisma.service.create({ data });
    if (resources) {
      const createdResources = await Promise.all(
        resources.map(resource =>
          prisma.serviceResources.create({
            data: {
              serviceId: service.id,
              resourceId: resource.resourceId,
              quantity: resource.quantity
            },
            include: { resource: true },
          })
        )
      );

      return new Service({ ...service, serviceResources: createdResources });
    }
  }

  async findByName(name) {
    const services = await prisma.service.findMany({ where: { name }, include: { serviceResources: { include: { resource: true } }, serviceOrders: true } });
    return services.length > 0 ? services.map(service => new Service(service)) : null;
  }

  async findById(id) {
    const service = await prisma.service.findUnique({ where: { id }, include: { serviceResources: { include: { resource: true } }, serviceOrders: true } });
    return service ? new Service(service) : null;
  }

  async findAll() {
    const services = await prisma.service.findMany({ include: { serviceResources: { include: { resource: true } }, serviceOrders: true } });
    return services.map(service => new Service(service)) || [];
  }

  async update(id, data) {
    if (data.resources) {
      const currentResources = await prisma.serviceResources.findMany({ where: { serviceId: id } });
      const currentResourceIds = currentResources.map(serviceResource => serviceResource.resourceId);
      const newResourceIds = data.resources;

      const resourcesToAdd = newResourceIds.filter(resourceId => !currentResourceIds.includes(resourceId));
      const resourcesToRemove = currentResourceIds.filter(resourceId => !newResourceIds.includes(resourceId));

      await Promise.all(
        resourcesToAdd.map(resourceId =>
          prisma.serviceResources.create({
            data: {
              serviceId: id,
              resourceId,
            },
          })
        )
      );

      await Promise.all(
        resourcesToRemove.map(resourceId =>
          prisma.serviceResources.deleteMany({
            where: {
              serviceId: id,
              resourceId,
            },
          })
        )
      );

      delete data.resources;
    }
    const service = await prisma.service.update({
      where: { id },
      data,
      include: { serviceResources: { include: { resource: true } }, serviceOrders: true },
    });
    return new Service(service);
  }

  async delete(id) {
    const service = await prisma.service.update({
      where: { id },
      data: { deletedAt: new Date() },
      include: { serviceResources: { include: { resource: true } }, serviceOrders: true },
    });
    return service ? new Service(service) : null;
  }

  async restore(id) {
    const service = await prisma.service.update({
      where: { id },
      data: { deletedAt: null },
      include: { serviceResources: { include: { resource: true } }, serviceOrders: true },
    });
    return service ? new Service(service) : null;
  }
}