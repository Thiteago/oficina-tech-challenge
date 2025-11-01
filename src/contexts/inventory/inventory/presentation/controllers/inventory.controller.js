import { InventoryService } from '../../application/services/inventory.service.js';
import { InventoryRepository } from '../../infra/prisma/inventory.repository.js';

const inventoryRepo = new InventoryRepository();
const inventoryService = new InventoryService(inventoryRepo);
export class InventoryController {
  static async list(req, res) {
    try {
      const { inventories } = await inventoryService.list();
      return res.status(200).json(inventories);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async get(req, res) {
    try {
      const { errors, inventory } = await inventoryService.get(req.params.id);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(inventory);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }
}