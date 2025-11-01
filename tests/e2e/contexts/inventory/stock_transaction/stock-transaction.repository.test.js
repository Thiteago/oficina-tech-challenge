import { StockTransactionRepository } from '.../../../../../src/contexts/inventory/stock_transaction/infra/prisma/stock-transaction.repository.js';
import { StockTransaction } from '../../../../../src/contexts/inventory/stock_transaction/domain/entities/stock-transaction.entity';
import prisma from "../../../../../src/shared/infra/database/prisma.js";

jest.mock('../../../../../src/contexts/inventory/stock_transaction/domain/entities/stock-transaction.entity');
jest.mock("../../../../../src/shared/infra/database/prisma.js", () => ({
  __esModule: true,
  default: {
    stockTransaction: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  },
}));

describe('StockTransactionRepository', () => {
  let stockTransactionRepository;
  let prismaMock;
  
  beforeEach(() => {
    stockTransactionRepository = new StockTransactionRepository();
    prismaMock = prisma;
    StockTransaction.mockClear();
  });

  describe('create', () => {
    it('deve criar stock transaction com items', async () => {
      const mockData = {
        items: [
          {
            resourceId: 'resource-1',
            quantity: 10,
            type: 'IN',
            transactionId: 'transaction-1'
          }
        ]
      };
      
      const mockCreatedTransaction = {
        id: '1',
        items: mockData.items,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      prisma.stockTransaction.create.mockResolvedValue(mockCreatedTransaction);
      StockTransaction.mockImplementation((data) => data);

      const result = await stockTransactionRepository.create(mockData);

      expect(prisma.stockTransaction.create).toHaveBeenCalledWith({
        data: {
          items: {
            create: mockData.items.map(item => ({
              resourceId: item.resourceId,
              quantity: item.quantity,
              type: item.type,
              transactionId: item.transactionId
            }))
          }
        },
        include: {
          items: true
        }
      });
      expect(StockTransaction).toHaveBeenCalledWith(mockCreatedTransaction);
      expect(result).toEqual(mockCreatedTransaction);
    });

    it('deve criar stock transaction com múltiplos items', async () => {
      const mockData = {
        items: [
          {
            resourceId: 'resource-1',
            quantity: 10,
            type: 'IN',
            transactionId: 'transaction-1'
          },
          {
            resourceId: 'resource-2',
            quantity: 5,
            type: 'OUT',
            transactionId: 'transaction-1'
          }
        ]
      };

      const mockCreatedTransaction = {
        id: '1',
        items: mockData.items
      };

      prisma.stockTransaction.create.mockResolvedValue(mockCreatedTransaction);
      StockTransaction.mockImplementation((data) => data);

      const result = await stockTransactionRepository.create(mockData);

      expect(prisma.stockTransaction.create).toHaveBeenCalledWith({
        data: {
          items: {
            create: mockData.items.map(item => ({
              resourceId: item.resourceId,
              quantity: item.quantity,
              type: item.type,
              transactionId: item.transactionId
            }))
          }
        },
        include: {
          items: true
        }
      });
      expect(result).toEqual(mockCreatedTransaction);
    });
  });

  describe('findAll', () => {
    it('deve retornar array de stock transactions não deletados ordenados por data', async () => {
      const mockTransactions = [
        { id: '1', items: [], createdAt: new Date('2023-01-02') },
        { id: '2', items: [], createdAt: new Date('2023-01-01') }
      ];

      prisma.stockTransaction.findMany.mockResolvedValue(mockTransactions);
      StockTransaction.mockImplementation((data) => data);

      const result = await stockTransactionRepository.findAll();

      expect(prisma.stockTransaction.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        include: { items: true },
        orderBy: { createdAt: 'desc' }
      });
      expect(StockTransaction).toHaveBeenCalledTimes(2);
      expect(result).toEqual(mockTransactions);
    });

    it('deve retornar array vazio quando não houver transactions', async () => {
      prisma.stockTransaction.findMany.mockResolvedValue([]);

      const result = await stockTransactionRepository.findAll();

      expect(prisma.stockTransaction.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        include: { items: true },
        orderBy: { createdAt: 'desc' }
      });
      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    it('deve retornar stock transaction quando encontrado pelo ID', async () => {
      const mockTransaction = { 
        id: '1', 
        items: [{ id: 'item-1' }] 
      };

      prisma.stockTransaction.findUnique.mockResolvedValue(mockTransaction);
      StockTransaction.mockImplementation((data) => data);

      const result = await stockTransactionRepository.findById('1');

      expect(prisma.stockTransaction.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
        include: { items: true }
      });
      expect(StockTransaction).toHaveBeenCalledWith(mockTransaction);
      expect(result).toEqual(mockTransaction);
    });

    it('deve retornar null quando transaction não for encontrado pelo ID', async () => {
      prisma.stockTransaction.findUnique.mockResolvedValue(null);

      const result = await stockTransactionRepository.findById('999');

      expect(prisma.stockTransaction.findUnique).toHaveBeenCalledWith({
        where: { id: '999' },
        include: { items: true }
      });
      expect(result).toBeNull();
    });
  });

  describe('softDelete', () => {
    it('deve realizar soft delete do stock transaction', async () => {
      const mockDeletedTransaction = { 
        id: '1', 
        deletedAt: new Date('2023-01-01') 
      };

      prisma.stockTransaction.update.mockResolvedValue(mockDeletedTransaction);

      const result = await stockTransactionRepository.softDelete('1');

      expect(prisma.stockTransaction.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: { deletedAt: expect.any(Date) }
      });
      expect(result).toEqual(mockDeletedTransaction);
    });
  });
});