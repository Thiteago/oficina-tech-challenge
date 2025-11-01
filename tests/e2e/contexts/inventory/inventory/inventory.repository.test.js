import { InventoryRepository } from '../../../../../src/contexts/inventory/inventory/infra/prisma/inventory.repository.js';
import { Inventory } from '../../../../../src/contexts/inventory/inventory/domain/entities/inventory.entity';
import prisma from "../../../../../src/shared/infra/database/prisma.js";

jest.mock('../../../../../src/shared/infra/database/prisma.js', () => ({
  __esModule: true,
  default: {
    inventory: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  },
}));

describe('InventoryRepository', () => {
  let inventoryRepository;
  let prismaMock;

  beforeEach(() => {
    jest.clearAllMocks();
    
    prismaMock = prisma;
    inventoryRepository = new InventoryRepository();
  });

  describe('findAll', () => {
    it('deve retornar todos os inventários', async () => {
      const mockInventories = [
        {
          id: 1,
          resourceId: 1,
          quantity: 100,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-02'),
          resource: { id: 1, name: 'Óleo do Motor' }
        },
        {
          id: 2,
          resourceId: 2,
          quantity: 50,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-02'),
          resource: { id: 2, name: 'Filtro de Ar' }
        }
      ];

      prismaMock.inventory.findMany.mockResolvedValue(mockInventories);

      const result = await inventoryRepository.findAll();

      expect(prismaMock.inventory.findMany).toHaveBeenCalledWith({
        include: { resource: true }
      });

      expect(result).toHaveLength(2);
      for (const [index, inventory] of result.entries()) {
        expect(inventory).toBeInstanceOf(Inventory);
        expect(inventory.id).toBe(mockInventories[index].id);
        expect(inventory.quantity).toBe(mockInventories[index].quantity);
        expect(inventory.resource).toEqual(mockInventories[index].resource);
      }
    });

    it('deve retornar array vazio quando não houver inventários', async () => {
      prismaMock.inventory.findMany.mockResolvedValue([]);

      const result = await inventoryRepository.findAll();

      expect(prismaMock.inventory.findMany).toHaveBeenCalledWith({
        include: { resource: true }
      });
      expect(result).toEqual([]);
    });
  });

  describe('findManyByCondition', () => {
    it('deve retornar inventários baseados na condição fornecida', async () => {
      const condition = {
        where: {
          quantity: {
            gt: 0
          }
        },
        include: {
          resource: true
        }
      };

      const mockInventories = [
        {
          id: 1,
          resourceId: 1,
          quantity: 100,
          resource: { id: 1, name: 'Óleo do Motor' }
        }
      ];

      prismaMock.inventory.findMany.mockResolvedValue(mockInventories);

      const result = await inventoryRepository.findManyByCondition(condition);

      expect(prismaMock.inventory.findMany).toHaveBeenCalledWith(condition);
      expect(result).toEqual(mockInventories);
    });

    it('deve retornar array vazio quando nenhum inventário atender à condição', async () => {
      const condition = {
        where: {
          quantity: {
            gt: 1000
          }
        }
      };

      prismaMock.inventory.findMany.mockResolvedValue([]);

      const result = await inventoryRepository.findManyByCondition(condition);

      expect(prismaMock.inventory.findMany).toHaveBeenCalledWith(condition);
      expect(result).toEqual([]);
    });

    it('deve lidar com condições complexas', async () => {
      const complexCondition = {
        where: {
          OR: [
            { quantity: { gt: 0 } },
            { resource: { category: 'Filtros' } }
          ]
        },
        orderBy: {
          quantity: 'desc'
        },
        take: 10
      };

      const mockInventories = [
        {
          id: 1,
          resourceId: 1,
          quantity: 100,
          resource: { id: 1, name: 'Filtro de Óleo', category: 'Filtros' }
        }
      ];

      prismaMock.inventory.findMany.mockResolvedValue(mockInventories);

      const result = await inventoryRepository.findManyByCondition(complexCondition);

      expect(prismaMock.inventory.findMany).toHaveBeenCalledWith(complexCondition);
      expect(result).toEqual(mockInventories);
    });
  });

  describe('findById', () => {
    it('deve retornar um inventário quando encontrado por ID', async () => {
      const mockInventory = {
        id: 1,
        resourceId: 1,
        quantity: 100,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
        resource: { id: 1, name: 'Óleo do Motor' }
      };

      prismaMock.inventory.findUnique.mockResolvedValue(mockInventory);

      const result = await inventoryRepository.findById(1);

      expect(prismaMock.inventory.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: { resource: true }
      });

      expect(result).toBeInstanceOf(Inventory);
      expect(result.id).toBe(1);
      expect(result.quantity).toBe(100);
      expect(result.resource).toEqual({ id: 1, name: 'Óleo do Motor' });
    });

    it('deve retornar null quando inventário não for encontrado por ID', async () => {
      prismaMock.inventory.findUnique.mockResolvedValue(null);

      const result = await inventoryRepository.findById(999);

      expect(prismaMock.inventory.findUnique).toHaveBeenCalledWith({
        where: { id: 999 },
        include: { resource: true }
      });

      expect(result).toBeNull();
    });
  });

  describe('findByResourceId', () => {
    it('deve retornar um inventário quando encontrado por resourceId', async () => {
      const mockInventory = {
        id: 1,
        resourceId: 5,
        quantity: 75,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
        resource: { id: 5, name: 'Filtro de Combustível' }
      };

      prismaMock.inventory.findUnique.mockResolvedValue(mockInventory);

      const result = await inventoryRepository.findByResourceId(5);

      expect(prismaMock.inventory.findUnique).toHaveBeenCalledWith({
        where: { resourceId: 5 },
        include: { resource: true }
      });

      expect(result).toBeInstanceOf(Inventory);
      expect(result.id).toBe(1);
      expect(result.resourceId).toBe(5);
      expect(result.quantity).toBe(75);
      expect(result.resource).toEqual({ id: 5, name: 'Filtro de Combustível' });
    });

    it('deve retornar null quando inventário não for encontrado por resourceId', async () => {
      prismaMock.inventory.findUnique.mockResolvedValue(null);

      const result = await inventoryRepository.findByResourceId(999);

      expect(prismaMock.inventory.findUnique).toHaveBeenCalledWith({
        where: { resourceId: 999 },
        include: { resource: true }
      });

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('deve criar um novo inventário com sucesso', async () => {
      const createData = {
        resourceId: 1,
        quantity: 100
      };

      const mockCreatedInventory = {
        id: 1,
        ...createData,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01')
      };

      prismaMock.inventory.create.mockResolvedValue(mockCreatedInventory);

      const result = await inventoryRepository.create(createData);

      expect(prismaMock.inventory.create).toHaveBeenCalledWith({
        data: createData
      });

      expect(result).toBeInstanceOf(Inventory);
      expect(result.id).toBe(1);
      expect(result.resourceId).toBe(1);
      expect(result.quantity).toBe(100);
    });

    it('deve criar inventário com quantidade zero', async () => {
      const createData = {
        resourceId: 2,
        quantity: 0
      };

      const mockCreatedInventory = {
        id: 2,
        ...createData,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      prismaMock.inventory.create.mockResolvedValue(mockCreatedInventory);

      const result = await inventoryRepository.create(createData);

      expect(prismaMock.inventory.create).toHaveBeenCalledWith({
        data: createData
      });

      expect(result).toBeInstanceOf(Inventory);
      expect(result.quantity).toBe(0);
    });

    it('deve criar inventário com quantidade negativa', async () => {
      const createData = {
        resourceId: 3,
        quantity: -5
      };

      const mockCreatedInventory = {
        id: 3,
        ...createData,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      prismaMock.inventory.create.mockResolvedValue(mockCreatedInventory);

      const result = await inventoryRepository.create(createData);

      expect(prismaMock.inventory.create).toHaveBeenCalledWith({
        data: createData
      });

      expect(result).toBeInstanceOf(Inventory);
      expect(result.quantity).toBe(-5);
    });
  });

  describe('update', () => {
    it('deve atualizar um inventário com sucesso', async () => {
      const updateData = {
        quantity: 150
      };

      const mockUpdatedInventory = {
        id: 1,
        resourceId: 1,
        quantity: 150,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-03')
      };

      prismaMock.inventory.update.mockResolvedValue(mockUpdatedInventory);

      const result = await inventoryRepository.update(1, updateData);

      expect(prismaMock.inventory.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: updateData
      });

      expect(result).toBeInstanceOf(Inventory);
      expect(result.id).toBe(1);
      expect(result.quantity).toBe(150);
      expect(result.updatedAt).toEqual(new Date('2024-01-03'));
    });

    it('deve atualizar múltiplos campos do inventário', async () => {
      const updateData = {
        quantity: 200,
        resourceId: 2
      };

      const mockUpdatedInventory = {
        id: 1,
        resourceId: 2,
        quantity: 200,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-03')
      };

      prismaMock.inventory.update.mockResolvedValue(mockUpdatedInventory);

      const result = await inventoryRepository.update(1, updateData);

      expect(prismaMock.inventory.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: updateData
      });

      expect(result).toBeInstanceOf(Inventory);
      expect(result.resourceId).toBe(2);
      expect(result.quantity).toBe(200);
    });

    it('deve lidar com atualização para quantidade zero', async () => {
      const updateData = {
        quantity: 0
      };

      const mockUpdatedInventory = {
        id: 1,
        resourceId: 1,
        quantity: 0,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-03')
      };

      prismaMock.inventory.update.mockResolvedValue(mockUpdatedInventory);

      const result = await inventoryRepository.update(1, updateData);

      expect(prismaMock.inventory.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: updateData
      });

      expect(result).toBeInstanceOf(Inventory);
      expect(result.quantity).toBe(0);
    });
  });

  describe('Casos de Borda e Erro', () => {
    it('deve lidar com erro do Prisma no findAll', async () => {
      prismaMock.inventory.findMany.mockRejectedValue(new Error('Database error'));

      await expect(inventoryRepository.findAll()).rejects.toThrow('Database error');
    });

    it('deve lidar com erro do Prisma no findById', async () => {
      prismaMock.inventory.findUnique.mockRejectedValue(new Error('Database error'));

      await expect(inventoryRepository.findById(1)).rejects.toThrow('Database error');
    });

    it('deve lidar com erro do Prisma no create', async () => {
      const createData = { resourceId: 1, quantity: 100 };
      prismaMock.inventory.create.mockRejectedValue(new Error('Database error'));

      await expect(inventoryRepository.create(createData)).rejects.toThrow('Database error');
    });

    it('deve lidar com erro do Prisma no update', async () => {
      const updateData = { quantity: 150 };
      prismaMock.inventory.update.mockRejectedValue(new Error('Database error'));

      await expect(inventoryRepository.update(1, updateData)).rejects.toThrow('Database error');
    });

    it('deve lidar com ID não numérico no findById', async () => {
      const mockInventory = {
        id: '1',
        resourceId: 1,
        quantity: 100
      };

      prismaMock.inventory.findUnique.mockResolvedValue(mockInventory);

      const result = await inventoryRepository.findById('1');

      expect(prismaMock.inventory.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
        include: { resource: true }
      });

      expect(result).toBeInstanceOf(Inventory);
      expect(result.id).toBe('1');
    });
  });

  describe('Transformação para Inventory Entity', () => {
    it('deve sempre retornar instância de Inventory nos métodos que retornam single item', async () => {
      const mockData = {
        id: 1,
        resourceId: 1,
        quantity: 100,
        resource: { id: 1, name: 'Test Resource' }
      };

      prismaMock.inventory.create.mockResolvedValue(mockData);
      const created = await inventoryRepository.create(mockData);
      expect(created).toBeInstanceOf(Inventory);

      prismaMock.inventory.update.mockResolvedValue(mockData);
      const updated = await inventoryRepository.update(1, { quantity: 100 });
      expect(updated).toBeInstanceOf(Inventory);

      prismaMock.inventory.findUnique.mockResolvedValue(mockData);
      const foundById = await inventoryRepository.findById(1);
      expect(foundById).toBeInstanceOf(Inventory);

      prismaMock.inventory.findUnique.mockResolvedValue(mockData);
      const foundByResourceId = await inventoryRepository.findByResourceId(1);
      expect(foundByResourceId).toBeInstanceOf(Inventory);

      jest.clearAllMocks();
    });

    it('deve transformar array de inventários em array de Inventory entities no findAll', async () => {
      const mockInventories = [
        { id: 1, resourceId: 1, quantity: 100, resource: { id: 1, name: 'Resource 1' } },
        { id: 2, resourceId: 2, quantity: 200, resource: { id: 2, name: 'Resource 2' } }
      ];

      prismaMock.inventory.findMany.mockResolvedValue(mockInventories);

      const result = await inventoryRepository.findAll();

      expect(result).toHaveLength(2);
      for(const item of result){
        expect(item).toBeInstanceOf(Inventory);
      }
    });
  });
});