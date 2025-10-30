import { ResourceRepository } from '../../../../../src/contexts/inventory/resources/infra/prisma/resource.repository.js';
import { Resource } from '../../../../../src/contexts/inventory/resources/domain/entities/resource.entity.js';
import prisma from "../../../../../src/shared/infra/database/prisma.js";

jest.mock('../../../../../src/contexts/inventory/resources/domain/entities/resource.entity.js');
jest.mock("../../../../../src/shared/infra/database/prisma.js", () => ({
  __esModule: true,
  default: {
    resource: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  },
}));

describe('ResourceRepository', () => {
  let resourceRepository;
  let prismaMock;

  beforeEach(() => {
    jest.clearAllMocks();
    prismaMock = prisma;
    resourceRepository = new ResourceRepository();
  });

  describe('create', () => {
    it('deve criar um recurso e retornar uma instância de Resource', async () => {
      const mockData = { name: 'Test Resource', price: 100 };
      const mockCreatedResource = { id: '1', ...mockData, createdAt: new Date(), updatedAt: new Date() };
      
      prisma.resource.create.mockResolvedValue(mockCreatedResource);
      Resource.mockImplementation((data) => data);

      const result = await resourceRepository.create(mockData);

      expect(prisma.resource.create).toHaveBeenCalledWith({ data: mockData });
      expect(Resource).toHaveBeenCalledWith(mockCreatedResource);
      expect(result).toEqual(mockCreatedResource);
    });
  });

  describe('findByName', () => {
    it('deve retornar Resource quando encontrado pelo nome', async () => {
      const mockResource = { id: '1', name: 'Test Resource' };
      
      prisma.resource.findUnique.mockResolvedValue(mockResource);
      Resource.mockImplementation((data) => data);

      const result = await resourceRepository.findByName('Test Resource');

      expect(prisma.resource.findUnique).toHaveBeenCalledWith({ where: { name: 'Test Resource' } });
      expect(Resource).toHaveBeenCalledWith(mockResource);
      expect(result).toEqual(mockResource);
    });

    it('deve retornar null quando recurso não for encontrado pelo nome', async () => {
      prisma.resource.findUnique.mockResolvedValue(null);

      const result = await resourceRepository.findByName('Non-existent');

      expect(prisma.resource.findUnique).toHaveBeenCalledWith({ where: { name: 'Non-existent' } });
      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('deve retornar array de Resources não deletados', async () => {
      const mockResources = [
        { id: '1', name: 'Resource 1', deletedAt: null },
        { id: '2', name: 'Resource 2', deletedAt: null }
      ];
      
      prisma.resource.findMany.mockResolvedValue(mockResources);
      Resource.mockImplementation((data) => data);

      const result = await resourceRepository.findAll();

      expect(prisma.resource.findMany).toHaveBeenCalledWith({ where: { deletedAt: null } });
      expect(Resource).toHaveBeenCalledTimes(2);
      expect(result).toEqual(mockResources);
    });

    it('deve retornar array vazio quando não houver recursos', async () => {
      prisma.resource.findMany.mockResolvedValue([]);

      const result = await resourceRepository.findAll();

      expect(prisma.resource.findMany).toHaveBeenCalledWith({ where: { deletedAt: null } });
      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    it('deve retornar Resource quando encontrado pelo ID', async () => {
      const mockResource = { id: '1', name: 'Test Resource' };
      
      prisma.resource.findUnique.mockResolvedValue(mockResource);
      Resource.mockImplementation((data) => data);

      const result = await resourceRepository.findById('1');

      expect(prisma.resource.findUnique).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(Resource).toHaveBeenCalledWith(mockResource);
      expect(result).toEqual(mockResource);
    });

    it('deve retornar null quando recurso não for encontrado pelo ID', async () => {
      prisma.resource.findUnique.mockResolvedValue(null);

      const result = await resourceRepository.findById('999');

      expect(prisma.resource.findUnique).toHaveBeenCalledWith({ where: { id: '999' } });
      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('deve atualizar recurso e retornar Resource atualizado', async () => {
      const mockUpdateData = { name: 'Updated Resource', price: 200 };
      const mockUpdatedResource = { id: '1', ...mockUpdateData, updatedAt: new Date() };
      
      prisma.resource.update.mockResolvedValue(mockUpdatedResource);
      Resource.mockImplementation((data) => data);

      const result = await resourceRepository.update('1', mockUpdateData);

      expect(prisma.resource.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: mockUpdateData,
      });
      expect(Resource).toHaveBeenCalledWith(mockUpdatedResource);
      expect(result).toEqual(mockUpdatedResource);
    });
  });

  describe('softDelete', () => {
    it('deve realizar soft delete do recurso', async () => {
      const mockDeletedResource = { 
        id: '1', 
        name: 'Test Resource', 
        deletedAt: new Date('2023-01-01') 
      };
      
      prisma.resource.update.mockResolvedValue(mockDeletedResource);

      const result = await resourceRepository.softDelete('1');

      expect(prisma.resource.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: { deletedAt: expect.any(Date) },
      });
      expect(result).toEqual(mockDeletedResource);
    });
  });
});