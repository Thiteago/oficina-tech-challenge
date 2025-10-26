import { StockTransactionService } from "../../application/services/stock-transaction.service.js";

export class StockTransactionController {
  static async create(req, res) {
    try {
      const { errors, stockTransaction } = await StockTransactionService.create(req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(201).json(stockTransaction);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }
  static async list(req, res) {
    try {
      const { stockTransactions } = await StockTransactionService.list();
      return res.status(200).json(stockTransactions);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async get(req, res) {
    try {
      const { errors, stockTransaction } = await StockTransactionService.get(req.params.id);
      if (errors) return res.status(404).json({ error: errors });
      return res.status(200).json(stockTransaction);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async delete(req, res) {
    try {
      const {errors} = await StockTransactionService.delete(req.params.id);
      if (errors) return res.status(400).json({ error: errors });
      return res.sendStatus(204);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }
}