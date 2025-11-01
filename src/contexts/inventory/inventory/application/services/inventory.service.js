import { InventoryValidator } from '../validators/inventory.validator.js';

export class InventoryService {
  constructor(inventoryRepository) {
    this.inventoryRepository = inventoryRepository
  }

  async list(){
    try{
      const inventories = await this.inventoryRepository.findAll();
      return { inventories };
    } catch(error){
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async get(id){
    try {
      const validator = new InventoryValidator(this.inventoryRepository);
      const errors = await validator.validateGet(id);

      if (errors.length > 0) {
        return { errors };
      }

      const inventory = await this.inventoryRepository.findById(id);
      if (!inventory) {
        return { errors: ["Inventário não encontrado"] };
      }
      return { inventory };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }
}