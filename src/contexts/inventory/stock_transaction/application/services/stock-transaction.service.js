import { StockTransactionValidator } from "../validators/stock-transaction.validator.js";

export class StockTransactionService {
  constructor(stockTransactionService, inventoryRepository, resourceRepository) {
    this.stockTransactionService = stockTransactionService;
    this.inventoryRepository = inventoryRepository;
    this.resourceRepository = resourceRepository;
  }

  async create(data){
    try {
      const validator = new StockTransactionValidator(data, this.stockTransactionService, this.inventoryRepository, this.resourceRepository);
      const errors = await validator.validateCreate(data);

      if (errors?.length > 0) {
        return { errors };
      }
      const stockTransaction = await this.stockTransactionService.create(data);

      for (const item of data.items) {
        const inventory = await this.inventoryRepository.findByResourceId(item.resourceId);
        if (item.type === 'IN') {
          if (inventory) {
            await this.inventoryRepository.update(inventory.id, { quantity: inventory.quantity + item.quantity });
          } else {
            await this.inventoryRepository.create({ resourceId: item.resourceId, quantity: item.quantity });
          }
        } else if (item.type === 'OUT' && inventory) {
          await this.inventoryRepository.update(inventory.id, { quantity: Math.max(0, inventory.quantity - item.quantity) });
        }
      }
      return { stockTransaction };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async list(){
    try {
      const stockTransactions = await this.stockTransactionService.findAll();
      return { stockTransactions };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async get(id){
    try {
      const validator = new StockTransactionValidator({}, this.stockTransactionService, this.inventoryRepository, this.resourceRepository);
      const errors = await validator.validateGet(id);

      if (errors?.length > 0) {
        return { errors };
      }

      const stockTransaction = await this.stockTransactionService.findById(id);
      if (!stockTransaction) {
        return { errors: ["Transação de estoque não encontrada"] };
      }
      return { stockTransaction };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async delete(id){
    try {
      const validator = new StockTransactionValidator({}, this.stockTransactionService, this.inventoryRepository, this.resourceRepository);
      const errors = await validator.validateDelete(id);
      if (errors?.length > 0) {
        return { errors };
      }

      await this.stockTransactionService.softDelete(id);

      const stockTransaction = await this.stockTransactionService.findById(id);
      if (stockTransaction) {
        for (const item of stockTransaction.items) {
          const inventory = await this.inventoryRepository.findByResourceId(item.resourceId);
          if (item.type === 'IN' && inventory) {
            await this.inventoryRepository.update(inventory.id, { quantity: Math.max(0, inventory.quantity - item.quantity) });
          } else if (item.type === 'OUT') {
            if (inventory) {
              await this.inventoryRepository.update(inventory.id, { quantity: inventory.quantity + item.quantity });
            } else {
              await this.inventoryRepository.create({ resourceId: item.resourceId, quantity: item.quantity });
            }
          }
        }
      }

      return { errors }
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }
}