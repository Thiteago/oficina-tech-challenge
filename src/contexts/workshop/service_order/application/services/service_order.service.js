import { ServiceOrderValidator } from "../validators/service_order.validator.js";
import { finishedStatuses } from "../../domain/constants/service_order.constants.js";
import  eventBus from '../../../../../shared/infra/mail/event-bus.js';

export class ServiceOrderService {
  constructor(serviceOrderRepo, serviceRepo, mechanicRepo, vehicleRepo, clientRepo, inventoryRepo) {
    this.serviceOrderRepository = serviceOrderRepo;
    this.serviceRepository = serviceRepo;
    this.mechanicRepository = mechanicRepo;
    this.vehicleRepository = vehicleRepo;
    this.clientRepository = clientRepo;
    this.inventoryRepository = inventoryRepo;
  }

  async create(data) {
    const validator = new ServiceOrderValidator(
      data,
      this.serviceOrderRepository,
      this.serviceRepository,
      this.mechanicRepository,
      this.vehicleRepository
    );
    const errors = await validator.validateCreate();

    if (errors.length > 0) {
      return { errors };
    }

    const serviceOrder = await this.serviceOrderRepository.create(data);
    return { serviceOrder };
  }

  async get(id) {
    const serviceOrder = await this.serviceOrderRepository.findById(id);
    if (!serviceOrder) {
      return { errors: ["Ordem de serviço não encontrada"] };
    }
    return { serviceOrder };
  }

  async list({ includeFinished, sortBy, sortOrder }) {
    const repoOptions = {
      orderBy: {
        createdAt: sortOrder
      },
      where: {}
    };

    if (!includeFinished) {
      repoOptions.where = {
        status: {
          none: {
            status: { in: finishedStatuses }
          }
        }
      };
    }
    let serviceOrders = await this.serviceOrderRepository.findAll(repoOptions);
    if (sortBy === 'priority') {
      const statusPriority = {
        IN_PROGRESS: 1,
        WAITING_APPROVAL: 2,
        IN_DIAGNOSIS: 3,
        RECEIVED: 4
      };

      serviceOrders = serviceOrders.sort((a, b) => {
        const statusAStr = a.status?.at(-1)?.status || '';
        const statusBStr = b.status?.at(-1)?.status || '';

        const priorityA = statusPriority[statusAStr] || 99;
        const priorityB = statusPriority[statusBStr] || 99;

        return priorityA - priorityB;
      });
    }
    return { serviceOrders };
  }

  async update(id, data) {
    const validator = new ServiceOrderValidator(
      data,
      this.serviceOrderRepository,
      this.serviceRepository,
      this.mechanicRepository,
      this.vehicleRepository
    );
    const errors = await validator.validateUpdate(id);

    if (errors.length > 0) {
      return { errors };
    }

    const serviceOrder = await this.serviceOrderRepository.update(id, data);
    return { serviceOrder };
  }

  async restore(id) {
    const validator = new ServiceOrderValidator(
      {},
      this.serviceOrderRepository,
      this.serviceRepository
    );
    const errors = await validator.validateRestore(id);

    if (errors.length > 0) {
      return { errors };
    }

    const serviceOrder = await this.serviceOrderRepository.restore(id);
    if (!serviceOrder) {
      return { errors: ["Ordem de serviço não encontrada"] };
    }
    return { serviceOrder };
  }

  async delete(id) {
    const validator = new ServiceOrderValidator(
      {},
      this.serviceOrderRepository,
      this.serviceRepository
    );
    const errors = await validator.validateDelete(id);

    if (errors.length > 0) {
      return { errors };
    }

    await this.serviceOrderRepository.delete(id);
    return {};
  }

  async setMechanic(id, mechanicId) {
    const validator = new ServiceOrderValidator(
      { mechanicId },
      this.serviceOrderRepository,
      this.serviceRepository,
      this.mechanicRepository
    );
    const errors = await validator.validateSetMechanic(id);

    if (errors.length > 0) {
      return { errors };
    }

    const serviceOrder = await this.serviceOrderRepository.setMechanic(id, mechanicId);
    if (!serviceOrder) {
      return { errors: ["Ordem de serviço não encontrada"] };
    }
    return { serviceOrder };
  }

  async defineStatus(id, status) {
    const validator = new ServiceOrderValidator(
      { status },
      this.serviceOrderRepository,
      this.serviceRepository,
      {},
      {},
      {},
      this.inventoryRepository
    );

    const errors = await validator.validateDefineStatus(id, status);

    if (errors.length > 0) {
      return { errors };
    }

    const serviceOrder = await this.serviceOrderRepository.defineStatus(id, status);

    if (!serviceOrder) {
      return { errors: ['Ordem de serviço não encontrada'] };
    }

    const client = await this.clientRepository.findById(
      serviceOrder.proposal.clientId
    );

    eventBus.emit('Order:StatusUpdated', {
      orderId: serviceOrder.id,
      clientEmail: client.user.email,
      newStatus: serviceOrder.status.at(-1).status,
      occurredAt: serviceOrder.status.at(-1).createdAt,
    });

    return { serviceOrder };
  }

  async listByClient(clientId) {
    const validator = new ServiceOrderValidator(
      {},
      this.serviceOrderRepository,
      this.serviceRepository,
      null,
      null,
      this.clientRepository
    );
    const errors = await validator.validateListByClient(clientId);
    if (errors.length > 0) {
      return { errors };
    }
    const serviceOrders = await this.serviceOrderRepository.findByClientId(clientId);
    if (!serviceOrders) {
      return { errors: ["Nenhuma ordem de serviço encontrada para este cliente"] };
    }
    return { serviceOrders };
  }

  async averageExecution() {
    const serviceOrders = await this.serviceOrderRepository.past30days();

    const finishedDurations = serviceOrders
      .map(order => {
        const finishedStatus = order.status
          ?.filter(s => s.status === 'FINISHED')
          ?.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
        if (!finishedStatus) return null;

        const createdAt = new Date(order.createdAt);
        const finishedAt = new Date(finishedStatus.createdAt);
        const durationMs = finishedAt - createdAt;
        return durationMs / (1000 * 60 * 60);
      })
      .filter(Boolean);
    if (finishedDurations.length === 0) return 0;

    const averageTime = finishedDurations.reduce((acc, cur) => acc + cur, 0) / finishedDurations.length;

    return `${averageTime.toFixed(2)} hora(s) em média nos últimos 30 dias.`;
  }
}