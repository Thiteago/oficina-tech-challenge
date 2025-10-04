export class StockTransactionValidator {
  constructor(data, stockTransactionRepository, inventoryRepository, resourceRepository) {
    this.data = data || {};
    this.stockTransactionRepository = stockTransactionRepository;
    this.inventoryRepository = inventoryRepository;
    this.resourceRepository = resourceRepository;
  }

  async validateCreate() {
    const errors = [];
    if (!this.data.items || !Array.isArray(this.data.items) || this.data.items.length === 0) {
      errors.push("Items da transação são obrigatórios e devem ser uma lista não vazia");
      return errors;
    }

    for (const item of this.data.items) {
      if (!item.resourceId) {
        errors.push("resourceId é obrigatório para cada item");
      } else {
        const resource = await this.resourceRepository.findById(item.resourceId);
        if (!resource) {
          errors.push(`Recurso com id ${item.resourceId} não encontrado`);
        }
      }
      
      if (typeof item.quantity !== 'number' || item.quantity <= 0) {
        errors.push("quantity deve ser um número maior que zero para cada item");
      }

      if (!['IN', 'OUT'].includes(item.type)) {
        errors.push("type deve ser 'IN' ou 'OUT' para cada item");
      }

      if(item.type === 'OUT') {
        const resource = await this.resourceRepository.findById(item.resourceId);
        if (!resource) {
          errors.push(`Recurso com id ${item.resourceId} não encontrado`);
          continue;
        }
        const inventory = await this.inventoryRepository.findByResourceId(item.resourceId);
        const currentQuantity = inventory ? inventory.quantity : 0;
        if (item.quantity > currentQuantity) {
          errors.push(`Quantidade insuficiente em estoque para o recurso com id ${item.resourceId} /
                       Nome: ${resource.name} - Disponível: ${currentQuantity}, Requerido: ${item.quantity}`);
        }
      }
    }

    return errors;
  }

  async validateGet(id) {
    const errors = [];
    if (!id) {
      errors.push("ID é obrigatório");
    }
    return errors;
  }

  async validateDelete(id) {
    const errors = [];
    if (!id) {
      errors.push("ID é obrigatório");
      return errors;
    }

    const stockTransaction = await this.stockTransactionRepository.findById(id);
    if (!stockTransaction) {
      errors.push("Transação de estoque não existente");
    }

    return errors;
  }
}