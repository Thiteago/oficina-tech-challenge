import { StockTransactionValidator } from "../validators/stock-transaction.validator.js";
import { StockTransactionRepository } from "../../../resources/infra/prisma/stock-transaction.repository.js";
import { InventoryRepository } from "../../../resources/infra/prisma/inventory.repository.js";
import { ResourceRepository } from "../../../resources/infra/prisma/resource.repository.js";

const stockTransactionRepository = new StockTransactionRepository();
const inventoryRepository = new InventoryRepository();
const resourceRepository = new ResourceRepository();

export class StockTransactionService {
  static async create(data){
    const validator = new StockTransactionValidator(data, stockTransactionRepository, inventoryRepository, resourceRepository);
    const errors = await validator.validateCreate(data);

    if (errors.length > 0) {
      return { errors };
    }

    const stockTransaction = await stockTransactionRepository.create(data);

    for (const item of data.items) {
      const inventory = await inventoryRepository.findByResourceId(item.resourceId);
      if (item.type === 'IN') {
        if (inventory) {
          await inventoryRepository.update(inventory.id, { quantity: inventory.quantity + item.quantity });
        } else {
          await inventoryRepository.create({ resourceId: item.resourceId, quantity: item.quantity });
        }
      } else if (item.type === 'OUT' && inventory) {
        await inventoryRepository.update(inventory.id, { quantity: Math.max(0, inventory.quantity - item.quantity) });
      }
    }

    return { stockTransaction };
  }

  static async list(){
    const stockTransactions = await stockTransactionRepository.findAll();
    return { stockTransactions };
  }

  static async get(id){
    const validator = new StockTransactionValidator({}, stockTransactionRepository, inventoryRepository, resourceRepository);
    const errors = await validator.validateGet(id);

    if (errors.length > 0) {
      return { errors };
    }

    const stockTransaction = await stockTransactionRepository.findById(id);
    if (!stockTransaction) {
      return { errors: ["Transação de estoque não encontrada"] };
    }
    return { stockTransaction };
  }

  static async delete(id){
    const validator = new StockTransactionValidator({}, stockTransactionRepository, inventoryRepository, resourceRepository);
    const errors = await validator.validateDelete(id);
    if (errors.length > 0) {
      return { errors };
    }

    await stockTransactionRepository.softDelete(id);

    const stockTransaction = await stockTransactionRepository.findById(id);
    if (stockTransaction) {
      for (const item of stockTransaction.items) {
        const inventory = await inventoryRepository.findByResourceId(item.resourceId);
        if (item.type === 'IN' && inventory) {
          await inventoryRepository.update(inventory.id, { quantity: Math.max(0, inventory.quantity - item.quantity) });
        } else if (item.type === 'OUT') {
          if (inventory) {
            await inventoryRepository.update(inventory.id, { quantity: inventory.quantity + item.quantity });
          } else {
            await inventoryRepository.create({ resourceId: item.resourceId, quantity: item.quantity });
          }
        }
      }
    }

    return;
  }
}