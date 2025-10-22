import { InventoryValidator } from '../validators/inventory.validator.js';
import { InventoryRepository } from '../../../resources/infra/prisma/inventory.repository.js';

const inventoryRepository = new InventoryRepository();

export class InventoryService {
  static async list(){
    const inventories = await inventoryRepository.findAll();
    return { inventories };
  }

  static async get(id){
    const validator = new InventoryValidator(inventoryRepository);
    const errors = await validator.validateGet(id);

    if (errors.length > 0) {
      return { errors };
    }

    const inventory = await inventoryRepository.findById(id);
    if (!inventory) {
      return { errors: ["Inventário não encontrado"] };
    }
    return { inventory };
  }
}