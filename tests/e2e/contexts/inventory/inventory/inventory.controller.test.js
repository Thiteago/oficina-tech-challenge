// inventory.controller.test.js
describe('InventoryController', () => {
  let mockReq;
  let mockRes;
  let InventoryController;
  let mockInventoryService;

  // Mock das dependências
  const mockInventoryRepository = {
    // métodos do repository se necessário
  };

  const mockInventoryServiceInstance = {
    list: jest.fn(),
    get: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock das classes antes de importar o controller
    jest.doMock('../../../../../src/contexts/inventory/inventory/infra/prisma/inventory.repository.js', () => ({
      InventoryRepository: jest.fn().mockImplementation(() => mockInventoryRepository)
    }));

    jest.doMock('../../../../../src/contexts/inventory/inventory/application/services/inventory.service.js', () => ({
      InventoryService: jest.fn().mockImplementation(() => mockInventoryServiceInstance)
    }));

    // Recarregar o módulo do controller para usar os mocks
    jest.isolateModules(() => {
      InventoryController = require('../../../../../src/contexts/inventory/inventory/presentation/controllers/inventory.controller.js').InventoryController;
    });

    mockReq = {
      params: {},
      body: {}
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    mockInventoryService = mockInventoryServiceInstance;
    
    // Mock do console.error para não poluir os testes
    console.error = jest.fn();
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('list', () => {
    it('deve retornar 200 e a lista de inventários', async () => {
      const mockInventories = [
        {
          id: 1,
          resourceId: 1,
          quantity: 100,
          resource: { id: 1, name: 'Óleo do Motor' }
        },
        {
          id: 2,
          resourceId: 2,
          quantity: 50,
          resource: { id: 2, name: 'Filtro de Ar' }
        }
      ];

      mockInventoryService.list.mockResolvedValue({
        inventories: mockInventories
      });

      await InventoryController.list(mockReq, mockRes);

      expect(mockInventoryService.list).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockInventories);
    });

    it('deve retornar 200 com array vazio quando não houver inventários', async () => {
      mockInventoryService.list.mockResolvedValue({
        inventories: []
      });

      await InventoryController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith([]);
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockInventoryService.list.mockRejectedValue(new Error('Database error'));

      await InventoryController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('get', () => {
    it('deve retornar 200 e o inventário quando encontrado', async () => {
      const inventoryId = '1';
      const mockInventory = {
        id: 1,
        resourceId: 1,
        quantity: 100,
        resource: { id: 1, name: 'Óleo do Motor' }
      };

      mockReq.params.id = inventoryId;

      mockInventoryService.get.mockResolvedValue({
        errors: null,
        inventory: mockInventory
      });

      await InventoryController.get(mockReq, mockRes);

      expect(mockInventoryService.get).toHaveBeenCalledWith(inventoryId);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockInventory);
    });

    it('deve retornar 404 quando inventário não for encontrado', async () => {
      const inventoryId = '999';

      mockReq.params.id = inventoryId;

      mockInventoryService.get.mockResolvedValue({
        errors: ['Inventário não encontrado'],
        inventory: null
      });

      await InventoryController.get(mockReq, mockRes);

      expect(mockInventoryService.get).toHaveBeenCalledWith(inventoryId);
      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Inventário não encontrado'] });
    });

    it('deve retornar 404 com múltiplos erros', async () => {
      const inventoryId = 'invalid';

      mockReq.params.id = inventoryId;

      const validationErrors = [
        'ID deve ser um número',
        'Inventário não existe'
      ];

      mockInventoryService.get.mockResolvedValue({
        errors: validationErrors,
        inventory: null
      });

      await InventoryController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: validationErrors });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      const inventoryId = '1';
      mockReq.params.id = inventoryId;

      mockInventoryService.get.mockRejectedValue(new Error('Database error'));

      await InventoryController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('deve lidar com ID vazio no get', async () => {
      mockReq.params.id = '';

      mockInventoryService.get.mockResolvedValue({
        errors: ['Inventário não encontrado'],
        inventory: null
      });

      await InventoryController.get(mockReq, mockRes);

      expect(mockInventoryService.get).toHaveBeenCalledWith('');
      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('deve lidar com ID como string numérica no get', async () => {
      mockReq.params.id = '123';

      const mockInventory = {
        id: 123,
        resourceId: 1,
        quantity: 100
      };

      mockInventoryService.get.mockResolvedValue({
        errors: null,
        inventory: mockInventory
      });

      await InventoryController.get(mockReq, mockRes);

      expect(mockInventoryService.get).toHaveBeenCalledWith('123');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockInventory);
    });

    it('deve lidar com erro inesperado no service', async () => {
      mockInventoryService.list.mockRejectedValue('String error');

      await InventoryController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });

    it('deve lidar com inventário com quantidade zero', async () => {
      const inventoryId = '1';
      mockReq.params.id = inventoryId;

      const mockInventory = {
        id: 1,
        resourceId: 1,
        quantity: 0,
        resource: { id: 1, name: 'Item Esgotado' }
      };

      mockInventoryService.get.mockResolvedValue({
        errors: null,
        inventory: mockInventory
      });

      await InventoryController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockInventory);
    });

    it('deve lidar com inventário com quantidade negativa', async () => {
      const inventoryId = '1';
      mockReq.params.id = inventoryId;

      const mockInventory = {
        id: 1,
        resourceId: 1,
        quantity: -5,
        resource: { id: 1, name: 'Item em Débito' }
      };

      mockInventoryService.get.mockResolvedValue({
        errors: null,
        inventory: mockInventory
      });

      await InventoryController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockInventory);
    });
  });

  describe('Consistência de Respostas', () => {
    it('deve sempre retornar status 200 para list com sucesso', async () => {
      mockInventoryService.list.mockResolvedValue({
        inventories: []
      });

      await InventoryController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
    });

    it('deve sempre retornar status 200 para get com sucesso', async () => {
      const mockInventory = { id: 1, quantity: 100 };
      
      mockInventoryService.get.mockResolvedValue({
        errors: null,
        inventory: mockInventory
      });

      await InventoryController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
    });

    it('deve sempre retornar status 404 para get com erros', async () => {
      mockInventoryService.get.mockResolvedValue({
        errors: ['Qualquer erro'],
        inventory: null
      });

      await InventoryController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('deve sempre retornar status 500 para exceções', async () => {
      mockInventoryService.list.mockRejectedValue(new Error('Erro'));

      await InventoryController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });
});