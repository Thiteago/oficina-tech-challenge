export class InventoryValidator {
  constructor(inventoryRepository) {
    this.inventoryRepository = inventoryRepository;
  }

  async validateGet(id) {
    const errors = [];
    if (!id) {
      errors.push("ID é obrigatório");
    }
    return errors;
  }

  async validateList() {
    const errors = [];
    const inventories = await this.inventoryRepository.findAll();
    if (!inventories || inventories.length === 0) {
      errors.push("Nenhum inventário encontrado");
    }
    return errors;
  }
}