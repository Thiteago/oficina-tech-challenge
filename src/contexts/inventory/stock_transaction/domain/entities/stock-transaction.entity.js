export class StockTransaction {
  constructor({ id, resourceId, type, quantity, createdAt, updatedAt, deletedAt, items }={}) {
    this.id = id;
    this.resourceId = resourceId;
    this.type = type;
    this.quantity = quantity;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.deletedAt = deletedAt;
    this.items = items;
  }

  isValid(){
    return this.items?.length > 0
  }
}