import { StockTransactionService } from '../../../../../src/contexts/inventory/stock_transaction/application/services/stock-transaction.service.js';
import { StockTransactionValidator } from "../../../../../src/contexts/inventory/stock_transaction/application/validators/stock-transaction.validator.js";

jest.mock("../../../../../src/contexts/inventory/stock_transaction/application/validators/stock-transaction.validator.js");

const mockStockTransactionRepo = {
  create: jest.fn(),
  findAll: jest.fn(),
  findById: jest.fn(),
  softDelete: jest.fn()
};

const mockInventoryRepository = {
  findByResourceId: jest.fn(),
  update: jest.fn(),
  create: jest.fn()
};

const mockResourceRepository = {
  findById: jest.fn()
};

describe('StockTransactionService', () => {
  let stockTransactionService;

  beforeEach(() => {
    stockTransactionService = new StockTransactionService(
      mockStockTransactionRepo,
      mockInventoryRepository,
      mockResourceRepository
    );

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('deve criar transaction com items tipo IN e atualizar inventory existente', async () => {
      const mockData = {
        items: [
          {
            resourceId: 'resource-1',
            quantity: 10,
            type: 'IN'
          }
        ]
      };

      const mockTransaction = { id: '1', items: mockData.items };
      const mockInventory = { id: 'inventory-1', quantity: 5 };

      StockTransactionValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue([])
      }));
      mockStockTransactionRepo.create.mockResolvedValue(mockTransaction);
      mockInventoryRepository.findByResourceId.mockResolvedValue(mockInventory);

      const result = await stockTransactionService.create(mockData);

      expect(mockStockTransactionRepo.create).toHaveBeenCalledWith(mockData);
      expect(mockInventoryRepository.update).toHaveBeenCalledWith('inventory-1', { quantity: 15 });
      expect(result).toEqual({ stockTransaction: mockTransaction });
    });

    it('deve criar transaction com items tipo IN e criar novo inventory', async () => {
      const mockData = {
        items: [
          {
            resourceId: 'resource-1',
            quantity: 10,
            type: 'IN'
          }
        ]
      };

      const mockTransaction = { id: '1', items: mockData.items };

      StockTransactionValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue([])
      }));
      mockStockTransactionRepo.create.mockResolvedValue(mockTransaction);
      mockInventoryRepository.findByResourceId.mockResolvedValue(null);

      const result = await stockTransactionService.create(mockData);

      expect(mockInventoryRepository.create).toHaveBeenCalledWith({
        resourceId: 'resource-1',
        quantity: 10
      });
      expect(result).toEqual({ stockTransaction: mockTransaction });
    });

    it('deve criar transaction com items tipo OUT e atualizar inventory', async () => {
      const mockData = {
        items: [
          {
            resourceId: 'resource-1',
            quantity: 5,
            type: 'OUT'
          }
        ]
      };

      const mockTransaction = { id: '1', items: mockData.items };
      const mockInventory = { id: 'inventory-1', quantity: 10 };

      StockTransactionValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue([])
      }));
      mockStockTransactionRepo.create.mockResolvedValue(mockTransaction);
      mockInventoryRepository.findByResourceId.mockResolvedValue(mockInventory);

      const result = await stockTransactionService.create(mockData);

      expect(mockInventoryRepository.update).toHaveBeenCalledWith('inventory-1', { quantity: 5 });
      expect(result).toEqual({ stockTransaction: mockTransaction });
    });

    it('deve ignorar transação OUT quando inventory não existe', async () => {
      const mockData = {
        items: [
          {
            resourceId: 'resource-1',
            quantity: 5,
            type: 'OUT'
          }
        ]
      };

      const mockTransaction = { id: '1', items: mockData.items };

      StockTransactionValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue([])
      }));
      mockStockTransactionRepo.create.mockResolvedValue(mockTransaction);
      mockInventoryRepository.findByResourceId.mockResolvedValue(null);

      const result = await stockTransactionService.create(mockData);

      expect(mockInventoryRepository.update).not.toHaveBeenCalled();
      expect(mockInventoryRepository.create).not.toHaveBeenCalled();
      expect(result).toEqual({ stockTransaction: mockTransaction });
    });

    it('deve garantir quantity minima zero para transações OUT', async () => {
      const mockData = {
        items: [
          {
            resourceId: 'resource-1',
            quantity: 15,
            type: 'OUT'
          }
        ]
      };

      const mockTransaction = { id: '1', items: mockData.items };
      const mockInventory = { id: 'inventory-1', quantity: 10 };

      StockTransactionValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue([])
      }));
      mockStockTransactionRepo.create.mockResolvedValue(mockTransaction);
      mockInventoryRepository.findByResourceId.mockResolvedValue(mockInventory);

      await stockTransactionService.create(mockData);

      expect(mockInventoryRepository.update).toHaveBeenCalledWith('inventory-1', { quantity: 0 });
    });

    it('deve retornar erros de validação quando errors existe e tem length > 0', async () => {
      const mockData = { items: [] };
      const validationErrors = ['Items são obrigatórios'];

      StockTransactionValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue(validationErrors)
      }));

      const result = await stockTransactionService.create(mockData);

      expect(result).toEqual({ errors: validationErrors });
      expect(mockStockTransactionRepo.create).not.toHaveBeenCalled();
    });

    it('deve continuar criação quando errors é undefined', async () => {
      const mockData = {
        items: [
          {
            resourceId: 'resource-1',
            quantity: 10,
            type: 'IN'
          }
        ]
      };

      const mockTransaction = { id: '1', items: mockData.items };
      const mockInventory = { id: 'inventory-1', quantity: 5 };

      StockTransactionValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue(undefined)
      }));
      mockStockTransactionRepo.create.mockResolvedValue(mockTransaction);
      mockInventoryRepository.findByResourceId.mockResolvedValue(mockInventory);

      const result = await stockTransactionService.create(mockData);

      expect(result).toEqual({ stockTransaction: mockTransaction });
    });

    it('deve continuar criação quando errors é null', async () => {
      const mockData = {
        items: [
          {
            resourceId: 'resource-1',
            quantity: 10,
            type: 'IN'
          }
        ]
      };

      const mockTransaction = { id: '1', items: mockData.items };
      const mockInventory = { id: 'inventory-1', quantity: 5 };

      StockTransactionValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue(null)
      }));
      mockStockTransactionRepo.create.mockResolvedValue(mockTransaction);
      mockInventoryRepository.findByResourceId.mockResolvedValue(mockInventory);

      const result = await stockTransactionService.create(mockData);

      expect(result).toEqual({ stockTransaction: mockTransaction });
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      const mockData = { items: [{ resourceId: '1', quantity: 10, type: 'IN' }] };

      StockTransactionValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockRejectedValue(new Error('DB Error'))
      }));

      const result = await stockTransactionService.create(mockData);

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });

  describe('list', () => {
    it('deve retornar lista de transactions', async () => {
      const mockTransactions = [{ id: '1', items: [] }];
      mockStockTransactionRepo.findAll.mockResolvedValue(mockTransactions);

      const result = await stockTransactionService.list();

      expect(mockStockTransactionRepo.findAll).toHaveBeenCalled();
      expect(result).toEqual({ stockTransactions: mockTransactions });
    });

    it('deve retornar erro interno em caso de falha', async () => {
      mockStockTransactionRepo.findAll.mockRejectedValue(new Error('DB Error'));

      const result = await stockTransactionService.list();

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });

  describe('get', () => {
    it('deve retornar transaction por ID', async () => {
      const mockTransaction = { id: '1', items: [] };

      StockTransactionValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue([])
      }));
      mockStockTransactionRepo.findById.mockResolvedValue(mockTransaction);

      const result = await stockTransactionService.get('1');

      expect(result).toEqual({ stockTransaction: mockTransaction });
    });

    it('deve retornar erro quando transaction não encontrada', async () => {
      StockTransactionValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue([])
      }));
      mockStockTransactionRepo.findById.mockResolvedValue(null);

      const result = await stockTransactionService.get('999');

      expect(result).toEqual({ errors: ["Transação de estoque não encontrada"] });
    });

    it('deve retornar erros de validação quando errors existe e tem length > 0', async () => {
      const validationErrors = ['ID inválido'];

      StockTransactionValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue(validationErrors)
      }));

      const result = await stockTransactionService.get('invalid');

      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve continuar busca quando errors é undefined', async () => {
      const mockTransaction = { id: '1', items: [] };

      StockTransactionValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue(undefined)
      }));
      mockStockTransactionRepo.findById.mockResolvedValue(mockTransaction);

      const result = await stockTransactionService.get('1');

      expect(result).toEqual({ stockTransaction: mockTransaction });
    });

    it('deve continuar busca quando errors é null', async () => {
      const mockTransaction = { id: '1', items: [] };

      StockTransactionValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue(null)
      }));
      mockStockTransactionRepo.findById.mockResolvedValue(mockTransaction);

      const result = await stockTransactionService.get('1');

      expect(result).toEqual({ stockTransaction: mockTransaction });
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      StockTransactionValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockRejectedValue(new Error('Validation Error'))
      }));

      const result = await stockTransactionService.get('1');

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });

  describe('delete', () => {
    it('deve deletar transaction tipo IN e reverter inventory', async () => {
      const mockTransaction = {
        id: '1',
        items: [
          {
            resourceId: 'resource-1',
            quantity: 10,
            type: 'IN'
          }
        ]
      };

      const mockInventory = { id: 'inventory-1', quantity: 15 };

      StockTransactionValidator.mockImplementation(() => ({
        validateDelete: jest.fn().mockResolvedValue([])
      }));
      mockStockTransactionRepo.findById.mockResolvedValue(mockTransaction);
      mockInventoryRepository.findByResourceId.mockResolvedValue(mockInventory);

      await stockTransactionService.delete('1');

      expect(mockStockTransactionRepo.softDelete).toHaveBeenCalledWith('1');
      expect(mockInventoryRepository.update).toHaveBeenCalledWith('inventory-1', { quantity: 5 });
    });

    it('deve deletar transaction tipo OUT e reverter inventory existente', async () => {
      const mockTransaction = {
        id: '1',
        items: [
          {
            resourceId: 'resource-1',
            quantity: 5,
            type: 'OUT'
          }
        ]
      };

      const mockInventory = { id: 'inventory-1', quantity: 10 };

      StockTransactionValidator.mockImplementation(() => ({
        validateDelete: jest.fn().mockResolvedValue([])
      }));
      mockStockTransactionRepo.findById.mockResolvedValue(mockTransaction);
      mockInventoryRepository.findByResourceId.mockResolvedValue(mockInventory);

      await stockTransactionService.delete('1');

      expect(mockInventoryRepository.update).toHaveBeenCalledWith('inventory-1', { quantity: 15 });
    });

    it('deve criar inventory ao deletar transaction tipo OUT quando não existir', async () => {
      const mockTransaction = {
        id: '1',
        items: [
          {
            resourceId: 'resource-1',
            quantity: 5,
            type: 'OUT'
          }
        ]
      };

      StockTransactionValidator.mockImplementation(() => ({
        validateDelete: jest.fn().mockResolvedValue([])
      }));
      mockStockTransactionRepo.findById.mockResolvedValue(mockTransaction);
      mockInventoryRepository.findByResourceId.mockResolvedValue(null);

      await stockTransactionService.delete('1');

      expect(mockInventoryRepository.create).toHaveBeenCalledWith({
        resourceId: 'resource-1',
        quantity: 5
      });
    });

    it('deve garantir quantity minima zero ao reverter transaction tipo IN', async () => {
      const mockTransaction = {
        id: '1',
        items: [
          {
            resourceId: 'resource-1',
            quantity: 20,
            type: 'IN'
          }
        ]
      };

      const mockInventory = { id: 'inventory-1', quantity: 5 };

      StockTransactionValidator.mockImplementation(() => ({
        validateDelete: jest.fn().mockResolvedValue([])
      }));
      mockStockTransactionRepo.findById.mockResolvedValue(mockTransaction);
      mockInventoryRepository.findByResourceId.mockResolvedValue(mockInventory);

      await stockTransactionService.delete('1');

      expect(mockInventoryRepository.update).toHaveBeenCalledWith('inventory-1', { quantity: 0 });
    });

    it('deve ignorar transaction quando não encontrada após softDelete', async () => {
      StockTransactionValidator.mockImplementation(() => ({
        validateDelete: jest.fn().mockResolvedValue([])
      }));
      mockStockTransactionRepo.findById.mockResolvedValue(null);

      await stockTransactionService.delete('1');

      expect(mockInventoryRepository.findByResourceId).not.toHaveBeenCalled();
    });

    it('deve retornar erros de validação quando errors existe e tem length > 0', async () => {
      const validationErrors = ['ID inválido'];

      StockTransactionValidator.mockImplementation(() => ({
        validateDelete: jest.fn().mockResolvedValue(validationErrors)
      }));

      const result = await stockTransactionService.delete('invalid');

      expect(result).toEqual({ errors: validationErrors });
      expect(mockStockTransactionRepo.softDelete).not.toHaveBeenCalled();
    });

    it('deve continuar deleção quando errors é undefined', async () => {
      const mockTransaction = {
        id: '1',
        items: [
          {
            resourceId: 'resource-1',
            quantity: 10,
            type: 'IN'
          }
        ]
      };

      const mockInventory = { id: 'inventory-1', quantity: 15 };

      StockTransactionValidator.mockImplementation(() => ({
        validateDelete: jest.fn().mockResolvedValue(undefined)
      }));
      mockStockTransactionRepo.findById.mockResolvedValue(mockTransaction);
      mockInventoryRepository.findByResourceId.mockResolvedValue(mockInventory);

      await stockTransactionService.delete('1');

      expect(mockStockTransactionRepo.softDelete).toHaveBeenCalledWith('1');
    });

    it('deve continuar deleção quando errors é null', async () => {
      const mockTransaction = {
        id: '1',
        items: [
          {
            resourceId: 'resource-1',
            quantity: 10,
            type: 'IN'
          }
        ]
      };

      const mockInventory = { id: 'inventory-1', quantity: 15 };

      StockTransactionValidator.mockImplementation(() => ({
        validateDelete: jest.fn().mockResolvedValue(null)
      }));
      mockStockTransactionRepo.findById.mockResolvedValue(mockTransaction);
      mockInventoryRepository.findByResourceId.mockResolvedValue(mockInventory);

      await stockTransactionService.delete('1');

      expect(mockStockTransactionRepo.softDelete).toHaveBeenCalledWith('1');
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      StockTransactionValidator.mockImplementation(() => ({
        validateDelete: jest.fn().mockRejectedValue(new Error('DB Error'))
      }));

      const result = await stockTransactionService.delete('1');

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });
});