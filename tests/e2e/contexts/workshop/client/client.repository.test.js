import { ClientRepository } from '../../../../../src/contexts/workshop/client/infra/prisma/client.repository.js';
import { Client } from '../../../../../src/contexts/workshop/client/domain/entities/client.entity.js';

jest.mock('../../../../../src/shared/infra/database/prisma.js', () => {
  const mockPrisma = {
    $transaction: jest.fn(),
    client: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    user: {
      update: jest.fn(),
    },
    address: {
      create: jest.fn(),
      update: jest.fn(),
    },
  };
  
  return {
    __esModule: true,
    default: mockPrisma,
  };
});

const mockPrisma = require('../../../../../src/shared/infra/database/prisma.js').default;


describe('ClientRepository', () => {
  let clientRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    clientRepository = new ClientRepository();
  });

  describe('create', () => {
    it('deve criar um cliente sem endereço e retornar uma instância de Client', async () => {
      const clientData = {
        phone: '11999999999',
        document: '12345678900',
        documentType: 'CPF',
        user: {
          name: 'John Doe',
          email: 'user@example.com',
          password: 'securepassword',
        }
      };

      const createdClient = {
        id: 'client-1',
        ...clientData,
        address: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.$transaction.mockImplementation(async (callback) => {
        return await callback({
          user: {
            create: jest.fn().mockResolvedValue(clientData.user),
          },
          client: {
            create: jest.fn().mockResolvedValue(createdClient),
          },
        });
      });

      const result = await clientRepository.create(clientData);

      expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
      expect(result).toBeInstanceOf(Client);
      expect(result.id).toBe(createdClient.id);
      expect(result.phone).toBe(clientData.phone);
    });

    it('deve criar um cliente com endereço e retornar uma instância de Client', async () => {
      const clientData = {
        phone: '11999999999',
        document: '12345678900',
        documentType: 'CPF',
        user: {
          name: 'John Doe',
          email: 'user@example.com',
          password: 'securepassword',
        },
        address: {
          street: 'Rua Teste',
          number: '123',
          complement: 'Apto 1',
          neighborhood: 'Centro',
          city: 'São Paulo',
          state: 'SP',
          zipCode: '01234000',
          country: 'Brasil',
        },
      };
    
      const createdUser = {
        id: 'user-1',
        ...clientData.user,
        role: 'CLIENT',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    
      const createdClient = {
        id: 'client-1',
        phone: clientData.phone,
        document: clientData.document,
        documentType: clientData.documentType,
        userId: createdUser.id,
        address: {
          id: 'address-1',
          ...clientData.address,
          clientId: 'client-1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        user: createdUser,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    
      const mockTransaction = {
        user: {
          create: jest.fn().mockResolvedValue(createdUser),
        },
        client: {
          create: jest.fn().mockResolvedValue(createdClient),
        },
      };
    
      mockPrisma.$transaction.mockImplementation(async (callback) => {
        return await callback(mockTransaction);
      });
    
      const result = await clientRepository.create(clientData);
    
      expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
      
      expect(mockTransaction.user.create).toHaveBeenCalledTimes(1);
    
      expect(mockTransaction.client.create).toHaveBeenCalledWith({
        data: {
          phone: clientData.phone,
          document: clientData.document,
          documentType: clientData.documentType,
          user: { connect: { id: 'user-1' } },
          address: {
            create: clientData.address,
          },
        },
        include: {
          address: true,
          user: true,
        },
      });

      expect(result).toBeInstanceOf(Client);
      expect(result.address.street).toBe(clientData.address.street);
      expect(result.user.email).toBe(clientData.user.email);
      expect(result.user.role).toBe('CLIENT');
    });

    it('deve lançar erro se a transação falhar', async () => {
      const clientData = {
        phone: '11999999999',
        document: '12345678900',
        documentType: 'CPF',
        userId: 'user-1',
      };

      mockPrisma.$transaction.mockRejectedValue(new Error('Database error'));

      await expect(clientRepository.create(clientData)).rejects.toThrow('Database error');
    });
  });

  describe('update', () => {
    it('deve atualizar um cliente sem modificar o endereço existente', async () => {
      const clientId = 'client-1';
      const updateData = {
        phone: '11888888888',
        document: '98765432100',
      };

      const existingClient = {
        id: clientId,
        phone: '11999999999',
        document: '12345678900',
        documentType: 'CPF',
        addressId: 'address-1',
        address: {
          id: 'address-1',
          street: 'Rua Antiga',
          city: 'São Paulo',
          state: 'SP',
          zipCode: '01234000',
          country: 'Brasil',
        },
      };

      const updatedClient = {
        ...existingClient,
        ...updateData,
      };

      const mockTransaction = {
        client: {
          findUnique: jest.fn().mockResolvedValue(existingClient),
          update: jest.fn().mockResolvedValue(updatedClient),
        },
        address: {
          update: jest.fn(),
        },
      };

      mockPrisma.$transaction.mockImplementation(async (callback) => {
        return await callback(mockTransaction);
      });

      const result = await clientRepository.update(clientId, updateData);

      expect(mockTransaction.client.findUnique).toHaveBeenCalledWith({
        where: { id: clientId },
        include: { address: true },
      });
      expect(mockTransaction.address.update).not.toHaveBeenCalled();
      expect(mockTransaction.client.update).toHaveBeenCalledWith({
        where: { id: clientId },
        data: {
          phone: updateData.phone,
          document: updateData.document,
          documentType: existingClient.documentType,
          addressId: existingClient.addressId,
        },
        include: {
          address: true,
        },
      });
      expect(result).toBeInstanceOf(Client);
      expect(result.phone).toBe(updateData.phone);
    });

    it('deve atualizar um cliente com endereço existente', async () => {
      const clientId = 'client-1';
      const updateData = {
        phone: '11888888888',
        address: {
          street: 'Rua Nova',
          city: 'Rio de Janeiro',
          state: 'RJ',
          zipCode: '22000000',
          country: 'Brasil',
        },
      };

      const existingClient = {
        id: clientId,
        phone: '11999999999',
        document: '12345678900',
        documentType: 'CPF',
        addressId: 'address-1',
        address: {
          id: 'address-1',
          street: 'Rua Antiga',
          city: 'São Paulo',
          state: 'SP',
          zipCode: '01234000',
          country: 'Brasil',
        },
      };

      const updatedClient = {
        ...existingClient,
        phone: updateData.phone,
      };

      const mockTransaction = {
        client: {
          findUnique: jest.fn().mockResolvedValue(existingClient),
          update: jest.fn().mockResolvedValue(updatedClient),
        },
        address: {
          update: jest.fn().mockResolvedValue({ id: 'address-1' }),
        },
      };

      mockPrisma.$transaction.mockImplementation(async (callback) => {
        return await callback(mockTransaction);
      });

      const result = await clientRepository.update(clientId, updateData);

      expect(mockTransaction.address.update).toHaveBeenCalledWith({
        where: { id: existingClient.addressId },
        data: {
          street: updateData.address.street,
          city: updateData.address.city,
          state: updateData.address.state,
          zipCode: updateData.address.zipCode,
          country: updateData.address.country,
        },
      });
      expect(result).toBeInstanceOf(Client);
    });

    it('deve criar um novo endereço se o cliente não tiver um', async () => {
      const clientId = 'client-1';
      const updateData = {
        address: {
          street: 'Rua Nova',
          city: 'Rio de Janeiro',
          state: 'RJ',
          zipCode: '22000000',
          country: 'Brasil',
        },
      };

      const existingClient = {
        id: clientId,
        phone: '11999999999',
        document: '12345678900',
        documentType: 'CPF',
        addressId: null,
        address: null,
      };

      const newAddress = { id: 'address-new', ...updateData.address };
      const updatedClient = {
        ...existingClient,
        addressId: 'address-new',
      };

      const mockTransaction = {
        client: {
          findUnique: jest.fn().mockResolvedValue(existingClient),
          update: jest.fn().mockResolvedValue(updatedClient),
        },
        address: {
          create: jest.fn().mockResolvedValue(newAddress),
        },
      };

      mockPrisma.$transaction.mockImplementation(async (callback) => {
        return await callback(mockTransaction);
      });

      await clientRepository.update(clientId, updateData);

      expect(mockTransaction.address.create).toHaveBeenCalledWith({
        data: updateData.address,
      });
      expect(mockTransaction.client.update).toHaveBeenCalledWith({
        where: { id: clientId },
        data: {
          phone: existingClient.phone,
          document: existingClient.document,
          documentType: existingClient.documentType,
          addressId: newAddress.id,
        },
        include: {
          address: true,
        },
      });
    });

    it('deve lançar erro se o cliente não for encontrado no update', async () => {
      const clientId = 'non-existent';
      const updateData = { phone: '11888888888' };

      const mockTransaction = {
        client: {
          findUnique: jest.fn().mockResolvedValue(null),
        },
      };

      mockPrisma.$transaction.mockImplementation(async (callback) => {
        return await callback(mockTransaction);
      });

      await expect(clientRepository.update(clientId, updateData)).rejects.toThrow();
    });
  });

  describe('softDelete', () => {
    it('deve fazer soft delete do cliente', async () => {
      const clientId = 'client-1';
      const deletedClient = {
        id: clientId,
        deletedAt: new Date(),
      };

      mockPrisma.client.update.mockResolvedValue(deletedClient);

      const result = await clientRepository.softDelete(clientId);

      expect(mockPrisma.client.update).toHaveBeenCalledWith({
        where: { id: clientId },
        data: { deletedAt: expect.any(Date) },
      });
      expect(result).toEqual(deletedClient);
    });
  });

  describe('restore', () => {
    it('deve restaurar um cliente deletado', async () => {
      const clientId = 'client-1';
      const restoredClient = {
        id: clientId,
        deletedAt: null,
      };

      mockPrisma.client.update.mockResolvedValue(restoredClient);

      const result = await clientRepository.restore(clientId);

      expect(mockPrisma.client.update).toHaveBeenCalledWith({
        where: { id: clientId },
        data: { deletedAt: null },
      });
      expect(result).toEqual(restoredClient);
    });
  });

  describe('findById', () => {
    it('deve retornar um cliente quando encontrado', async () => {
      const clientId = 'client-1';
      const clientData = {
        id: clientId,
        phone: '11999999999',
        document: '12345678900',
        documentType: 'CPF',
        userId: 'user-1',
        address: { id: 'address-1', street: 'Rua Teste' },
        vehicles: [],
        proposals: [],
        user: { id: 'user-1', name: 'John Doe' },
      };

      mockPrisma.client.findUnique.mockResolvedValue(clientData);

      const result = await clientRepository.findById(clientId);

      expect(mockPrisma.client.findUnique).toHaveBeenCalledWith({
        where: { id: clientId },
        include: {
          address: true,
          vehicles: true,
          proposals: true,
          user: true,
        },
      });
      expect(result).toBeInstanceOf(Client);
      expect(result.id).toBe(clientId);
    });

    it('deve retornar null quando cliente não for encontrado', async () => {
      const clientId = 'non-existent';
      mockPrisma.client.findUnique.mockResolvedValue(null);

      const result = await clientRepository.findById(clientId);

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('deve retornar array de clientes não deletados', async () => {
      const clientsData = [
        {
          id: 'client-1',
          phone: '11999999999',
          document: '12345678900',
          documentType: 'CPF',
          deletedAt: null,
        },
        {
          id: 'client-2',
          phone: '11888888888',
          document: '98765432100',
          documentType: 'CPF',
          deletedAt: null,
        },
      ];

      mockPrisma.client.findMany.mockResolvedValue(clientsData);

      const result = await clientRepository.findAll();

      expect(mockPrisma.client.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
      });
      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(Client);
      expect(result[1]).toBeInstanceOf(Client);
    });

    it('deve retornar array vazio quando não houver clientes', async () => {
      mockPrisma.client.findMany.mockResolvedValue([]);

      const result = await clientRepository.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findByDocumentAndType', () => {
    it('deve retornar cliente quando encontrado por documento e tipo', async () => {
      const document = '12345678900';
      const documentType = 'CPF';
      const clientData = {
        id: 'client-1',
        document,
        documentType,
        phone: '11999999999',
      };

      mockPrisma.client.findFirst.mockResolvedValue(clientData);

      const result = await clientRepository.findByDocumentAndType(document, documentType);

      expect(mockPrisma.client.findFirst).toHaveBeenCalledWith({
        where: { document, documentType },
      });
      expect(result).toBeInstanceOf(Client);
      expect(result.document).toBe(document);
    });

    it('deve retornar null quando cliente não for encontrado por documento e tipo', async () => {
      const document = '00000000000';
      const documentType = 'CPF';

      mockPrisma.client.findFirst.mockResolvedValue(null);

      const result = await clientRepository.findByDocumentAndType(document, documentType);

      expect(result).toBeNull();
    });
  });
});