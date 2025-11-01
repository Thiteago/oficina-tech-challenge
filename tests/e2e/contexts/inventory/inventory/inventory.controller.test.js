import { InventoryController } from '../../../../../src/contexts/inventory/inventory/presentation/controllers/inventory.controller.js';
import { InventoryService } from '../../../../../src/contexts/inventory/inventory/application/services/inventory.service.js';

jest.mock('../../../../../src/contexts/inventory/inventory/application/services/inventory.service.js');

describe('InventoryController', () => {
  let mockReq;
  let mockRes;
  let mockNext;

  beforeEach(() => {
    mockReq = {
      params: {}
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    mockNext = jest.fn();
    InventoryService.mockClear();
  });

  describe('list', () => {
    it('deve retornar 200 com lista de inventários', async () => {
      const mockInventories = [
        { id: 1, quantity: 10 },
        { id: 2, quantity: 5 }
      ];

      InventoryService.prototype.list.mockResolvedValue({
        inventories: mockInventories
      });

      await InventoryController.list(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockInventories);
    });

    it('deve retornar 500 em caso de erro no serviço', async () => {
      InventoryService.prototype.list.mockRejectedValue(new Error('Database error'));

      await InventoryController.list(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('get', () => {
    it('deve retornar 200 com o inventário', async () => {
      const mockInventory = { id: 1, quantity: 10 };
      mockReq.params.id = '1';

      InventoryService.prototype.get.mockResolvedValue({
        inventory: mockInventory
      });

      await InventoryController.get(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockInventory);
    });

    it('deve retornar 404 quando inventário não for encontrado', async () => {
      mockReq.params.id = '999';

      InventoryService.prototype.get.mockResolvedValue({
        errors: ['Inventário não encontrado']
      });

      await InventoryController.get(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Inventário não encontrado'] });
    });

    it('deve retornar 500 em caso de erro no serviço', async () => {
      mockReq.params.id = '1';
      InventoryService.prototype.get.mockRejectedValue(new Error('Database error'));

      await InventoryController.get(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });
});