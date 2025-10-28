import { ServiceOrderService } from '../../application/services/service_order.service.js';

export class ServiceOrderController {
  static async create(req, res) {
    try {
      const { errors, serviceOrder } = await ServiceOrderService.create(req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(201).json(serviceOrder);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async get(req, res) {
    try {
      const { errors, serviceOrder } = await ServiceOrderService.get(req.params.id);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(serviceOrder);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async list(req, res) {
    try {
      const { serviceOrders } = await ServiceOrderService.list();
      return res.status(200).json(serviceOrders);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async update(req, res) {
    try {
      const { errors, serviceOrder } = await ServiceOrderService.update(req.params.id, req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(200).json(serviceOrder);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async restore(req, res) {
    try {
      const { errors, serviceOrder } = await ServiceOrderService.restore(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      res.status(200).json(serviceOrder);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async delete(req, res) {
    try {
      const { errors } = await ServiceOrderService.delete(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      return res.sendStatus(204);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async setMechanic(req, res) {
    try {
      const { errors, serviceOrder } = await ServiceOrderService.setMechanic(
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
      const { errors, serviceOrder } = await ServiceOrderService.defineStatus(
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
      const { errors, serviceOrders } = await ServiceOrderService.listByClient(req.params.clientId);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(serviceOrders);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async averageExecution(req, res){
    try{
      const averageTime = await ServiceOrderService.averageExecution()
      return res.status(200).json(averageTime);
    } catch(error){
      console.error(error);
      return res.status(500).json({ error: 'Internal server error'});
    }
  }
}