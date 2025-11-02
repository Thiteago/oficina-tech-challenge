import { MechanicRepository } from '../../../../../src/contexts/workshop/mechanic/infra/prisma/mechanic.repository.js';
import { Mechanic } from '../../../../../src/contexts/workshop/mechanic/domain/entities/mechanic.entity.js';
import prisma from "../../../../../src/shared/infra/database/prisma.js";

jest.mock('../../../../../src/shared/infra/database/prisma.js', () => ({
  $transaction: jest.fn(),
  user: {
    create: jest.fn(),
  },
  mechanic: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    update: jest.fn(),
  },
}));

jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hashed_password'),
}));

describe('MechanicRepository', () => {
  let mechanicRepository;
  let mockPrisma;

  beforeEach(() => {
    mechanicRepository = new MechanicRepository();
    mockPrisma = prisma;
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('deve criar um mecânico com usuário com sucesso', async () => {
      const mockData = {
        specialization: 'Motor',
        experience: 5,
        user: {
          name: 'João Silva',
          email: 'joao@email.com',
          password: 'plain_password'
        }
      };

      const mockCreatedUser = {
        id: 'user-1',
        name: 'João Silva',
        email: 'joao@email.com',
        role: 'MECHANIC',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockCreatedMechanic = {
        id: 'mechanic-1',
        specialization: 'Motor',
        experience: 5,
        userId: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        user: mockCreatedUser,
        serviceOrders: []
      };

      const mockTransaction = {
        user: {
          create: jest.fn().mockResolvedValue(mockCreatedUser),
        },
        mechanic: {
          create: jest.fn().mockResolvedValue(mockCreatedMechanic),
        },
      };

      mockPrisma.$transaction.mockImplementation(async (callback) => {
        return await callback(mockTransaction);
      });

      const result = await mechanicRepository.create(mockData);

      expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
      expect(mockTransaction.user.create).toHaveBeenCalledWith({
        data: {
          email: mockData.user.email,
          name: mockData.user.name,
          password: 'hashed_password',
          role: 'MECHANIC',
        },
      });
      expect(mockTransaction.mechanic.create).toHaveBeenCalledWith({
        data: {
          specialization: mockData.specialization,
          experience: mockData.experience,
          user: { connect: { id: 'user-1' } },
        },
        include: {
          user: true,
          serviceOrders: true,
        },
      });
      expect(result).toBeInstanceOf(Mechanic);
      expect(result).toEqual(new Mechanic(mockCreatedMechanic));
    });

    it('deve lidar com erro ao criar mecânico', async () => {
      const mockData = {
        specialization: 'Motor',
        user: {
          name: 'João Silva',
          email: 'joao@email.com',
          password: 'plain_password'
        }
      };

      const mockError = new Error('Erro de banco de dados');
      
      mockPrisma.$transaction.mockRejectedValue(mockError);

      await expect(mechanicRepository.create(mockData)).rejects.toThrow('Erro de banco de dados');
    });
  });

  describe('findById', () => {
    it('deve retornar um mecânico existente', async () => {
      const mockMechanic = {
        id: 1,
        specialization: 'Motor',
        experience: 5,
        userId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        user: {
          id: 1,
          name: 'João Silva',
          email: 'joao@email.com'
        }
      };

      mockPrisma.mechanic.findUnique.mockResolvedValue(mockMechanic);

      const result = await mechanicRepository.findById(1);

      expect(mockPrisma.mechanic.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: { user: true }
      });
      expect(result).toBeInstanceOf(Mechanic);
      expect(result).toEqual(new Mechanic(mockMechanic));
    });

    it('deve retornar null quando mecânico não for encontrado', async () => {
      mockPrisma.mechanic.findUnique.mockResolvedValue(null);

      const result = await mechanicRepository.findById(999);

      expect(mockPrisma.mechanic.findUnique).toHaveBeenCalledWith({
        where: { id: 999 },
        include: { user: true }
      });
      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('deve retornar lista de mecânicos', async () => {
      const mockMechanics = [
        {
          id: 1,
          specialization: 'Motor',
          experience: 5,
          userId: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          user: {
            id: 1,
            name: 'João Silva',
            email: 'joao@email.com'
          }
        },
        {
          id: 2,
          specialization: 'Elétrica',
          experience: 3,
          userId: 2,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          user: {
            id: 2,
            name: 'Maria Santos',
            email: 'maria@email.com'
          }
        }
      ];

      mockPrisma.mechanic.findMany.mockResolvedValue(mockMechanics);

      const result = await mechanicRepository.findAll();

      expect(mockPrisma.mechanic.findMany).toHaveBeenCalledWith({
        include: { user: true }
      });
      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(Mechanic);
      expect(result[1]).toBeInstanceOf(Mechanic);
      expect(result).toEqual(mockMechanics.map(mechanic => new Mechanic(mechanic)));
    });

    it('deve retornar array vazio quando não houver mecânicos', async () => {
      mockPrisma.mechanic.findMany.mockResolvedValue([]);

      const result = await mechanicRepository.findAll();

      expect(mockPrisma.mechanic.findMany).toHaveBeenCalledWith({
        include: { user: true }
      });
      expect(result).toEqual([]);
    });
  });

  describe('update', () => {
    it('deve atualizar um mecânico com sucesso', async () => {
      const mockData = {
        specialization: 'Suspensão',
        experience: 6
      };

      const mockUpdatedMechanic = {
        id: 1,
        ...mockData,
        userId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null
      };

      mockPrisma.mechanic.update.mockResolvedValue(mockUpdatedMechanic);

      const result = await mechanicRepository.update(1, mockData);

      expect(mockPrisma.mechanic.update).toHaveBeenCalledWith({
        where: { id: 1, deletedAt: null },
        data: mockData
      });
      expect(result).toBeInstanceOf(Mechanic);
      expect(result).toEqual(new Mechanic(mockUpdatedMechanic));
    });

    it('deve lidar com erro ao atualizar mecânico inexistente', async () => {
      const mockData = {
        specialization: 'Suspensão'
      };

      mockPrisma.mechanic.update.mockRejectedValue(new Error('Mecânico não encontrado'));

      await expect(mechanicRepository.update(999, mockData)).rejects.toThrow('Mecânico não encontrado');
      
      expect(mockPrisma.mechanic.update).toHaveBeenCalledWith({
        where: { id: 999, deletedAt: null },
        data: mockData
      });
    });
  });

  describe('softDelete', () => {
    it('deve realizar soft delete de um mecânico', async () => {
      const mockDeletedMechanic = {
        id: 1,
        specialization: 'Motor',
        deletedAt: new Date()
      };

      mockPrisma.mechanic.update.mockResolvedValue(mockDeletedMechanic);

      const result = await mechanicRepository.softDelete(1);

      expect(mockPrisma.mechanic.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { deletedAt: expect.any(Date) }
      });
      expect(result).toEqual(mockDeletedMechanic);
    });

    it('deve lidar com erro ao tentar deletar mecânico inexistente', async () => {
      mockPrisma.mechanic.update.mockRejectedValue(new Error('Mecânico não encontrado'));

      await expect(mechanicRepository.softDelete(999)).rejects.toThrow('Mecânico não encontrado');
      
      expect(mockPrisma.mechanic.update).toHaveBeenCalledWith({
        where: { id: 999 },
        data: { deletedAt: expect.any(Date) }
      });
    });
  });

  describe('findByIdIncludeDeleted', () => {
    it('deve retornar um mecânico mesmo quando deletado', async () => {
      const mockMechanic = {
        id: 1,
        specialization: 'Motor',
        deletedAt: new Date()
      };

      mockPrisma.mechanic.findUnique.mockResolvedValue(mockMechanic);

      const result = await mechanicRepository.findByIdIncludeDeleted(1);

      expect(mockPrisma.mechanic.findUnique).toHaveBeenCalledWith({
        where: { id: 1 }
      });
      expect(result).toEqual(mockMechanic);
    });

    it('deve retornar null para mecânico inexistente incluindo deletados', async () => {
      mockPrisma.mechanic.findUnique.mockResolvedValue(null);

      const result = await mechanicRepository.findByIdIncludeDeleted(999);

      expect(mockPrisma.mechanic.findUnique).toHaveBeenCalledWith({
        where: { id: 999 }
      });
      expect(result).toBeNull();
    });
  });

  describe('restore', () => {
    it('deve restaurar um mecânico deletado', async () => {
      const mockRestoredMechanic = {
        id: 1,
        specialization: 'Motor',
        deletedAt: null
      };

      mockPrisma.mechanic.update.mockResolvedValue(mockRestoredMechanic);

      const result = await mechanicRepository.restore(1);

      expect(mockPrisma.mechanic.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { deletedAt: null }
      });
      expect(result).toEqual(mockRestoredMechanic);
    });

    it('deve lidar com erro ao tentar restaurar mecânico inexistente', async () => {
      mockPrisma.mechanic.update.mockRejectedValue(new Error('Mecânico não encontrado'));

      await expect(mechanicRepository.restore(999)).rejects.toThrow('Mecânico não encontrado');
      
      expect(mockPrisma.mechanic.update).toHaveBeenCalledWith({
        where: { id: 999 },
        data: { deletedAt: null }
      });
    });
  });
});