export class Vehicle {
  constructor({ id, make, model, year, vin, licensePlate, clientId, createdAt, updatedAt, deletedAt } = {}) {
    this.id = id;
    this.make = make;
    this.model = model;
    this.year = year;
    this.vin = vin;
    this.licensePlate = licensePlate;
    this.clientId = clientId;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.deletedAt = deletedAt;
  }
}
