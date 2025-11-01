import { InventoryService } from '../../../../../src/contexts/inventory/inventory/application/services/inventory.service.js';
import { InventoryValidator } from '../../../../../src/contexts/inventory/inventory/application/validators/inventory.validator.js';

jest.mock('../../../../../src/contexts/inventory/inventory/application/validators/inventory.validator.js');

describe('InventoryService', () => {
  let inventoryService;
  let mockInventoryRepository;

  beforeEach(() => {
    mockInventoryRepository = {
      findAll: jest.fn(),
      findById: jest.fn()
    };
    inventoryService = new InventoryService(mockInventoryRepository);
    jest.clearAllMocks();
  });

  describe('list', () => {
    it('deve retornar lista de inventários com sucesso', async () => {
      const mockInventories = [
        { id: 1, quantity: 10, resource: { name: 'Resource 1' } },
        { id: 2, quantity: 5, resource: { name: 'Resource 2' } }
      ];
      mockInventoryRepository.findAll.mockResolvedValue(mockInventories);

      const result = await inventoryService.list();

      expect(mockInventoryRepository.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ inventories: mockInventories });
      expect(result.errors).toBeUndefined();
    });

    it('deve retornar erro quando repository.findAll falhar', async () => {
      const mockError = new Error('Database connection failed');
      mockInventoryRepository.findAll.mockRejectedValue(mockError);

      const result = await inventoryService.list();

      expect(mockInventoryRepository.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ 
        errors: [{ error: "Internal server error" }] 
      });
    });

    it('deve retornar array vazio quando não houver inventários', async () => {
      mockInventoryRepository.findAll.mockResolvedValue([]);

      const result = await inventoryService.list();

      expect(mockInventoryRepository.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ inventories: [] });
    });
  });

  describe('get', () => {
    it('deve retornar inventário quando ID for válido e existir', async () => {
      const inventoryId = '123';
      const mockInventory = { 
        id: inventoryId, 
        quantity: 15, 
        resource: { name: 'Test Resource' } 
      };
      
      InventoryValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue([])
      }));
      
      mockInventoryRepository.findById.mockResolvedValue(mockInventory);

      const result = await inventoryService.get(inventoryId);

      expect(InventoryValidator).toHaveBeenCalledWith(mockInventoryRepository);
      expect(result).toEqual({ inventory: mockInventory });
      expect(mockInventoryRepository.findById).toHaveBeenCalledWith(inventoryId);
      expect(result.errors).toBeUndefined();
    });

    it('deve retornar erros de validação quando validateGet retornar erros', async () => {
      const inventoryId = 'invalid-id';
      const validationErrors = ['ID deve ser um UUID válido', 'ID não pode ser vazio'];
      
      InventoryValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue(validationErrors)
      }));

      const result = await inventoryService.get(inventoryId);

      expect(InventoryValidator).toHaveBeenCalledWith(mockInventoryRepository);
      expect(result).toEqual({ errors: validationErrors });
      expect(mockInventoryRepository.findById).not.toHaveBeenCalled();
    });

    it('deve retornar erro quando inventário não for encontrado', async () => {
      const inventoryId = 'non-existent-id';
      
      InventoryValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue([])
      }));
      
      mockInventoryRepository.findById.mockResolvedValue(null);

      const result = await inventoryService.get(inventoryId);

      expect(mockInventoryRepository.findById).toHaveBeenCalledWith(inventoryId);
      expect(result).toEqual({ 
        errors: ["Inventário não encontrado"] 
      });
    });

    it('deve retornar erro interno quando repository.findById falhar', async () => {
      const inventoryId = '123';
      const mockError = new Error('Database error');
      
      InventoryValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue([])
      }));
      
      mockInventoryRepository.findById.mockRejectedValue(mockError);

      const result = await inventoryService.get(inventoryId);

      expect(mockInventoryRepository.findById).toHaveBeenCalledWith(inventoryId);
      expect(result).toEqual({ 
        errors: [{ error: "Internal server error" }] 
      });
    });

    it('deve retornar erro interno quando validador lançar exceção', async () => {
      const inventoryId = '123';
      
      InventoryValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockRejectedValue(new Error('Validation error'))
      }));

      const result = await inventoryService.get(inventoryId);

      expect(result).toEqual({ 
        errors: [{ error: "Internal server error" }] 
      });
      expect(mockInventoryRepository.findById).not.toHaveBeenCalled();
    });

    it('deve passar o ID correto para o validador', async () => {
      const inventoryId = 'test-uuid-123';
      
      const mockValidateGet = jest.fn().mockResolvedValue([]);
      InventoryValidator.mockImplementation(() => ({
        validateGet: mockValidateGet
      }));
      
      mockInventoryRepository.findById.mockResolvedValue({ id: inventoryId });

      await inventoryService.get(inventoryId);

      expect(mockValidateGet).toHaveBeenCalledWith(inventoryId);
    });
  });

  describe('constructor', () => {
    it('deve inicializar com o repositório correto', () => {
      const mockRepo = { customMethod: jest.fn() };
      
      const service = new InventoryService(mockRepo);
      
      expect(service.inventoryRepository).toBe(mockRepo);
    });
  });
});