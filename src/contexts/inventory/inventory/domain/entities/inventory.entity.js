export class Inventory {
  constructor({id, resourceId, quantity, createdAt, updatedAt, resource}={}) {
    this.id = id;
    this.resource = resource;
    this.resourceId = resourceId;
    this.quantity = quantity;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  haveStock(){
    return this.quantity > 0
  }
}