import { InventoryService } from '../../../../../src/contexts/inventory/inventory/application/services/inventory.service.js';
import { InventoryValidator } from '../../../../../src/contexts/inventory/inventory/application/validators/inventory.validator.js';
import { InventoryRepository } from '../../../../../src/contexts/inventory/inventory/infra/prisma/inventory.repository.js';

jest.mock('../../../../../src/contexts/inventory/inventory/application/validators/inventory.validator.js')

jest.mock('../../../../../src/contexts/inventory/inventory/infra/prisma/inventory.repository.js')

const mockInventoryRepo = {
  findAll: jest.fn(),
  findById: jest.fn(),
};

const mockValidator = {
  validateGet: jest.fn(),
};

describe('InventoryService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    InventoryRepository.mockImplementation(() => mockInventoryRepo);
    InventoryValidator.mockImplementation(() => mockValidator);
  });

  
  describe('Constructor', () => {
    it('deve inicializar com InventoryRepository padrão quando nenhum repositório for fornecido', () => {
      InventoryRepository.mockClear();
      
      const service = new InventoryService();
      
      expect(InventoryRepository).toHaveBeenCalledTimes(1);
      expect(service.inventoryRepository).toBe(mockInventoryRepo);
    });

    it('deve usar o repositório fornecido quando passado como parâmetro', () => {
      const customRepo = { custom: 'repository' };
      const service = new InventoryService(customRepo);
      
      expect(InventoryRepository).not.toHaveBeenCalled();
      expect(service.inventoryRepository).toBe(customRepo);
    });
  });

  describe('Métodos', () => {
    let inventoryService;

    beforeEach(() => {
      inventoryService = new InventoryService();
    });

    describe('list', () => {
      it('deve retornar lista de inventários com sucesso', async () => {
        const mockInventories = [
          { id: 1, resourceId: 1, quantity: 100, resource: { name: 'Óleo' } },
          { id: 2, resourceId: 2, quantity: 50, resource: { name: 'Filtro' } }
        ];

        mockInventoryRepo.findAll.mockResolvedValue(mockInventories);

        const result = await inventoryService.list();

        expect(mockInventoryRepo.findAll).toHaveBeenCalled();
        expect(result).toEqual({ inventories: mockInventories });
      });

      it('deve retornar array vazio quando não houver inventários', async () => {
        mockInventoryRepo.findAll.mockResolvedValue([]);

        const result = await inventoryService.list();

        expect(mockInventoryRepo.findAll).toHaveBeenCalled();
        expect(result).toEqual({ inventories: [] });
      });

      it('deve retornar erro interno quando ocorrer uma exceção', async () => {
        mockInventoryRepo.findAll.mockRejectedValue(new Error('Database error'));

        const result = await inventoryService.list();

        expect(mockInventoryRepo.findAll).toHaveBeenCalled();
        expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
      });

      it('deve retornar erro interno para qualquer tipo de exceção', async () => {
        mockInventoryRepo.findAll.mockRejectedValue('String error');

        const result = await inventoryService.list();

        expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
      });
    });

    describe('get', () => {
      it('deve retornar um inventário quando encontrado e validação passar', async () => {
        const mockInventory = {
          id: 1,
          resourceId: 1,
          quantity: 100,
          resource: { id: 1, name: 'Óleo do Motor' }
        };

        mockValidator.validateGet.mockResolvedValue([]);
        mockInventoryRepo.findById.mockResolvedValue(mockInventory);

        const result = await inventoryService.get(1);

        expect(InventoryValidator).toHaveBeenCalledWith(mockInventoryRepo);
        expect(mockValidator.validateGet).toHaveBeenCalledWith(1);
        expect(mockInventoryRepo.findById).toHaveBeenCalledWith(1);
        expect(result).toEqual({ inventory: mockInventory });
      });

      it('deve retornar erros quando a validação falhar', async () => {
        const validationErrors = ['ID inválido'];

        mockValidator.validateGet.mockResolvedValue(validationErrors);

        const result = await inventoryService.get('invalid-id');

        expect(mockValidator.validateGet).toHaveBeenCalledWith('invalid-id');
        expect(mockInventoryRepo.findById).not.toHaveBeenCalled();
        expect(result).toEqual({ errors: validationErrors });
      });

      it('deve retornar erro quando inventário não for encontrado', async () => {
        mockValidator.validateGet.mockResolvedValue([]);
        mockInventoryRepo.findById.mockResolvedValue(null);

        const result = await inventoryService.get(999);

        expect(mockValidator.validateGet).toHaveBeenCalledWith(999);
        expect(mockInventoryRepo.findById).toHaveBeenCalledWith(999);
        expect(result).toEqual({ errors: ["Inventário não encontrado"] });
      });

      it('deve retornar erro interno quando ocorrer uma exceção na validação', async () => {
        mockValidator.validateGet.mockRejectedValue(new Error('Validation error'));

        const result = await inventoryService.get(1);

        expect(mockValidator.validateGet).toHaveBeenCalledWith(1);
        expect(mockInventoryRepo.findById).not.toHaveBeenCalled();
        expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
      });

      it('deve retornar erro interno quando ocorrer uma exceção no repositório', async () => {
        mockValidator.validateGet.mockResolvedValue([]);
        mockInventoryRepo.findById.mockRejectedValue(new Error('Database error'));

        const result = await inventoryService.get(1);

        expect(mockValidator.validateGet).toHaveBeenCalledWith(1);
        expect(mockInventoryRepo.findById).toHaveBeenCalledWith(1);
        expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
      });

      it('deve retornar erro interno para qualquer tipo de exceção', async () => {
        mockValidator.validateGet.mockRejectedValue('String error');

        const result = await inventoryService.get(1);

        expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
      });
    });

    describe('Integração com Validação', () => {
      it('deve passar o repositório correto para o validador', async () => {
        const mockInventory = { id: 1, quantity: 100 };
        
        mockValidator.validateGet.mockResolvedValue([]);
        mockInventoryRepo.findById.mockResolvedValue(mockInventory);

        await inventoryService.get(1);

        expect(InventoryValidator).toHaveBeenCalledWith(mockInventoryRepo);
      });

      it('deve usar o mesmo repositório em validação e busca', async () => {
        const customRepo = {
          findById: jest.fn().mockResolvedValue({ id: 1, quantity: 100 })
        };
        
        mockValidator.validateGet.mockResolvedValue([]);

        const serviceWithCustomRepo = new InventoryService(customRepo);
        await serviceWithCustomRepo.get(1);

        expect(InventoryValidator).toHaveBeenCalledWith(customRepo);
        expect(customRepo.findById).toHaveBeenCalledWith(1);
      });
    });

    describe('Casos de Borda', () => {
      it('deve lidar com ID como string numérica', async () => {
        const mockInventory = { id: 1, quantity: 100 };
        
        mockValidator.validateGet.mockResolvedValue([]);
        mockInventoryRepo.findById.mockResolvedValue(mockInventory);

        const result = await inventoryService.get('1');

        expect(mockValidator.validateGet).toHaveBeenCalledWith('1');
        expect(mockInventoryRepo.findById).toHaveBeenCalledWith('1');
        expect(result).toEqual({ inventory: mockInventory });
      });

      it('deve lidar com ID zero (caso edge)', async () => {
        mockValidator.validateGet.mockResolvedValue(['ID não pode ser zero']);

        const result = await inventoryService.get(0);

        expect(mockValidator.validateGet).toHaveBeenCalledWith(0);
        expect(result).toEqual({ errors: ['ID não pode ser zero'] });
      });

      it('deve lidar com ID negativo', async () => {
        mockValidator.validateGet.mockResolvedValue(['ID não pode ser negativo']);

        const result = await inventoryService.get(-1);

        expect(mockValidator.validateGet).toHaveBeenCalledWith(-1);
        expect(result).toEqual({ errors: ['ID não pode ser negativo'] });
      });

      it('deve lidar com múltiplos erros de validação', async () => {
        const multipleErrors = [
          'ID deve ser um número',
          'ID deve ser positivo',
          'Inventário não existe'
        ];

        mockValidator.validateGet.mockResolvedValue(multipleErrors);

        const result = await inventoryService.get('abc');

        expect(result).toEqual({ errors: multipleErrors });
      });

      it('deve manter a estrutura de erro consistente em diferentes cenários de exceção', async () => {
        mockInventoryRepo.findAll.mockRejectedValue(new Error('Test error'));
        const listResult = await inventoryService.list();
        expect(listResult).toEqual({ errors: [{ error: "Internal server error" }] });

        mockValidator.validateGet.mockRejectedValue(new Error('Test error'));
        const getValidationResult = await inventoryService.get(1);
        expect(getValidationResult).toEqual({ errors: [{ error: "Internal server error" }] });

        mockValidator.validateGet.mockResolvedValue([]);
        mockInventoryRepo.findById.mockRejectedValue(new Error('Test error'));
        const getRepoResult = await inventoryService.get(1);
        expect(getRepoResult).toEqual({ errors: [{ error: "Internal server error" }] });
      });
    });

    describe('Fluxo Completo', () => {
      it('deve interromper o fluxo quando validação falhar', async () => {
        const validationErrors = ['ID inválido'];

        mockValidator.validateGet.mockResolvedValue(validationErrors);

        const result = await inventoryService.get('invalid');

        expect(mockValidator.validateGet).toHaveBeenCalledWith('invalid');
        expect(mockInventoryRepo.findById).not.toHaveBeenCalled();
        expect(result).toEqual({ errors: validationErrors });
      });
    });
  });
});