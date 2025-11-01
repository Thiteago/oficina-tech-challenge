export class Service {
  constructor({ id, name, description, price, createdAt, updatedAt, deletedAt, serviceOrders, serviceResources }={}) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.price = price;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.deletedAt = deletedAt;
    this.serviceOrders = serviceOrders || [];
    this.serviceResources = serviceResources || [];
  }

  isActive(){
    return this.deletedAt == undefined || this.deletedAt == null;
  }
}