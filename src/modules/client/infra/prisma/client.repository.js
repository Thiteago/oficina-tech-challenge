import prisma from "../../../../shared/infra/database/prisma.js";
import { Client } from "../../domain/entities/client.entity.js";

export class ClientRepository {
  async findById(id) {
    const client = await prisma.client.findUnique({ where: { id } });
    return client ? new Client(client) : null;
  }
}
