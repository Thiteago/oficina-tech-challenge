export class Proposal{
  constructor({ id, title, description, totalAmount, status, createdAt, updatedAt, client, clientId, serviceOrders }={}) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.totalAmount = totalAmount;
    this.status = status;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.client = client;
    this.clientId = clientId;
    this.serviceOrders = serviceOrders;
  }

  isFinished(){
    return this.status == 'ACCEPTED' || this.status == 'REFUSED'
  }
}