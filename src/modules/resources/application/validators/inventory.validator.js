export class InventoryValidator {
  constructor(inventoryRepository) {
    this.inventoryRepository = inventoryRepository;
    this.errors = [];
  }

  async validateGet(id) {
    if (!id) {
      this.errors.push("ID é obrigatório");
    }
    return this.errors;
  }

  async validateList() {
    const inventories = await this.inventoryRepository.findAll();
    if (inventories == null) this.errors.push("Erro ao recuperar inventários");
    return this.errors;
  }
}