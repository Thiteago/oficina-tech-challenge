import { UserController } from '../../../../../../src/contexts/identity/auth/presentation/controllers/user.controller.js';
import { UserService } from '../../../../../../src/contexts/identity/auth/application/user.service.js';

jest.mock("../../../../../../src/contexts/identity/auth/application/user.service.js");

describe('UserController', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockReq = {
      body: {},
      params: {},
      headers: {}
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      send: jest.fn()
    };
    UserService.mockClear();
  });

  describe('currentUser', () => {
    it('deve retornar dados do usuário atual', async () => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        status: 'ACTIVE'
      };

      UserService.prototype.getCurrentUser.mockResolvedValue({
        data: mockUser
      });

      await UserController.currentUser(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith({
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        status: 'ACTIVE'
      });
    });

    it('deve tratar erro único do serviço', async () => {
      const mockError = [{ status: 404, error: 'User not found' }];

      UserService.prototype.getCurrentUser.mockResolvedValue(mockError);

      await UserController.currentUser(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'User not found' });
    });

    it('deve tratar múltiplos erros do serviço', async () => {
      const mockErrors = [
        { status: 400, error: 'Validation error' },
        { status: 404, error: 'User not found' }
      ];

      UserService.prototype.getCurrentUser.mockResolvedValue(mockErrors);

      await UserController.currentUser(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ errors: mockErrors });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      UserService.prototype.getCurrentUser.mockRejectedValue(new Error('Database error'));

      await UserController.currentUser(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });

  describe('getUser', () => {
    it('deve retornar dados do usuário por ID', async () => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        status: 'ACTIVE',
        role: 'USER'
      };

      UserService.prototype.getUserById.mockResolvedValue({
        data: mockUser
      });

      await UserController.getUser(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith({
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        status: 'ACTIVE',
        role: 'USER'
      });
    });

    it('deve tratar erro do serviço ao buscar usuário', async () => {
      const mockError = [{ status: 404, error: 'User not found' }];

      UserService.prototype.getUserById.mockResolvedValue(mockError);

      await UserController.getUser(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'User not found' });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      UserService.prototype.getUserById.mockRejectedValue(new Error('Database error'));

      await UserController.getUser(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });

  describe('updateUser', () => {
    it('deve atualizar e retornar dados do usuário', async () => {
      mockReq.params.id = '1';
      mockReq.body = { name: 'Updated Name' };

      const mockUser = {
        id: '1',
        email: 'test@example.com',
        name: 'Updated Name',
        status: 'ACTIVE',
        role: 'USER'
      };

      UserService.prototype.updateUser.mockResolvedValue({
        data: mockUser
      });

      await UserController.updateUser(mockReq, mockRes);

      expect(UserService.prototype.updateUser).toHaveBeenCalledWith({ name: 'Updated Name' }, '1');
      expect(mockRes.json).toHaveBeenCalledWith({
        id: '1',
        email: 'test@example.com',
        name: 'Updated Name',
        status: 'ACTIVE',
        role: 'USER'
      });
    });

    it('deve tratar erro do serviço ao atualizar usuário', async () => {
      mockReq.params.id = '1';
      mockReq.body = { name: '' };

      const mockError = [{ status: 400, error: 'Name is required' }];

      UserService.prototype.updateUser.mockResolvedValue(mockError);

      await UserController.updateUser(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Name is required' });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      mockReq.body = { name: 'Updated Name' };

      UserService.prototype.updateUser.mockRejectedValue(new Error('Database error'));

      await UserController.updateUser(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });

  describe('deactivateUser', () => {
    it('deve desativar usuário e retornar 204', async () => {
      mockReq.params.id = '1';

      UserService.prototype.deactivateUser.mockResolvedValue({ status: 204 });

      await UserController.deactivateUser(mockReq, mockRes);

      expect(UserService.prototype.deactivateUser).toHaveBeenCalledWith('1');
      expect(mockRes.status).toHaveBeenCalledWith(204);
      expect(mockRes.send).toHaveBeenCalled();
    });

    it('deve tratar erro do serviço ao desativar usuário', async () => {
      mockReq.params.id = 'invalid';

      const mockError = [{ status: 400, error: 'Invalid user ID' }];

      UserService.prototype.deactivateUser.mockResolvedValue(mockError);

      await UserController.deactivateUser(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Invalid user ID' });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      UserService.prototype.deactivateUser.mockRejectedValue(new Error('Database error'));

      await UserController.deactivateUser(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });

  describe('handleServiceErrors', () => {
    it('deve retornar true e enviar resposta para erro único', () => {
      const result = [{ status: 400, error: 'Validation error' }];

      const shouldReturn = UserController.handleServiceErrors(result, mockRes);

      expect(shouldReturn).toBe(true);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Validation error' });
    });

    it('deve retornar true e enviar resposta para múltiplos erros', () => {
      const result = [
        { status: 400, error: 'Validation error' },
        { status: 404, error: 'User not found' }
      ];

      const shouldReturn = UserController.handleServiceErrors(result, mockRes);

      expect(shouldReturn).toBe(true);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ errors: result });
    });

    it('deve retornar true e enviar resposta para erro com array interno', () => {
      const result = [{ status: 400, error: ['Field required', 'Invalid format'] }];

      const shouldReturn = UserController.handleServiceErrors(result, mockRes);

      expect(shouldReturn).toBe(true);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ errors: result });
    });

    it('deve retornar false quando result não é array', () => {
      const result = { data: { id: '1' } };

      const shouldReturn = UserController.handleServiceErrors(result, mockRes);

      expect(shouldReturn).toBe(false);
      expect(mockRes.status).not.toHaveBeenCalled();
      expect(mockRes.json).not.toHaveBeenCalled();
    });

    it('deve retornar false quando array está vazio', () => {
      const result = [];

      const shouldReturn = UserController.handleServiceErrors(result, mockRes);

      expect(shouldReturn).toBe(false);
      expect(mockRes.status).not.toHaveBeenCalled();
      expect(mockRes.json).not.toHaveBeenCalled();
    });

    it('deve retornar false quando array tem length 0', () => {
      const result = [];

      const shouldReturn = UserController.handleServiceErrors(result, mockRes);

      expect(shouldReturn).toBe(false);
    });

    it('deve retornar false quando result é null', () => {
      const result = null;

      const shouldReturn = UserController.handleServiceErrors(result, mockRes);

      expect(shouldReturn).toBe(false);
    });

    it('deve retornar false quando result é undefined', () => {
      const result = undefined;

      const shouldReturn = UserController.handleServiceErrors(result, mockRes);

      expect(shouldReturn).toBe(false);
    });
  });
});