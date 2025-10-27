import { InventoryService } from '../../application/services/inventory.service.js';

export class InventoryController {
  static async list(req, res) {
    try {
      const { inventories } = await InventoryService.list();
      return res.status(200).json(inventories);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async get(req, res) {
    try {
      const { errors, inventory } = await InventoryService.get(req.params.id);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(inventory);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }
}