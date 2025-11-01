import { UserRepository } from '../../../../../../src/contexts/identity/auth/infra/prisma/user.repository.js';
import prisma from "../../../../../../src/shared/infra/database/prisma.js";
import bcrypt from "bcryptjs";
import { verifyToken } from "../../../../../../src/shared/auth/jwt.service.js";
import { User } from '../../../../../../src/contexts/identity/auth/domain/entities/user.entity';

jest.mock("bcryptjs");
jest.mock("../../../../../../src/shared/auth/jwt.service.js");
jest.mock("../../../../../../src/contexts/identity/auth/domain/entities/user.entity");
jest.mock("../../../../../../src/shared/infra/database/prisma.js", () => ({
  _esModule: true,
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn()
  },
  refreshToken: {
    findUnique: jest.fn()
  }
}));

describe('UserRepository', () => {
  let userRepository;
  let prismaMock;

  beforeEach(() => {
    jest.clearAllMocks();

    prismaMock = prisma;
    userRepository = new UserRepository();
  });

  describe('findByEmail', () => {
    it('deve retornar User quando email encontrado', async () => {
      const mockUser = { id: '1', email: 'test@example.com' };
      prismaMock.user.findUnique.mockResolvedValue(mockUser);
      User.mockImplementation((data) => data);

      const result = await userRepository.findByEmail('test@example.com');

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({ where: { email: 'test@example.com' } });
      expect(User).toHaveBeenCalledWith(mockUser);
      expect(result).toEqual(mockUser);
    });

    it('deve retornar null quando email não encontrado', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      const result = await userRepository.findByEmail('test@example.com');

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({ where: { email: 'test@example.com' } });
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('deve criar usuário com senha hasheada', async () => {
      const userData = { email: 'test@example.com', password: 'plainpassword' };
      const hashedPassword = 'hashedpassword';
      const mockUser = { id: '1', ...userData, password: hashedPassword };

      bcrypt.hash.mockResolvedValue(hashedPassword);
      prismaMock.user.create.mockResolvedValue(mockUser);
      User.mockImplementation((data) => data);

      const result = await userRepository.create(userData);

      expect(bcrypt.hash).toHaveBeenCalledWith('plainpassword', 10);
      expect(prismaMock.user.create).toHaveBeenCalledWith({
        data: { ...userData, password: hashedPassword }
      });
      expect(User).toHaveBeenCalledWith(mockUser);
      expect(result).toEqual(mockUser);
    });
  });

  describe('update', () => {
    it('deve atualizar usuário com nova senha hasheada', async () => {
      const userId = '1';
      const updateData = { password: 'newpassword' };
      const hashedPassword = 'hashednewpassword';
      const mockExistingUser = { id: userId, password: 'oldhashedpassword' };
      const mockUpdatedUser = { id: userId, ...updateData, password: hashedPassword };

      jest.spyOn(userRepository, 'findById').mockResolvedValue(mockExistingUser);
      bcrypt.hash.mockResolvedValue(hashedPassword);
      prismaMock.user.update.mockResolvedValue(mockUpdatedUser);
      User.mockImplementation((data) => data);

      const result = await userRepository.update(userId, updateData);

      expect(userRepository.findById).toHaveBeenCalledWith(userId);
      expect(bcrypt.hash).toHaveBeenCalledWith('newpassword', 10);
      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: { ...updateData, password: hashedPassword }
      });
      expect(result).toEqual(mockUpdatedUser);
    });

    it('deve atualizar usuário sem alterar senha quando password não é fornecido', async () => {
      const userId = '1';
      const updateData = { name: 'New Name' };
      const mockExistingUser = { id: userId, name: 'Old Name' };
      const mockUpdatedUser = { ...mockExistingUser, ...updateData };

      jest.spyOn(userRepository, 'findById').mockResolvedValue(mockExistingUser);
      prismaMock.user.update.mockResolvedValue(mockUpdatedUser);
      User.mockImplementation((data) => data);

      const result = await userRepository.update(userId, updateData);

      expect(userRepository.findById).toHaveBeenCalledWith(userId);
      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: updateData
      });
      expect(result).toEqual(mockUpdatedUser);
    });

    it('deve retornar usuário existente se data for null', async () => {
      const userId = '1';
      const mockExistingUser = { id: userId, name: 'Old Name' };

      jest.spyOn(userRepository, 'findById').mockResolvedValue(mockExistingUser);

      const result = await userRepository.update(userId, null);

      expect(userRepository.findById).toHaveBeenCalledWith(userId);
      expect(prismaMock.user.update).not.toHaveBeenCalled();
      expect(result).toEqual(mockExistingUser);
    });

    it('deve retornar usuário existente se data for undefined', async () => {
      const userId = '1';
      const mockExistingUser = { id: userId, name: 'Old Name' };

      jest.spyOn(userRepository, 'findById').mockResolvedValue(mockExistingUser);

      const result = await userRepository.update(userId, undefined);

      expect(userRepository.findById).toHaveBeenCalledWith(userId);
      expect(prismaMock.user.update).not.toHaveBeenCalled();
      expect(result).toEqual(mockExistingUser);
    });
  });

  describe('findById', () => {
    it('deve retornar User quando ID encontrado', async () => {
      const mockUser = { id: '1', email: 'test@example.com' };
      prismaMock.user.findUnique.mockResolvedValue(mockUser);
      User.mockImplementation((data) => data);

      const result = await userRepository.findById('1');

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(User).toHaveBeenCalledWith(mockUser);
      expect(result).toEqual(mockUser);
    });

    it('deve retornar null quando ID não encontrado', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      const result = await userRepository.findById('1');

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(result).toBeNull();
    });
  });

  describe('findByToken', () => {
    it('deve retornar User quando token é encontrado no refreshToken', async () => {
      const token = 'refresh-token';
      const mockRefreshToken = { token, user: { id: '1', email: 'test@example.com' } };
      prismaMock.refreshToken.findUnique.mockResolvedValue(mockRefreshToken);
      User.mockImplementation((data) => data);

      const result = await userRepository.findByToken(token);

      expect(prismaMock.refreshToken.findUnique).toHaveBeenCalledWith({
        where: { token },
        include: { user: true }
      });
      expect(User).toHaveBeenCalledWith(mockRefreshToken.user);
      expect(result).toEqual(mockRefreshToken.user);
    });

    it('deve retornar User quando token é JWT válido', async () => {
      const token = 'jwt-token';
      const decoded = { id: '1' };
      const mockUser = { id: '1', email: 'test@example.com' };

      prismaMock.refreshToken.findUnique.mockResolvedValue(null);
      verifyToken.mockReturnValue(decoded);
      jest.spyOn(userRepository, 'findById').mockResolvedValue(mockUser);
      User.mockImplementation((data) => data);

      const result = await userRepository.findByToken(token);

      expect(prismaMock.refreshToken.findUnique).toHaveBeenCalledWith({
        where: { token },
        include: { user: true }
      });
      expect(verifyToken).toHaveBeenCalledWith(token);
      expect(userRepository.findById).toHaveBeenCalledWith('1');
      expect(result).toEqual(mockUser);
    });

    it('deve retornar null quando token não é encontrado e JWT é inválido', async () => {
      const token = 'invalid-token';

      prismaMock.refreshToken.findUnique.mockResolvedValue(null);
      verifyToken.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      const result = await userRepository.findByToken(token);

      expect(prismaMock.refreshToken.findUnique).toHaveBeenCalledWith({
        where: { token },
        include: { user: true }
      });
      expect(verifyToken).toHaveBeenCalledWith(token);
      expect(result).toBeNull();
    });

    it('deve retornar null quando token não é encontrado e usuário não existe no JWT', async () => {
      const token = 'jwt-token';
      const decoded = { id: '1' };

      prismaMock.refreshToken.findUnique.mockResolvedValue(null);
      verifyToken.mockReturnValue(decoded);
      jest.spyOn(userRepository, 'findById').mockResolvedValue(null);

      const result = await userRepository.findByToken(token);

      expect(prismaMock.refreshToken.findUnique).toHaveBeenCalledWith({
        where: { token },
        include: { user: true }
      });
      expect(verifyToken).toHaveBeenCalledWith(token);
      expect(userRepository.findById).toHaveBeenCalledWith('1');
      expect(result).toBeNull();
    });
  });

  describe('findByEmailAndPassword', () => {
    it('deve retornar User quando email e senha são válidos', async () => {
      const email = 'test@example.com';
      const password = 'password';
      const hashedPassword = 'hashedpassword';
      const mockUser = { id: '1', email, password: hashedPassword };

      jest.spyOn(userRepository, 'findByEmail').mockResolvedValue(mockUser);
      bcrypt.compare.mockResolvedValue(true);

      const result = await userRepository.findByEmailAndPassword(email, password);

      expect(userRepository.findByEmail).toHaveBeenCalledWith(email);
      expect(bcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
      expect(result).toEqual(mockUser);
    });

    it('deve retornar null quando usuário não é encontrado', async () => {
      const email = 'test@example.com';
      const password = 'password';

      jest.spyOn(userRepository, 'findByEmail').mockResolvedValue(null);

      const result = await userRepository.findByEmailAndPassword(email, password);

      expect(userRepository.findByEmail).toHaveBeenCalledWith(email);
      expect(bcrypt.compare).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });

    it('deve retornar null quando senha não confere', async () => {
      const email = 'test@example.com';
      const password = 'password';
      const hashedPassword = 'hashedpassword';
      const mockUser = { id: '1', email, password: hashedPassword };

      jest.spyOn(userRepository, 'findByEmail').mockResolvedValue(mockUser);
      bcrypt.compare.mockResolvedValue(false);

      const result = await userRepository.findByEmailAndPassword(email, password);

      expect(userRepository.findByEmail).toHaveBeenCalledWith(email);
      expect(bcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
      expect(result).toBeNull();
    });
  });

  describe('restore', () => {
    it('deve restaurar usuário para ACTIVE', async () => {
      const userId = '1';
      const mockUser = { id: userId, status: 'ACTIVE' };

      prismaMock.user.update.mockResolvedValue(mockUser);

      const result = await userRepository.restore(userId);

      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: { status: 'ACTIVE' }
      });
      expect(result).toEqual(mockUser);
    });
  });

  describe('softDelete', () => {
    it('deve desativar usuário para INACTIVE', async () => {
      const userId = '1';
      const mockUser = { id: userId, status: 'INACTIVE' };

      prismaMock.user.update.mockResolvedValue(mockUser);

      const result = await userRepository.softDelete(userId);

      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: { status: 'INACTIVE' }
      });
      expect(result).toEqual(mockUser);
    });
  });
});