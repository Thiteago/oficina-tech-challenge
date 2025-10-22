export class Client {
  constructor({
    id,
    phone,
    address,
    addressId,
    document,
    documentType = "CPF",
    userId,
    createdAt = new Date(),
    updatedAt = new Date(),
    deletedAt = null,
    user,
    vehicles = [],
    proposals = [],
  }={}) {
    this.id = id;
    this.phone = phone;
    this.addressId = addressId;
    this.document = document;
    this.documentType = documentType;
    this.userId = userId;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.deletedAt = deletedAt;

    // Relacionamentos
    this.user = user;
    this.address = address;
    this.vehicles = [];
    this.proposals = [];
  }
}