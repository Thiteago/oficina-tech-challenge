import { StockTransactionService } from "../../application/services/stock-transaction.service.js";
import { StockTransactionRepository } from "../../infra/prisma/stock-transaction.repository.js";
import { InventoryRepository } from "../../../inventory/infra/prisma/inventory.repository.js";
import { ResourceRepository } from "../../../resources/infra/prisma/resource.repository.js";

const stockTransactionRepository = new StockTransactionRepository();
const inventoryRepository = new InventoryRepository();
const resourceRepository = new ResourceRepository();
const stockTransactionService = new StockTransactionService(stockTransactionRepository, 
inventoryRepository, resourceRepository);

export class StockTransactionController {
  static async create(req, res) {
    try {
      const { errors, stockTransaction } = await stockTransactionService.create(req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(201).json(stockTransaction);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }
  static async list(req, res) {
    try {
      const { stockTransactions } = await stockTransactionService.list();
      return res.status(200).json(stockTransactions);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async get(req, res) {
    try {
      const { errors, stockTransaction } = await stockTransactionService.get(req.params.id);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(stockTransaction);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async delete(req, res) {
    try {
      const {errors} = await stockTransactionService.delete(req.params.id);
      if (errors?.length > 0) return res.status(400).json({ error: errors });
      return res.sendStatus(204);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }
}