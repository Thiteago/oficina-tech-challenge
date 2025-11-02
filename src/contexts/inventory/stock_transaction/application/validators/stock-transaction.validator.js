export class StockTransactionValidator {
  constructor(data, stockTransactionRepository, inventoryRepository, resourceRepository) {
    this.data = data || {};
    this.stockTransactionRepository = stockTransactionRepository;
    this.inventoryRepository = inventoryRepository;
    this.resourceRepository = resourceRepository;
    this.errors = [];
  }

  async validateBase(){
    const { items } = this.data;
    if (!items || !Array.isArray(items) || items.length === 0) {
      this.errors.push("Items da transação são obrigatórios e devem ser uma lista não vazia");
      return this.errors;
    }else{
      for (const item of items) {
        if (!item.resourceId) {
          this.errors.push("resourceId é obrigatório para cada item");
        }
      }
    }
  }

  async validateCreate() {
    this.validateBase()
    if(this.errors.length > 0) return this.errors;

    const { items } = this.data;

    for (const item of items) {
      const resource = await this.resourceRepository.findById(item.resourceId);
      if (!resource) {
        this.errors.push(`Recurso com id ${item.resourceId} não encontrado`);
      }
      
      if (typeof item.quantity !== 'number' || item.quantity <= 0) {
        this.errors.push("quantity deve ser um número maior que zero para cada item");
      }

      if(!await this.validateType(item)) continue;
    }

    return this.errors;
  }

  async validateGet(id) {
    if (!id) {
      this.errors.push("ID é obrigatório");
    }
    return this.errors;
  }

  async validateDelete(id) {
    if (!id) {
      this.errors.push("ID é obrigatório");
      return this.errors;
    }

    const stockTransaction = await this.stockTransactionRepository.findById(id);
    if (!stockTransaction) {
      this.errors.push("Transação de estoque não existente");
    }

    return this.errors;
  }

  async validateType(item){
    if (!['IN', 'OUT'].includes(item.type)) {
      this.errors.push("type deve ser 'IN' ou 'OUT' para cada item");
    }

    if(item.type === 'OUT') {
      const resource = await this.resourceRepository.findById(item.resourceId);
      if (!resource) {
        this.errors.push(`Recurso com id ${item.resourceId} não encontrado`);
        return false
      }
      const inventory = await this.inventoryRepository.findByResourceId(item.resourceId);
      const currentQuantity = inventory ? inventory.quantity : 0;
      if (item.quantity > currentQuantity) {
        this.errors.push(`Quantidade insuficiente em estoque para o recurso com id ${item.resourceId} / Nome: ${resource.name} - Disponível: ${currentQuantity}, Requerido: ${item.quantity}`);
      }
    }
    return true;
  }
}