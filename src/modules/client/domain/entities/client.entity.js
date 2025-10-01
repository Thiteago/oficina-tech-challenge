export class Client {
  constructor({
    id,
    phone,
    addressId,
    document,
    documentType = "CPF",
    userId,
    createdAt = new Date(),
    updatedAt = new Date(),
  }) {
    this.id = id;
    this.phone = phone;
    this.addressId = addressId;
    this.document = document;
    this.documentType = documentType;
    this.userId = userId;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;

    // Relacionamentos
    this.address = null;
    this.user = null;
    this.vehicles = [];
    this.proposals = [];
  }
}