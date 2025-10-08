import prisma from "../../../../shared/infra/database/prisma.js";
import { Client } from "../../domain/entities/client.entity.js";

export class ClientRepository {
  async create(data) {
    const client = await prisma.client.create({ data });
    return new Client(client);
  }

  async update(clientId, data) {
    const updatedClient = await prisma.client.update({
      where: { id: clientId },
      data,
    });
    return new Client(updatedClient);
  }

  async softDelete(id) {
    return await prisma.client.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async findById(id) {
    const client = await prisma.client.findUnique({ where: { id } });
    return client ? new Client(client) : null;
  }

  async findAll() {
    const clients = await prisma.client.findMany({ where: { deletedAt: null }});
    return clients.map(client => new Client(client)) || [];
  }

  async findByDocumentAndType(document, documentType) {
    const client = await prisma.client.findFirst({ where: { document, documentType } });
    return client ? new Client(client) : null;
  }
}
