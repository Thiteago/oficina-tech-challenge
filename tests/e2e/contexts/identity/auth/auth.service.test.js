import { AuthService } from '../../../../../src/contexts/identity/auth/application/auth.service.js';
import { UserValidator } from "../../../../../src/contexts/identity/auth/application/validators/user.validator.js";
import { AuthValidator } from "../../../../../src/contexts/identity/auth/application/validators/auth.validator.js";

jest.mock("../../../../../src/contexts/identity/auth/application/validators/user.validator.js");
jest.mock("../../../../../src/contexts/identity/auth/application/validators/auth.validator.js");

const mockUserRepository = {
  findByEmailAndPassword: jest.fn(),
  create: jest.fn()
};

const mockRefreshTokenRepository = {
  getLastRefreshTokenByUserId: jest.fn(),
  regenerateRefreshToken: jest.fn(),
  findByToken: jest.fn()
};

describe('AuthService', () => {
  let authService;

  beforeEach(() => {
    authService = new AuthService(mockUserRepository, mockRefreshTokenRepository);
    jest.clearAllMocks();
  });

  describe('authenticateUser', () => {
    it('deve autenticar usuário com credenciais válidas', async () => {
      const mockDataForm = { email: 'test@example.com', password: 'password' };
      const mockUser = { id: '1', email: 'test@example.com' };
      const mockTokens = { token: 'jwt-token', refreshToken: 'refresh-token' };

      AuthValidator.mockImplementation(() => ({
        validate: jest.fn().mockResolvedValue([])
      }));
      mockUserRepository.findByEmailAndPassword.mockResolvedValue(mockUser);
      mockRefreshTokenRepository.getLastRefreshTokenByUserId.mockResolvedValue(null);
      mockRefreshTokenRepository.regenerateRefreshToken.mockResolvedValue(mockTokens);

      const result = await authService.authenticateUser(mockDataForm);

      expect(AuthValidator).toHaveBeenCalledWith(mockUserRepository, mockDataForm);
      expect(mockUserRepository.findByEmailAndPassword).toHaveBeenCalledWith('test@example.com', 'password');
      expect(result).toEqual({
        status: 200,
        data: { ...mockTokens, user: mockUser }
      });
    });

    it('deve usar token existente se disponível', async () => {
      const mockDataForm = { email: 'test@example.com', password: 'password' };
      const mockUser = { id: '1', email: 'test@example.com' };
      const mockTokenData = { id: 'token-1', user: mockUser };
      const mockTokens = { token: 'jwt-token', refreshToken: 'refresh-token' };

      AuthValidator.mockImplementation(() => ({
        validate: jest.fn().mockResolvedValue([])
      }));
      mockUserRepository.findByEmailAndPassword.mockResolvedValue(mockUser);
      mockRefreshTokenRepository.getLastRefreshTokenByUserId.mockResolvedValue(mockTokenData);
      mockRefreshTokenRepository.regenerateRefreshToken.mockResolvedValue(mockTokens);

      const result = await authService.authenticateUser(mockDataForm);

      expect(mockRefreshTokenRepository.regenerateRefreshToken).toHaveBeenCalledWith(mockTokenData);
      expect(result.status).toBe(200);
    });

    it('deve retornar 400 com erros de validação', async () => {
      const mockDataForm = { email: 'invalid', password: '' };
      const validationErrors = ['Email inválido', 'Senha é obrigatória'];

      AuthValidator.mockImplementation(() => ({
        validate: jest.fn().mockResolvedValue(validationErrors)
      }));

      const result = await authService.authenticateUser(mockDataForm);

      expect(result).toEqual({
        status: 400,
        error: validationErrors
      });
      expect(mockUserRepository.findByEmailAndPassword).not.toHaveBeenCalled();
    });

    it('deve retornar 401 quando credenciais são inválidas', async () => {
      const mockDataForm = { email: 'test@example.com', password: 'wrong' };

      AuthValidator.mockImplementation(() => ({
        validate: jest.fn().mockResolvedValue([])
      }));
      mockUserRepository.findByEmailAndPassword.mockResolvedValue(null);

      const result = await authService.authenticateUser(mockDataForm);

      expect(result).toEqual({
        status: 401,
        error: "Invalid email or password"
      });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      const mockDataForm = { email: 'test@example.com', password: 'password' };

      AuthValidator.mockImplementation(() => ({
        validate: jest.fn().mockRejectedValue(new Error('DB Error'))
      }));

      const result = await authService.authenticateUser(mockDataForm);

      expect(result).toEqual({
        status: 500,
        error: "Internal server error"
      });
    });

    it('deve continuar quando errors é undefined', async () => {
      const mockDataForm = { email: 'test@example.com', password: 'password' };
      const mockUser = { id: '1', email: 'test@example.com' };
      const mockTokens = { token: 'jwt-token', refreshToken: 'refresh-token' };

      AuthValidator.mockImplementation(() => ({
        validate: jest.fn().mockResolvedValue(undefined)
      }));
      mockUserRepository.findByEmailAndPassword.mockResolvedValue(mockUser);
      mockRefreshTokenRepository.getLastRefreshTokenByUserId.mockResolvedValue(null);
      mockRefreshTokenRepository.regenerateRefreshToken.mockResolvedValue(mockTokens);

      const result = await authService.authenticateUser(mockDataForm);

      expect(result.status).toBe(200);
    });

    it('deve continuar quando errors é null', async () => {
      const mockDataForm = { email: 'test@example.com', password: 'password' };
      const mockUser = { id: '1', email: 'test@example.com' };
      const mockTokens = { token: 'jwt-token', refreshToken: 'refresh-token' };

      AuthValidator.mockImplementation(() => ({
        validate: jest.fn().mockResolvedValue(null)
      }));
      mockUserRepository.findByEmailAndPassword.mockResolvedValue(mockUser);
      mockRefreshTokenRepository.getLastRefreshTokenByUserId.mockResolvedValue(null);
      mockRefreshTokenRepository.regenerateRefreshToken.mockResolvedValue(mockTokens);

      const result = await authService.authenticateUser(mockDataForm);

      expect(result.status).toBe(200);
    });
  });

  describe('registerUser', () => {
    it('deve registrar usuário com dados válidos', async () => {
      const mockDataForm = { email: 'new@example.com', password: 'password', name: 'New User' };
      const mockUser = { id: '1', ...mockDataForm };
      const mockTokens = { token: 'jwt-token', refreshToken: 'refresh-token' };

      UserValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue([])
      }));
      mockUserRepository.create.mockResolvedValue(mockUser);
      mockRefreshTokenRepository.regenerateRefreshToken.mockResolvedValue(mockTokens);

      const result = await authService.registerUser(mockDataForm);

      expect(UserValidator).toHaveBeenCalledWith(mockUserRepository, mockDataForm);
      expect(mockUserRepository.create).toHaveBeenCalledWith(mockDataForm);
      expect(result).toEqual({
        status: 201,
        data: { ...mockTokens, user: mockUser }
      });
    });

    it('deve retornar 400 com erros de validação', async () => {
      const mockDataForm = { email: 'invalid', password: '' };
      const validationErrors = ['Email inválido', 'Senha é obrigatória'];

      UserValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue(validationErrors)
      }));

      const result = await authService.registerUser(mockDataForm);

      expect(result).toEqual({
        status: 400,
        error: validationErrors
      });
      expect(mockUserRepository.create).not.toHaveBeenCalled();
    });

    it('deve retornar erro específico quando error.message existe', async () => {
      const mockDataForm = { email: 'test@example.com', password: 'password' };
      const mockError = {
        message: {
          status: 409,
          error: 'Usuário já existe'
        }
      };

      UserValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockRejectedValue(mockError)
      }));

      const result = await authService.registerUser(mockDataForm);

      expect(result).toEqual({
        status: 409,
        error: 'Usuário já existe'
      });
    });

    it('deve continuar quando errors é undefined', async () => {
      const mockDataForm = { email: 'new@example.com', password: 'password', name: 'New User' };
      const mockUser = { id: '1', ...mockDataForm };
      const mockTokens = { token: 'jwt-token', refreshToken: 'refresh-token' };

      UserValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue(undefined)
      }));
      mockUserRepository.create.mockResolvedValue(mockUser);
      mockRefreshTokenRepository.regenerateRefreshToken.mockResolvedValue(mockTokens);

      const result = await authService.registerUser(mockDataForm);

      expect(result.status).toBe(201);
    });

    it('deve continuar quando errors é null', async () => {
      const mockDataForm = { email: 'new@example.com', password: 'password', name: 'New User' };
      const mockUser = { id: '1', ...mockDataForm };
      const mockTokens = { token: 'jwt-token', refreshToken: 'refresh-token' };

      UserValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue(null)
      }));
      mockUserRepository.create.mockResolvedValue(mockUser);
      mockRefreshTokenRepository.regenerateRefreshToken.mockResolvedValue(mockTokens);

      const result = await authService.registerUser(mockDataForm);

      expect(result.status).toBe(201);
    });
  });

  describe('refreshToken', () => {
    it('deve renovar token com refresh token válido', async () => {
      const mockDataForm = { refresh_token: 'valid-refresh-token' };
      const mockStoredToken = { id: 'token-1', user: { id: '1' } };
      const mockTokens = { token: 'new-jwt-token', refreshToken: 'new-refresh-token' };

      AuthValidator.mockImplementation(() => ({
        validateRefreshToken: jest.fn().mockResolvedValue([])
      }));
      mockRefreshTokenRepository.findByToken.mockResolvedValue(mockStoredToken);
      mockRefreshTokenRepository.regenerateRefreshToken.mockResolvedValue(mockTokens);

      const result = await authService.refreshToken(mockDataForm);

      expect(AuthValidator).toHaveBeenCalledWith(mockRefreshTokenRepository, mockDataForm);
      expect(mockRefreshTokenRepository.findByToken).toHaveBeenCalledWith('valid-refresh-token');
      expect(mockRefreshTokenRepository.regenerateRefreshToken).toHaveBeenCalledWith(mockStoredToken);
      expect(result).toEqual({
        status: 201,
        data: mockTokens
      });
    });

    it('deve retornar 400 com erros de validação do refresh token', async () => {
      const mockDataForm = { refresh_token: '' };
      const validationErrors = ['Refresh token é obrigatório'];

      AuthValidator.mockImplementation(() => ({
        validateRefreshToken: jest.fn().mockResolvedValue(validationErrors)
      }));

      const result = await authService.refreshToken(mockDataForm);

      expect(result).toEqual({
        status: 400,
        error: validationErrors
      });
      expect(mockRefreshTokenRepository.findByToken).not.toHaveBeenCalled();
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      const mockDataForm = { refresh_token: 'valid-token' };

      AuthValidator.mockImplementation(() => ({
        validateRefreshToken: jest.fn().mockRejectedValue(new Error('DB Error'))
      }));

      const result = await authService.refreshToken(mockDataForm);

      expect(result).toEqual({
        status: 500,
        error: "Internal server error"
      });
    });

    it('deve continuar quando errors é undefined', async () => {
      const mockDataForm = { refresh_token: 'valid-refresh-token' };
      const mockStoredToken = { id: 'token-1', user: { id: '1' } };
      const mockTokens = { token: 'new-jwt-token', refreshToken: 'new-refresh-token' };

      AuthValidator.mockImplementation(() => ({
        validateRefreshToken: jest.fn().mockResolvedValue(undefined)
      }));
      mockRefreshTokenRepository.findByToken.mockResolvedValue(mockStoredToken);
      mockRefreshTokenRepository.regenerateRefreshToken.mockResolvedValue(mockTokens);

      const result = await authService.refreshToken(mockDataForm);

      expect(result.status).toBe(201);
    });

    it('deve continuar quando errors é null', async () => {
      const mockDataForm = { refresh_token: 'valid-refresh-token' };
      const mockStoredToken = { id: 'token-1', user: { id: '1' } };
      const mockTokens = { token: 'new-jwt-token', refreshToken: 'new-refresh-token' };

      AuthValidator.mockImplementation(() => ({
        validateRefreshToken: jest.fn().mockResolvedValue(null)
      }));
      mockRefreshTokenRepository.findByToken.mockResolvedValue(mockStoredToken);
      mockRefreshTokenRepository.regenerateRefreshToken.mockResolvedValue(mockTokens);

      const result = await authService.refreshToken(mockDataForm);

      expect(result.status).toBe(201);
    });
  });
});