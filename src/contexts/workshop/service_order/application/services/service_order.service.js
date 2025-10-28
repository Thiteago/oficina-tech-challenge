import { ServiceOrderValidator } from "../validators/service_order.validator.js";
import { ServiceOrderRepository } from "../../infra/prisma/service_order.repository.js";
import { ServiceRepository } from "../../../services/infra/prisma/service.repository.js";
import { MechanicRepository } from "../../../mechanic/infra/prisma/mechanic.repository.js";
import { VehicleRepository } from "../../../vehicle/infra/prisma/vehicle.repository.js";
import { ClientRepository } from "../../../client/infra/prisma/client.repository.js";
import { InventoryRepository } from "../../../../inventory/inventory/infra/prisma/inventory.repository.js";

const serviceOrderRepository = new ServiceOrderRepository();
const serviceRepository = new ServiceRepository();
const mechanicRepository = new MechanicRepository();
const vehicleRepository = new VehicleRepository();
const clientRepository = new ClientRepository();
const inventoryRepository = new InventoryRepository();

export class ServiceOrderService {
  static async create(data) {
    const validator = new ServiceOrderValidator(
      data,
      serviceOrderRepository,
      serviceRepository,
      mechanicRepository,
      vehicleRepository
    );
    const errors = await validator.validateCreate();
    
    if (errors.length > 0) {
      return { errors };
    }

    const serviceOrder = await serviceOrderRepository.create(data);
    return { serviceOrder };
  }

  static async get(id) {
    const serviceOrder = await serviceOrderRepository.findById(id);
    if (!serviceOrder) {
      return { errors: ["Ordem de serviço não encontrada"] };
    }
    return { serviceOrder };
  }

  static async list() {
    const serviceOrders = await serviceOrderRepository.findAll();
    return { serviceOrders };
  }

  static async update(id, data) {
    const validator = new ServiceOrderValidator(
      data,
      serviceOrderRepository,
      serviceRepository,
      mechanicRepository,
      vehicleRepository
    );
    const errors = await validator.validateUpdate(id);

    if (errors.length > 0) {
      return { errors };
    }

    const serviceOrder = await serviceOrderRepository.update(id, data);
    return { serviceOrder };
  }

  static async restore(id) {
    const validator = new ServiceOrderValidator(
      {},
      serviceOrderRepository,
      serviceRepository
    );
    const errors = await validator.validateRestore(id);

    if (errors.length > 0) {
      return { errors };
    }

    const serviceOrder = await serviceOrderRepository.restore(id);
    if (!serviceOrder) {
      return { errors: ["Ordem de serviço não encontrada"] };
    }
    return { serviceOrder };
  }

  static async delete(id) {
    const validator = new ServiceOrderValidator(
      {},
      serviceOrderRepository,
      serviceRepository
    );
    const errors = await validator.validateDelete(id);

    if (errors.length > 0) {
      return { errors };
    }

    await serviceOrderRepository.delete(id);
    return {};
  }
  
  static async setMechanic(id, mechanicId) {
    const validator = new ServiceOrderValidator(
      { mechanicId },
      serviceOrderRepository,
      serviceRepository,
      mechanicRepository
    );
    const errors = await validator.validateSetMechanic(id);

    if (errors.length > 0) {
      return { errors };
    }

    const serviceOrder = await serviceOrderRepository.setMechanic(id, mechanicId);
    if (!serviceOrder) {
      return { errors: ["Ordem de serviço não encontrada"] };
    }
    return { serviceOrder };
  }

  static async defineStatus(id, status) {
    const validator = new ServiceOrderValidator(
      { status },
      serviceOrderRepository,
      serviceRepository,
      {},
      {},
      {},
      inventoryRepository
    );
    const errors = await validator.validateDefineStatus(id, status);

    if (errors.length > 0) {
      return { errors };
    }

    const serviceOrder = await serviceOrderRepository.defineStatus(id, status);
    if (!serviceOrder) {
      return { errors: ["Ordem de serviço não encontrada"] };
    }

    
    return { serviceOrder };
  }

  static async listByClient(clientId) {
    const validator = new ServiceOrderValidator(
      {},
      serviceOrderRepository,
      serviceRepository,
      null,
      null,
      clientRepository
    );
    const errors = await validator.validateListByClient(clientId);
    if (errors.length > 0) {
      return { errors };
    }
    const serviceOrders = await serviceOrderRepository.findByClientId(clientId);
    if (!serviceOrders) {
      return { errors: ["Nenhuma ordem de serviço encontrada para este cliente"] };
    }
    return { serviceOrders };
  }

  static async averageExecution(){
    const serviceOrders = await serviceOrderRepository.past30days();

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