import { MechanicController } from '../../../../../src/contexts/workshop/mechanic/presentation/controllers/mechanic.controller.js';
import { MechanicService } from '../../../../../src/contexts/workshop/mechanic/application/services/mechanic.service.js';

jest.mock('../../../../../src/contexts/workshop/mechanic/application/services/mechanic.service.js');
jest.mock('../../../../../src/contexts/workshop/mechanic/infra/prisma/mechanic.repository.js');
jest.mock('../../../../../src/contexts/identity/auth/infra/prisma/user.repository.js');

describe('MechanicController', () => {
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

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('deve retornar 201 e o mecânico criado com sucesso', async () => {
      const mechanicData = {
        email: 'mechanic@example.com',
        name: 'John Mechanic',
        password: 'password123'
      };

      const createdMechanic = {
        id: 1,
        userId: 1,
        user: {
          id: 1,
          email: 'mechanic@example.com',
          name: 'John Mechanic',
          role: 'MECHANIC'
        }
      };

      mockReq.body = mechanicData;

      MechanicService.prototype.create.mockResolvedValue({
        errors: null,
        mechanic: createdMechanic
      });

      await MechanicController.create(mockReq, mockRes);

      expect(MechanicService.prototype.create).toHaveBeenCalledWith(mechanicData);
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(createdMechanic);
    });

    it('deve retornar 400 com erros de validação', async () => {
      const invalidData = {
        email: 'invalid-email',
        name: 'John Mechanic',
        password: '123'
      };

      const validationErrors = ['E-mail inválido', 'Senha deve ter pelo menos 6 caracteres'];

      mockReq.body = invalidData;

      MechanicService.prototype.create.mockResolvedValue({
        errors: validationErrors,
        mechanic: null
      });

      await MechanicController.create(mockReq, mockRes);

      expect(MechanicService.prototype.create).toHaveBeenCalledWith(invalidData);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: validationErrors });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.body = { 
        email: 'mechanic@example.com', 
        name: 'John Mechanic', 
        password: 'password123' 
      };

      MechanicService.prototype.create.mockRejectedValue(new Error('Database error'));

      await MechanicController.create(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('get', () => {
    it('deve retornar 200 e o mecânico quando encontrado', async () => {
      const mechanicId = '1';
      const mechanic = {
        id: mechanicId,
        userId: 1,
        user: {
          id: 1,
          email: 'mechanic@example.com',
          name: 'John Mechanic',
          role: 'MECHANIC'
        }
      };

      mockReq.params.id = mechanicId;

      MechanicService.prototype.get.mockResolvedValue({
        errors: null,
        mechanic: mechanic
      });

      await MechanicController.get(mockReq, mockRes);

      expect(MechanicService.prototype.get).toHaveBeenCalledWith(mechanicId);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mechanic);
    });

    it('deve retornar 404 quando mecânico não for encontrado', async () => {
      const mechanicId = 'non-existent';

      mockReq.params.id = mechanicId;

      MechanicService.prototype.get.mockResolvedValue({
        errors: ['Mecânico não encontrado'],
        mechanic: null
      });

      await MechanicController.get(mockReq, mockRes);

      expect(MechanicService.prototype.get).toHaveBeenCalledWith(mechanicId);
      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Mecânico não encontrado'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      MechanicService.prototype.get.mockRejectedValue(new Error('Database error'));

      await MechanicController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('list', () => {
    it('deve retornar 200 e lista de mecânicos', async () => {
      const mechanics = [
        { 
          id: 1, 
          userId: 1, 
          user: { id: 1, email: 'mechanic1@example.com', name: 'John Mechanic' } 
        },
        { 
          id: 2, 
          userId: 2, 
          user: { id: 2, email: 'mechanic2@example.com', name: 'Jane Mechanic' } 
        }
      ];

      MechanicService.prototype.list.mockResolvedValue({
        mechanics: mechanics
      });

      await MechanicController.list(mockReq, mockRes);

      expect(MechanicService.prototype.list).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mechanics);
    });

    it('deve retornar 200 com array vazio quando não houver mecânicos', async () => {
      MechanicService.prototype.list.mockResolvedValue({
        mechanics: []
      });

      await MechanicController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith([]);
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      MechanicService.prototype.list.mockRejectedValue(new Error('Database error'));

      await MechanicController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('update', () => {
    it('deve retornar 200 e mecânico atualizado com sucesso', async () => {
      const mechanicId = '1';
      const updateData = { 
      };
      const updatedMechanic = {
        id: mechanicId,
        userId: 1,
        user: {
          id: 1,
          email: 'mechanic@example.com',
          name: 'John Mechanic Updated'
        }
      };

      mockReq.params.id = mechanicId;
      mockReq.body = updateData;

      MechanicService.prototype.update.mockResolvedValue({
        errors: null,
        mechanic: updatedMechanic
      });

      await MechanicController.update(mockReq, mockRes);

      expect(MechanicService.prototype.update).toHaveBeenCalledWith(mechanicId, updateData);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(updatedMechanic);
    });

    it('deve retornar 400 com erros de validação no update', async () => {
      const mechanicId = '1';
      const invalidUpdate = { userId: 2 };

      mockReq.params.id = mechanicId;
      mockReq.body = invalidUpdate;

      MechanicService.prototype.update.mockResolvedValue({
        errors: ['Não é possível alterar o userId do mecânico'],
        mechanic: null
      });

      await MechanicController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Não é possível alterar o userId do mecânico'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      mockReq.body = {};

      MechanicService.prototype.update.mockRejectedValue(new Error('Database error'));

      await MechanicController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('restore', () => {
    it('deve retornar 200 e mecânico restaurado com sucesso', async () => {
      const mechanicId = '1';
      const restoredMechanic = {
        id: mechanicId,
        userId: 1,
        deletedAt: null,
        user: {
          id: 1,
          status: 'ACTIVE'
        }
      };

      mockReq.params.id = mechanicId;

      MechanicService.prototype.restore.mockResolvedValue({
        errors: null,
        mechanic: restoredMechanic
      });

      await MechanicController.restore(mockReq, mockRes);

      expect(MechanicService.prototype.restore).toHaveBeenCalledWith(mechanicId);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(restoredMechanic);
    });

    it('deve retornar 400 com erros ao restaurar mecânico', async () => {
      const mechanicId = 'non-existent';

      mockReq.params.id = mechanicId;

      MechanicService.prototype.restore.mockResolvedValue({
        errors: ['Mecânico não encontrado'],
        mechanic: null
      });

      await MechanicController.restore(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Mecânico não encontrado'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      MechanicService.prototype.restore.mockRejectedValue(new Error('Database error'));

      await MechanicController.restore(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('delete', () => {
    it('deve retornar 204 quando mecânico for deletado com sucesso', async () => {
      const mechanicId = '1';

      mockReq.params.id = mechanicId;

      MechanicService.prototype.delete.mockResolvedValue({
        errors: null
      });

      await MechanicController.delete(mockReq, mockRes);

      expect(MechanicService.prototype.delete).toHaveBeenCalledWith(mechanicId);
      expect(mockRes.sendStatus).toHaveBeenCalledWith(204);
    });

    it('deve retornar 400 com erros ao deletar mecânico', async () => {
      const mechanicId = 'non-existent';

      mockReq.params.id = mechanicId;

      MechanicService.prototype.delete.mockResolvedValue({
        errors: ['Mecânico não encontrado']
      });

      await MechanicController.delete(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Mecânico não encontrado'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      MechanicService.prototype.delete.mockRejectedValue(new Error('Database error'));

      await MechanicController.delete(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('Edge Cases', () => {
    it('deve lidar com body vazio no create', async () => {
      mockReq.body = {};

      MechanicService.prototype.create.mockResolvedValue({
        errors: ['E-mail é obrigatório', 'Nome é obrigatório', 'Senha é obrigatório'],
        mechanic: null
      });

      await MechanicController.create(mockReq, mockRes);

      expect(MechanicService.prototype.create).toHaveBeenCalledWith({});
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('deve lidar com ID vazio no get', async () => {
      mockReq.params.id = '';

      MechanicService.prototype.get.mockResolvedValue({
        errors: ['Mecânico não encontrado'],
        mechanic: null
      });

      await MechanicController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('deve lidar com erro inesperado no service', async () => {
      mockReq.params.id = '1';

      MechanicService.prototype.get.mockRejectedValue('String error');

      await MechanicController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });
});