import { AuthController } from '../../../../../src/contexts/identity/auth/presentation/controllers/auth.controller.js';
import { AuthService } from "../../../../../src/contexts/identity/auth/application/auth.service.js";

jest.mock("../../../../../src/contexts/identity/auth/application/auth.service.js");

describe('AuthController', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockReq = {
      body: {}
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    AuthService.mockClear();
  });

  describe('login', () => {
    it('deve retornar 200 com tokens e dados do usuário no login', async () => {
      const mockAuthResult = {
        status: 200,
        data: {
          token: 'access-token',
          refreshToken: 'refresh-token',
          user: {
            id: '1',
            email: 'test@example.com',
            name: 'Test User',
            role: 'USER'
          }
        }
      };

      AuthService.prototype.authenticateUser.mockResolvedValue(mockAuthResult);

      await AuthController.login(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith({
        access_token: 'access-token',
        refresh_token: 'refresh-token',
        user: {
          id: '1',
          email: 'test@example.com',
          name: 'Test User',
          role: 'USER'
        }
      });
    });

    it('deve retornar erro quando status não for 200 no login', async () => {
      const mockAuthResult = {
        status: 401,
        error: 'Invalid credentials'
      };

      AuthService.prototype.authenticateUser.mockResolvedValue(mockAuthResult);

      await AuthController.login(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Invalid credentials' });
    });

    it('deve retornar 500 em caso de erro interno no login', async () => {
      AuthService.prototype.authenticateUser.mockRejectedValue(new Error('Database error'));

      await AuthController.login(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });

  describe('register', () => {
    it('deve retornar 201 com tokens e dados do usuário no registro', async () => {
      const mockAuthResult = {
        status: 201,
        data: {
          token: 'access-token',
          refreshToken: 'refresh-token',
          user: {
            id: '2',
            email: 'new@example.com',
            name: 'New User',
            role: 'USER'
          }
        }
      };

      AuthService.prototype.registerUser.mockResolvedValue(mockAuthResult);

      await AuthController.register(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        access_token: 'access-token',
        refresh_token: 'refresh-token',
        user: {
          id: '2',
          email: 'new@example.com',
          name: 'New User',
          role: 'USER'
        }
      });
    });

    it('deve retornar erro quando status não for 201 no registro', async () => {
      const mockAuthResult = {
        status: 400,
        error: ['Email já existe']
      };

      AuthService.prototype.registerUser.mockResolvedValue(mockAuthResult);

      await AuthController.register(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Email já existe'] });
    });

    it('deve retornar 500 em caso de erro interno no registro', async () => {
      AuthService.prototype.registerUser.mockRejectedValue(new Error('Database error'));

      await AuthController.register(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });

  describe('refresh', () => {
    it('deve retornar 201 com novos tokens no refresh', async () => {
      const mockAuthResult = {
        status: 201,
        data: {
          token: 'new-access-token',
          refreshToken: 'new-refresh-token'
        }
      };

      AuthService.prototype.refreshToken.mockResolvedValue(mockAuthResult);

      await AuthController.refresh(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        access_token: 'new-access-token',
        refresh_token: 'new-refresh-token'
      });
    });

    it('deve retornar erro quando status não for 201 no refresh', async () => {
      const mockAuthResult = {
        status: 400,
        error: 'Refresh token inválido'
      };

      AuthService.prototype.refreshToken.mockResolvedValue(mockAuthResult);

      await AuthController.refresh(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Refresh token inválido' });
    });

    it('deve retornar 500 em caso de erro interno no refresh', async () => {
      AuthService.prototype.refreshToken.mockRejectedValue(new Error('Database error'));

      await AuthController.refresh(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });
});