import { RefreshTokenRepository } from '../../../../../../src/contexts/identity/auth/infra/prisma/refresh-token.repository.js';
import { generateToken } from "../../../../../../src/shared/auth/jwt.service.js";
import prisma from "../../../../../../src/shared/infra/database/prisma.js";

jest.mock("../../../../../../src/shared/auth/jwt.service.js");
jest.mock("../../../../../../src/shared/infra/database/prisma.js", () => ({
  __esModule: true,
  default: {
    refreshToken: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      delete: jest.fn()
    }
  }
}));

describe('RefreshTokenRepository', () => {
  let refreshTokenRepository;
  let mockPrisma;

  beforeEach(() => {
    jest.clearAllMocks();
    mockPrisma = prisma;
    refreshTokenRepository = new RefreshTokenRepository();
  });

  describe('findByToken', () => {
    it('deve retornar refresh token quando encontrado', async () => {
      const token = 'test-token';
      const mockRefreshToken = {
        id: '1',
        token,
        user: { id: '1', email: 'test@example.com' }
      };

      mockPrisma.refreshToken.findUnique.mockResolvedValue(mockRefreshToken);

      const result = await refreshTokenRepository.findByToken(token);

      expect(mockPrisma.refreshToken.findUnique).toHaveBeenCalledWith({
        where: { token },
        include: { user: true }
      });
      expect(result).toEqual(mockRefreshToken);
    });

    it('deve retornar null quando token não encontrado', async () => {
      const token = 'non-existent-token';
      mockPrisma.refreshToken.findUnique.mockResolvedValue(null);

      const result = await refreshTokenRepository.findByToken(token);

      expect(mockPrisma.refreshToken.findUnique).toHaveBeenCalledWith({
        where: { token },
        include: { user: true }
      });
      expect(result).toBeNull();
    });
  });

  describe('regenerateRefreshToken', () => {
    it('deve gerar novos tokens e criar novo refresh token', async () => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        name: 'Test User'
      };
      const tokenData = { user: mockUser };
      const accessToken = 'new-access-token';
      const refreshToken = 'new-refresh-token';

      generateToken
        .mockReturnValueOnce(accessToken)
        .mockReturnValueOnce(refreshToken);

      mockPrisma.refreshToken.create.mockResolvedValue({});

      const result = await refreshTokenRepository.regenerateRefreshToken(tokenData);

      expect(generateToken).toHaveBeenCalledWith({
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        type: "access"
      });
      expect(generateToken).toHaveBeenCalledWith({
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        type: "refresh"
      }, "15d");
      expect(mockPrisma.refreshToken.create).toHaveBeenCalledWith({
        data: {
          token: refreshToken,
          userId: '1',
          expiresAt: expect.any(Date)
        }
      });
      expect(mockPrisma.refreshToken.delete).not.toHaveBeenCalled();
      expect(result).toEqual({ token: accessToken, refreshToken });
    });

    it('deve deletar token antigo quando tokenData tem id', async () => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        name: 'Test User'
      };
      const tokenData = { id: 'old-token-id', user: mockUser };
      const accessToken = 'new-access-token';
      const refreshToken = 'new-refresh-token';

      generateToken
        .mockReturnValueOnce(accessToken)
        .mockReturnValueOnce(refreshToken);

      mockPrisma.refreshToken.create.mockResolvedValue({});

      const result = await refreshTokenRepository.regenerateRefreshToken(tokenData);

      expect(mockPrisma.refreshToken.delete).toHaveBeenCalledWith({
        where: { id: 'old-token-id' }
      });
      expect(result).toEqual({ token: accessToken, refreshToken });
    });

    it('deve lançar erro quando user não está presente', async () => {
      const tokenData = { id: 'old-token-id' };

      await expect(refreshTokenRepository.regenerateRefreshToken(tokenData))
        .rejects.toThrow("User not found for the provided refresh token");

      expect(generateToken).not.toHaveBeenCalled();
      expect(mockPrisma.refreshToken.create).not.toHaveBeenCalled();
    });

    it('deve calcular expiresAt corretamente para 15 dias', async () => {
      const mockUser = { id: '1', email: 'test@example.com', name: 'Test User' };
      const tokenData = { user: mockUser };
      const now = Date.now();
      jest.spyOn(Date, 'now').mockReturnValue(now);

      generateToken.mockReturnValue('token');

      await refreshTokenRepository.regenerateRefreshToken(tokenData);

      const expectedExpiresAt = new Date(now + 15 * 24 * 60 * 60 * 1000);
      expect(mockPrisma.refreshToken.create).toHaveBeenCalledWith({
        data: {
          token: 'token',
          userId: '1',
          expiresAt: expectedExpiresAt
        }
      });
    });
  });

  describe('getLastRefreshTokenByUserId', () => {
    it('deve retornar último refresh token do usuário', async () => {
      const userId = '1';
      const mockRefreshToken = {
        id: '1',
        token: 'refresh-token',
        userId,
        user: { id: '1', email: 'test@example.com' }
      };

      mockPrisma.refreshToken.findFirst.mockResolvedValue(mockRefreshToken);

      const result = await refreshTokenRepository.getLastRefreshTokenByUserId(userId);

      expect(mockPrisma.refreshToken.findFirst).toHaveBeenCalledWith({
        where: { userId },
        include: { user: true },
        orderBy: { createdAt: 'desc' }
      });
      expect(result).toEqual(mockRefreshToken);
    });

    it('deve retornar null quando não há refresh tokens para o usuário', async () => {
      const userId = '1';
      mockPrisma.refreshToken.findFirst.mockResolvedValue(null);

      const result = await refreshTokenRepository.getLastRefreshTokenByUserId(userId);

      expect(mockPrisma.refreshToken.findFirst).toHaveBeenCalledWith({
        where: { userId },
        include: { user: true },
        orderBy: { createdAt: 'desc' }
      });
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('deve criar novo refresh token', async () => {
      const tokenData = {
        token: 'new-token',
        userId: '1',
        expiresAt: new Date()
      };
      const mockCreatedToken = { id: '1', ...tokenData };

      mockPrisma.refreshToken.create.mockResolvedValue(mockCreatedToken);

      const result = await refreshTokenRepository.create(tokenData);

      expect(mockPrisma.refreshToken.create).toHaveBeenCalledWith({
        data: tokenData
      });
      expect(result).toEqual(mockCreatedToken);
    });
  });
});