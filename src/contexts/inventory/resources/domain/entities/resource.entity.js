export class Resource {
  constructor({id, name, description, price, createdAt, updatedAt, deletedAt}={}) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.price = price;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.deletedAt = deletedAt;
  }

  isActive(){
    return this.deletedAt == undefined || this.deletedAt == null;
  }
}