import { ServiceOrderValidator } from "../validators/service_order.validator.js";
import { finishedStatuses } from "../../domain/constants/service_order.constants.js";
import eventBus from '../../../../../shared/infra/mail/event-bus.js';
import newrelic from 'newrelic'

export class ServiceOrderService {
  constructor(serviceOrderRepo, serviceRepo, mechanicRepo, vehicleRepo, clientRepo, inventoryRepo, clientService, vehicleService, userRepo) {
    this.serviceOrderRepository = serviceOrderRepo;
    this.serviceRepository = serviceRepo;
    this.mechanicRepository = mechanicRepo;
    this.vehicleRepository = vehicleRepo;
    this.clientRepository = clientRepo;
    this.inventoryRepository = inventoryRepo;
    this.clientService = clientService;
    this.vehicleService = vehicleService;
    this.userRepository = userRepo;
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
      newrelic.recordCustomEvent('ServiceOrderFailed', {
        acao: 'create_rejected',
        errors: errors.join(', '),
      });
      return { errors };
    }

    const serviceOrder = await this.serviceOrderRepository.create(data);
    newrelic.recordCustomEvent('ServiceOrderSuccess', {
      acao: 'created'
    });
    return { serviceOrder };
  }

  async createFull(data) {
    let client;
    let vehicle;
    let services = [];

    if (!data.client || !data.vehicle || !data.serviceIds || !Array.isArray(data.serviceIds) || data.serviceIds.length === 0) {
      return { errors: ["Dados incompletos para criação de ordem de serviço"] };
    }

    const clientResult = await this.clientService.create(data.client);
    if (clientResult.errors) {
      newrelic.recordCustomEvent('ServiceOrderFailed', {
        acao: 'create_rejected',
        errors: clientResult.errors.join(', '),
      });
      return { errors: clientResult.errors };
    }
    client = clientResult.client;
    
    
    const vehicleResult = await this.vehicleService.create({ ...data.vehicle, clientId: client.id });
    if (vehicleResult.errors) {
      await this.clientRepository.delete(client.id);
      await this.userRepository.delete(client.userId);
      return { errors: vehicleResult.errors };
    }
    vehicle = vehicleResult.vehicle;
    
    const servicePromises = (data.serviceIds || []).map(async (serviceId) => {
      const service = await this.serviceRepository.findById(serviceId);
      if (!service) {
        throw new Error(`Serviço com ID ${serviceId} não encontrado.`);
      }
      return service;
    });

    try {
      services = await Promise.all(servicePromises);
    } catch (error) {
      if (vehicle) await this.vehicleRepository.delete(vehicle.id);
      if (client) {
        await this.clientRepository.delete(client.id);
        await this.userRepository.delete(client.userId);
      }
      return { errors: [error.message] };
    }    

    const serviceOrderData = {
      vehicleId: vehicle.id,
      services: services.map(s => s.id),
      description: data.description,
      ...(data.mechanicId && { mechanicId: data.mechanicId }),
    };

    const validator = new ServiceOrderValidator(
      serviceOrderData,
      this.serviceOrderRepository,
      this.serviceRepository,
      this.mechanicRepository,
      this.vehicleRepository,
      this.clientRepository
    );
    const errors = await validator.validateCreate();

    if (errors.length > 0) {
      await this.vehicleRepository.delete(vehicle.id);
      await this.clientRepository.delete(client.id);
      await this.userRepository.delete(client.userId);
      return { errors };
    }

    const serviceOrder = await this.serviceOrderRepository.create(serviceOrderData);
    newrelic.recordCustomEvent('ServiceOrderSuccess', {
      acao: 'created'
    });
    return { serviceOrder };
  }

  async get(id) {
    const serviceOrder = await this.serviceOrderRepository.findById(id);
    if (!serviceOrder) {
      newrelic.recordCustomEvent('ServiceOrderFailed', {
        acao: 'get_rejected',
        errors: "Ordem de serviço não encontrada",
      });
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
      newrelic.recordCustomEvent('ServiceOrderFailed', {
        acao: 'update_rejected',
        errors: errors.join(', '),
      });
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
      newrelic.recordCustomEvent('ServiceOrderFailed', {
        acao: 'restore_rejected',
        errors: errors.join(', '),
      });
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
      newrelic.recordCustomEvent('ServiceOrderFailed', {
        acao: 'delete_rejected',
        errors: errors.join(', '),
      });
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
      newrelic.recordCustomEvent('ServiceOrderFailed', {
        acao: 'setMechanic_rejected',
        errors: errors.join(', '),
      });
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
      newrelic.recordCustomEvent('ServiceOrderFailed', {
        acao: 'defineStatus_rejected',
        errors: errors.join(', '),
      });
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
      newrelic.recordCustomEvent('ServiceOrderFailed', {
        acao: 'listByClient_rejected',
        errors: errors.join(', '),
      });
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