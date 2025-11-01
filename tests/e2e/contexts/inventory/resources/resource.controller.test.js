import { ResourceController } from '../../../../../src/contexts/inventory/resources/presentation/controllers/resource.controller.js';
import { ResourceService } from '../../../../../src/contexts/inventory/resources/application/services/resource.service.js';

jest.mock('../../../../../src/contexts/inventory/resources/application/services/resource.service.js');

describe('ResourceController', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockReq = {
      body: {},
      params: {}
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      sendStatus: jest.fn()
    };
    ResourceService.mockClear();
  });

  describe('create', () => {
    it('deve retornar 201 com recurso criado', async () => {
      const mockResource = { id: '1', name: 'Test Resource' };
      ResourceService.prototype.create.mockResolvedValue({ resource: mockResource });

      await ResourceController.create(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(mockResource);
    });

    it('deve retornar 400 com erros de validação', async () => {
      const validationErrors = ['Nome é obrigatório'];
      ResourceService.prototype.create.mockResolvedValue({ errors: validationErrors });

      await ResourceController.create(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: validationErrors });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      ResourceService.prototype.create.mockRejectedValue(new Error('Database error'));

      await ResourceController.create(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });

  describe('list', () => {
    it('deve retornar 200 com lista de recursos', async () => {
      const mockResources = [{ id: '1', name: 'Resource 1' }];
      ResourceService.prototype.list.mockResolvedValue({ resources: mockResources });

      await ResourceController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockResources);
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      ResourceService.prototype.list.mockRejectedValue(new Error('Database error'));

      await ResourceController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });

  describe('get', () => {
    it('deve retornar 200 com recurso', async () => {
      const mockResource = { id: '1', name: 'Test Resource' };
      mockReq.params.id = '1';
      ResourceService.prototype.get.mockResolvedValue({ resource: mockResource });

      await ResourceController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockResource);
    });

    it('deve retornar 404 quando recurso não for encontrado', async () => {
      mockReq.params.id = '999';
      ResourceService.prototype.get.mockResolvedValue({ errors: ['Recurso não encontrado'] });

      await ResourceController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Recurso não encontrado'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      ResourceService.prototype.get.mockRejectedValue(new Error('Database error'));

      await ResourceController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });

  describe('update', () => {
    it('deve retornar 200 com recurso atualizado', async () => {
      const mockResource = { id: '1', name: 'Updated Resource' };
      mockReq.params.id = '1';
      ResourceService.prototype.update.mockResolvedValue({ resource: mockResource });

      await ResourceController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockResource);
    });

    it('deve retornar 400 com erros de validação', async () => {
      mockReq.params.id = '1';
      const validationErrors = ['Nome é obrigatório'];
      ResourceService.prototype.update.mockResolvedValue({ errors: validationErrors });

      await ResourceController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: validationErrors });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      ResourceService.prototype.update.mockRejectedValue(new Error('Database error'));

      await ResourceController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });

  describe('delete', () => {
    it('deve retornar 204 quando deletado com sucesso', async () => {
      mockReq.params.id = '1';
      ResourceService.prototype.delete.mockResolvedValue({});

      await ResourceController.delete(mockReq, mockRes);

      expect(mockRes.sendStatus).toHaveBeenCalledWith(204);
    });

    it('deve retornar 400 com erros de validação', async () => {
      mockReq.params.id = '1';
      const validationErrors = ['ID inválido'];
      ResourceService.prototype.delete.mockResolvedValue({ errors: validationErrors });

      await ResourceController.delete(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: validationErrors });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      ResourceService.prototype.delete.mockRejectedValue(new Error('Database error'));

      await ResourceController.delete(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });

  describe('restore', () => {
    it('deve retornar 200 com recurso restaurado', async () => {
      const mockResource = { id: '1', name: 'Restored Resource' };
      mockReq.params.id = '1';
      ResourceService.prototype.restore.mockResolvedValue({ resource: mockResource });

      await ResourceController.restore(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockResource);
    });

    it('deve retornar 400 com erros de validação', async () => {
      mockReq.params.id = '1';
      const validationErrors = ['Recurso não encontrado'];
      ResourceService.prototype.restore.mockResolvedValue({ errors: validationErrors });

      await ResourceController.restore(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: validationErrors });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      ResourceService.prototype.restore.mockRejectedValue(new Error('Database error'));

      await ResourceController.restore(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });
});