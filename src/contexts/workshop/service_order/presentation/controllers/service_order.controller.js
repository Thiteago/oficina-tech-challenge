import { ServiceOrderService } from '../../application/services/service_order.service.js';
import { ClientService } from '../../../client/application/services/client.service.js';
import { VehicleService } from '../../../vehicle/application/services/vehicle.service.js';
import { ServiceOrderRepository } from '../../infra/prisma/service_order.repository.js';
import { ServiceRepository } from '../../../services/infra/prisma/service.repository.js';
import { MechanicRepository } from '../../../mechanic/infra/prisma/mechanic.repository.js';
import { VehicleRepository } from '../../../vehicle/infra/prisma/vehicle.repository.js';
import { ClientRepository } from '../../../client/infra/prisma/client.repository.js';
import { InventoryRepository } from '../../../../inventory/inventory/infra/prisma/inventory.repository.js';
import { UserRepository } from '../../../../identity/auth/infra/prisma/user.repository.js';

const serviceOrderRepository = new ServiceOrderRepository();
const serviceRepository = new ServiceRepository();
const mechanicRepository = new MechanicRepository();
const vehicleRepository = new VehicleRepository();
const clientRepository = new ClientRepository();
const userRepository = new UserRepository();
const inventoryRepository = new InventoryRepository();
const clientService = new ClientService(clientRepository, userRepository);
const vehicleService = new VehicleService(vehicleRepository, clientRepository);

const serviceOrderService = new ServiceOrderService(
  serviceOrderRepository,
  serviceRepository,
  mechanicRepository,
  vehicleRepository,
  clientRepository,
  inventoryRepository,
  clientService,
  vehicleService,
  userRepository
);

export class ServiceOrderController {
  static async create(req, res) {
    try {
      const { errors, serviceOrder } = await serviceOrderService.create(req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(201).json(serviceOrder);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async createFull(req, res) {
    try {
      const { errors, serviceOrder } = await serviceOrderService.createFull(req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(201).json(serviceOrder);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async get(req, res) {
    try {
      const { errors, serviceOrder } = await serviceOrderService.get(req.params.id);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(serviceOrder);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async list(req, res) {
    try {
      const filters = {
        includeFinished: req.query.includeFinished === 'true',
        sortBy: req.query.sortBy === 'priority'? 'priority' : 'normal',
        sortOrder: req.query.sortOrder === 'asc' ? 'asc' : 'desc'
      };
      const { serviceOrders } = await serviceOrderService.list(filters);
      return res.status(200).json(serviceOrders);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async update(req, res) {
    try {
      const { errors, serviceOrder } = await serviceOrderService.update(req.params.id, req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(200).json(serviceOrder);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async restore(req, res) {
    try {
      const { errors, serviceOrder } = await serviceOrderService.restore(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      res.status(200).json(serviceOrder);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async delete(req, res) {
    try {
      const { errors } = await serviceOrderService.delete(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      return res.sendStatus(204);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async setMechanic(req, res) {
    try {
      const { errors, serviceOrder } = await serviceOrderService.setMechanic(
        req.params.id,
        req.body.mechanicId
      );
      if (errors) return res.status(400).json({ error: errors });
      return res.status(200).json(serviceOrder);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async defineStatus(req, res) {
    try {
      const { errors, serviceOrder } = await serviceOrderService.defineStatus(
        req.params.id,
        req.body.status
      );
      if (errors) return res.status(400).json({ error: errors });
      return res.status(200).json(serviceOrder);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async listByClient(req, res) {
    try {
      const { errors, serviceOrders } = await serviceOrderService.listByClient(req.params.clientId);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(serviceOrders);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async averageExecution(req, res){
    try{
      const averageTime = await serviceOrderService.averageExecution()
      return res.status(200).json(averageTime);
    } catch(error){
      console.error(error);
      return res.status(500).json({ error: 'Internal server error'});
    }
  }
}