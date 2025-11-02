export class Mechanic {
  constructor({ id, user, userId, createdAt, updatedAt, deletedAt, serviceOrders }={}) {
    this.id = id;
    this.user = user;
    this.userId = userId;
    this.createdAt = createdAt; 
    this.updatedAt = updatedAt;
    this.deletedAt = deletedAt;
    this.serviceOrders = serviceOrders || [];
  }

  isActive(){
    return this.deletedAt == undefined || this.deletedAt == null;
  }
}