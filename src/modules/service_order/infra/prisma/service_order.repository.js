import prisma from "../../../../shared/infra/database/prisma.js";
import { ServiceOrder } from "../../domain/entities/service_order.entity.js";

export class ServiceOrderRepository {
  async create(data) {
    const { services } = data;
    if (services) {
      delete data.services;
    }
    const serviceOrder = await prisma.service_Order.create({ data });
    if (services) {
      const createdServices = await Promise.all(
        services.map(serviceId =>
          prisma.service_ServiceOrder.create({
            data: {
              serviceOrderId: serviceOrder.id,
              serviceId,
            },
            include: { service: true },
          })
        )
      );

      return new ServiceOrder({ ...serviceOrder, services: createdServices });
    }
    return new ServiceOrder(serviceOrder);
  }

  async findById(id) {
    const serviceOrder = await prisma.service_Order.findUnique({
      where: { id },
      include: { services: { include: { service: true } }, proposal: true },
    });
    return serviceOrder ? new ServiceOrder(serviceOrder) : null;
  }

  async findAll() {
    const serviceOrders = await prisma.service_Order.findMany({
      include: { services: { include: { service: true } }, vehicle: true, proposal: true },
    });
    return serviceOrders.map(so => new ServiceOrder(so)) || [];
  }

  async update(id, data) {
    if (data.services) {
      const currentServices = await prisma.service_ServiceOrder.findMany({ where: { serviceOrderId: id } });
      const currentServiceIds = currentServices.map(s => s.serviceId);
      const newServiceIds = data.services;

      const servicesToAdd = newServiceIds.filter(serviceId => !currentServiceIds.includes(serviceId));
      const servicesToRemove = currentServiceIds.filter(serviceId => !newServiceIds.includes(serviceId));

      await Promise.all(
        servicesToAdd.map(serviceId =>
          prisma.service_ServiceOrder.create({
            data: {
              serviceOrderId: id,
              serviceId,
            },
          })
        ) );

      await Promise.all(
        servicesToRemove.map(serviceId =>
          prisma.service_ServiceOrder.deleteMany({
            where: {
              serviceOrderId: id,
              serviceId,
            },
          })
        )
      );

      delete data.services;
    }
    const serviceOrder = await prisma.service_Order.update({
      where: { id },
      data,
      include: { services: { include: { service: true } }, vehicle: true, proposal: true },
    });
    return new ServiceOrder(serviceOrder);
  }

  async restore(id) {
    const serviceOrder = await prisma.service_Order.update({
      where: { id },
      data: { deletedAt: null },
      include: { services: { include: { service: true } }, proposal: true },
    });
    return new ServiceOrder(serviceOrder);
  }

  async delete(id) {
    await prisma.service_Order.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async setMechanic(id, mechanicId) {
    const serviceOrder = await prisma.service_Order.update({
      where: { id },
      data: { mechanicId },
      include: { services: { include: { service: true } }, mechanic: { include: { user: true } }, proposal: true },
    });
    return new ServiceOrder(serviceOrder);
  }

  async defineStatus(id, status) {
    const serviceOrder = await prisma.service_Order.update({
      where: { id },
      data: { status },
      include: { services: { include: { service: true } }, proposal: true },
    });
    return new ServiceOrder(serviceOrder);
  }

  async findByClientId(clientId) {
    const serviceOrders = await prisma.service_Order.findMany({
      where: {
        vehicle: {
          clientId: clientId
        }
      },
      include: { services: { include: { service: true } }, vehicle: true, proposal: true },
    });
    return serviceOrders.map(so => new ServiceOrder(so)) || [];
  }
}