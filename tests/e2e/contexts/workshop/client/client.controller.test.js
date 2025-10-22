import { ClientController } from '../../../../../src/contexts/workshop/client/presentation/controllers/client.controller.js';
import { ClientService } from "../../../../../src/contexts/workshop/client/application/services/client.service.js";

jest.mock('../../../../../src/contexts/workshop/client/application/services/client.service.js');
jest.mock('../../../../../src/contexts/workshop/client/infra/prisma/client.repository.js');
jest.mock('../../../../../src/contexts/identity/auth/infra/prisma/user.repository.js');

describe('ClientController', () => {
  let mockReq;
  let mockRes;
  let mockNext;

  beforeEach(() => {
    jest.clearAllMocks();

    mockReq = {
      body: {},
      params: {},
      query: {}
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      sendStatus: jest.fn().mockReturnThis()
    };

    mockNext = jest.fn();
  });

  describe('create', () => {
    it('deve retornar 201 e o cliente criado com sucesso', async () => {
      const clientData = {
        phone: '11999999999',
        document: '12345678900',
        documentType: 'CPF',
        userId: 'user-1'
      };

      const createdClient = {
        id: '1',
        ...clientData,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockReq.body = clientData;

      ClientService.prototype.create.mockResolvedValue({
        errors: null,
        client: createdClient
      });

      await ClientController.create(mockReq, mockRes);

      expect(ClientService.prototype.create).toHaveBeenCalledWith(clientData);
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(createdClient);
    });

    it('deve retornar 400 com erros de validação', async () => {
      const invalidData = {
        phone: '',
        document: 'invalid'
      };

      const validationErrors = ['Telefone é obrigatório', 'Documento inválido'];

      mockReq.body = invalidData;

      ClientService.prototype.create.mockResolvedValue({
        errors: validationErrors,
        client: null
      });

      await ClientController.create(mockReq, mockRes);

      expect(ClientService.prototype.create).toHaveBeenCalledWith(invalidData);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: validationErrors });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.body = { phone: '11999999999', document: '12345678900' };

      ClientService.prototype.create.mockRejectedValue(new Error('Database error'));

      await ClientController.create(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('get', () => {
    it('deve retornar 200 e o cliente quando encontrado', async () => {
      const clientId = '1';
      const client = {
        id: clientId,
        phone: '11999999999',
        document: '12345678900'
      };

      mockReq.params.id = clientId;

      ClientService.prototype.get.mockResolvedValue({
        errors: null,
        client: client
      });

      await ClientController.get(mockReq, mockRes);

      expect(ClientService.prototype.get).toHaveBeenCalledWith(clientId);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(client);
    });

    it('deve retornar 404 quando cliente não for encontrado', async () => {
      const clientId = 'non-existent';

      mockReq.params.id = clientId;

      ClientService.prototype.get.mockResolvedValue({
        errors: 'Client not found',
        client: null
      });

      await ClientController.get(mockReq, mockRes);

      expect(ClientService.prototype.get).toHaveBeenCalledWith(clientId);
      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Client not found' });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      ClientService.prototype.get.mockRejectedValue(new Error('Database error'));

      await ClientController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('list', () => {
    it('deve retornar 200 e lista de clientes', async () => {
      const clients = [
        { id: '1', phone: '11999999999', document: '12345678900' },
        { id: '2', phone: '11888888888', document: '98765432100' }
      ];

      ClientService.prototype.list.mockResolvedValue({
        clients: clients
      });

      await ClientController.list(mockReq, mockRes);

      expect(ClientService.prototype.list).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(clients);
    });

    it('deve retornar 200 com array vazio quando não houver clientes', async () => {
      ClientService.prototype.list.mockResolvedValue({
        clients: []
      });

      await ClientController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith([]);
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      ClientService.prototype.list.mockRejectedValue(new Error('Database error'));

      await ClientController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('update', () => {
    it('deve retornar 200 e cliente atualizado com sucesso', async () => {
      const clientId = '1';
      const updateData = { phone: '11888888888', document: '98765432100' };
      const updatedClient = {
        id: clientId,
        phone: '11888888888',
        document: '98765432100'
      };

      mockReq.params.id = clientId;
      mockReq.body = updateData;

      ClientService.prototype.update.mockResolvedValue({
        errors: null,
        client: updatedClient
      });

      await ClientController.update(mockReq, mockRes);

      expect(ClientService.prototype.update).toHaveBeenCalledWith(clientId, updateData);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(updatedClient);
    });

    it('deve retornar 400 com erros de validação no update', async () => {
      const clientId = '1';
      const invalidUpdate = { phone: 'invalid' };

      mockReq.params.id = clientId;
      mockReq.body = invalidUpdate;

      ClientService.prototype.update.mockResolvedValue({
        errors: ['Formato de telefone inválido'],
        client: null
      });

      await ClientController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Formato de telefone inválido'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      mockReq.body = { phone: '11888888888' };

      ClientService.prototype.update.mockRejectedValue(new Error('Database error'));

      await ClientController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('restore', () => {
    it('deve retornar 200 e cliente restaurado com sucesso', async () => {
      const clientId = '1';
      const restoredClient = {
        id: clientId,
        phone: '11999999999',
        document: '12345678900',
        deletedAt: null
      };

      mockReq.params.id = clientId;

      ClientService.prototype.restore.mockResolvedValue({
        errors: null,
        client: restoredClient
      });

      await ClientController.restore(mockReq, mockRes);

      expect(ClientService.prototype.restore).toHaveBeenCalledWith(clientId);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(restoredClient);
    });

    it('deve retornar 400 com erros ao restaurar cliente', async () => {
      const clientId = 'non-existent';

      mockReq.params.id = clientId;

      ClientService.prototype.restore.mockResolvedValue({
        errors: 'Client not found',
        client: null
      });

      await ClientController.restore(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Client not found' });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      ClientService.prototype.restore.mockRejectedValue(new Error('Database error'));

      await ClientController.restore(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('delete', () => {
    it('deve retornar 204 quando cliente for deletado com sucesso', async () => {
      const clientId = '1';

      mockReq.params.id = clientId;

      ClientService.prototype.delete.mockResolvedValue({
        errors: null
      });

      await ClientController.delete(mockReq, mockRes);

      expect(ClientService.prototype.delete).toHaveBeenCalledWith(clientId);
      expect(mockRes.sendStatus).toHaveBeenCalledWith(204);
    });

    it('deve retornar 400 com erros ao deletar cliente', async () => {
      const clientId = 'non-existent';

      mockReq.params.id = clientId;

      ClientService.prototype.delete.mockResolvedValue({
        errors: 'Client not found'
      });

      await ClientController.delete(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Client not found' });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      ClientService.prototype.delete.mockRejectedValue(new Error('Database error'));

      await ClientController.delete(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('findByDocument', () => {
    it('deve retornar 200 e o cliente quando encontrado por documento', async () => {
      const document = '12345678900';
      const client = {
        id: '1',
        document: document,
        phone: '11999999999'
      };

      mockReq.body = { document };

      ClientService.prototype.findByDocument.mockResolvedValue({
        errors: null,
        client: client
      });

      await ClientController.findByDocument(mockReq, mockRes);

      expect(ClientService.prototype.findByDocument).toHaveBeenCalledWith(document);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(client);
    });

    it('deve retornar 404 quando cliente não for encontrado por documento', async () => {
      const document = '00000000000';

      mockReq.body = { document };

      ClientService.prototype.findByDocument.mockResolvedValue({
        errors: 'Client not found',
        client: null
      });

      await ClientController.findByDocument(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Client not found' });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      const document = '12345678900';

      mockReq.body = { document };

      ClientService.prototype.findByDocument.mockRejectedValue(new Error('Database error'));

      await ClientController.findByDocument(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  // Testes de edge cases
  describe('Edge Cases', () => {
    it('deve lidar com body vazio no create', async () => {
      mockReq.body = {};

      ClientService.prototype.create.mockResolvedValue({
        errors: ['All fields are required'],
        client: null
      });

      await ClientController.create(mockReq, mockRes);

      expect(ClientService.prototype.create).toHaveBeenCalledWith({});
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('deve lidar com ID vazio no get', async () => {
      mockReq.params.id = '';

      ClientService.prototype.get.mockResolvedValue({
        errors: 'Invalid client ID',
        client: null
      });

      await ClientController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('deve lidar com update com body vazio', async () => {
      mockReq.params.id = '1';
      mockReq.body = {};

      ClientService.prototype.update.mockResolvedValue({
        errors: ['No data provided for update'],
        client: null
      });

      await ClientController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('deve lidar com document não fornecido no findByDocument', async () => {
      mockReq.body = {};

      ClientService.prototype.findByDocument.mockResolvedValue({
        errors: ['Document is required'],
        client: null
      });

      await ClientController.findByDocument(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });
  });
});