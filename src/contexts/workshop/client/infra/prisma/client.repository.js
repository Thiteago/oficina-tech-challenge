import prisma from "../../../../../shared//infra/database/prisma.js";
import { Client } from "../../domain/entities/client.entity.js";
import bcrypt from "bcryptjs";

export class ClientRepository {
  async create(data) {
    const { phone, document, documentType, user, address } = data;

    const result = await prisma.$transaction(async (transaction) => {
      const passwordHash = await bcrypt.hash(user.password, 10);
      const newUser = await transaction.user.create({
        data: {
          email: user.email,
          name: user.name,
          password: passwordHash,
          role: "CLIENT",
        },
      });

      const createData = {
        phone,
        document,
        documentType,
        user: { connect: { id: newUser.id } },
      };

      if (address) {
        createData.address = {
          create: {
            street: address.street,
            number: address.number,
            complement: address.complement,
            neighborhood: address.neighborhood,
            city: address.city,
            state: address.state,
            zipCode: address.zipCode,
            country: address.country,
          },
        };
      }

      const client = await transaction.client.create({
        data: createData,
        include: {
          address: true,
          user: true,
        },
      });

      return client;
    });

    return new Client(result);
  }

  async update(clientId, data) {
    return await prisma.$transaction(async (transaction) => {
      const existingClient = await transaction.client.findUnique({
        where: { id: clientId },
        include: { address: true },
      });
  
      let addressId = existingClient.addressId;
  
      if (data.address) {
        if (addressId) {
          await transaction.address.update({
            where: { id: addressId },
            data: {
              street: data.address.street ?? existingClient.address.street,
              city: data.address.city ?? existingClient.address.city,
              state: data.address.state ?? existingClient.address.state,
              zipCode: data.address.zipCode ?? existingClient.address.zipCode,
              country: data.address.country ?? existingClient.address.country,
            },
          });
        } else {
          const newAddress = await transaction.address.create({
            data: data.address,
          });
          addressId = newAddress.id;
        }
      }
  
      const updatedClient = await transaction.client.update({
        where: { id: clientId },
        data: {
          phone: data.phone ?? existingClient.phone,
          document: data.document ?? existingClient.document,
          documentType: data.documentType ?? existingClient.documentType,
          addressId,
        },
        include: {
          address: true
        }
      });
  
      return new Client(updatedClient);
    });
  }

  async softDelete(id) {
    return await prisma.client.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
  
  async delete(id) {
    return await prisma.client.delete({
      where: { id },
    });
  }
  
  async restore(id) {
    return await prisma.client.update({
      where: { id },
      data: { deletedAt: null },
    });
  }

  async findById(id) {
    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        address: true, 
        vehicles: true,
        proposals: true,
        user: true
      },
    });
    return client ? new Client(client) : null;
  }

  async findAll() {
    const clients = await prisma.client.findMany({where: { deletedAt: null }});
    return clients.map(client => new Client(client)) || [];
  }

  async findByDocumentAndType(document, documentType) {
    const client = await prisma.client.findFirst({ where: { document, documentType } });
    return client ? new Client(client) : null;
  }

  async findByDocument(document) {
    document = document.replaceAll(/\D/g, '');
    const client = await prisma.client.findFirst({
      where: { document },
      include: {
        user: true
      }
    });
    return client ? new Client(client) : null;
  }
}
