import { UserService } from '../../../../../../src/contexts/identity/auth/application/user.service.js';
import { UserValidator } from '../../../../../../src/contexts/identity/auth/application/validators/user.validator.js';

jest.mock("../../../../../../src/contexts/identity/auth/application/validators/user.validator.js");
const mockUserRepository = {
  findById: jest.fn(),
  update: jest.fn(),
  findByToken: jest.fn()
};

describe('UserService', () => {
  let userService;

  beforeEach(() => {
    userService = new UserService(mockUserRepository);
    jest.clearAllMocks();
  });

  describe('getCurrentUser', () => {
    it('deve retornar usuário quando token é válido', async () => {
      const mockRequest = {
        headers: {
          authorization: 'Bearer valid-token'
        }
      };
      const mockUser = { id: '1', email: 'test@example.com' };

      const mockGetUserFromToken = jest.spyOn(userService, 'getUserFromToken').mockResolvedValue({
        status: 200,
        data: mockUser
      });

      const result = await userService.getCurrentUser(mockRequest);

      expect(mockGetUserFromToken).toHaveBeenCalledWith(mockRequest);
      expect(result).toEqual({ status: 200, data: mockUser });
    });

    it('deve retornar erro quando getUserFromToken retorna erro', async () => {
      const mockRequest = {
        headers: {
          authorization: 'Bearer invalid-token'
        }
      };

      const mockGetUserFromToken = jest.spyOn(userService, 'getUserFromToken').mockResolvedValue({
        status: 404,
        error: 'User not found'
      });

      const result = await userService.getCurrentUser(mockRequest);

      expect(mockGetUserFromToken).toHaveBeenCalledWith(mockRequest);
      expect(result).toEqual([{ status: 404, error: 'User not found' }]);
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      const mockRequest = {
        headers: {
          authorization: 'Bearer valid-token'
        }
      };

      const mockGetUserFromToken = jest.spyOn(userService, 'getUserFromToken').mockRejectedValue(new Error('DB Error'));

      const result = await userService.getCurrentUser(mockRequest);

      expect(mockGetUserFromToken).toHaveBeenCalledWith(mockRequest);
      expect(result).toEqual([{ status: 500, error: 'Internal server error' }]);
    });
  });

  describe('getUserById', () => {
    it('deve retornar usuário quando ID é válido', async () => {
      const mockRequest = {
        params: { id: '1' }
      };
      const mockUser = { id: '1', email: 'test@example.com' };

      UserValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue([])
      }));
      mockUserRepository.findById.mockResolvedValue(mockUser);

      const result = await userService.getUserById(mockRequest);

      expect(UserValidator).toHaveBeenCalledWith(mockUserRepository, { id: '1' });
      expect(mockUserRepository.findById).toHaveBeenCalledWith('1');
      expect(result).toEqual({ status: 200, data: mockUser });
    });

    it('deve retornar erro de validação quando ID é inválido', async () => {
      const mockRequest = {
        params: { id: 'invalid' }
      };
      const validationErrors = ['ID inválido'];

      UserValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue(validationErrors)
      }));

      const result = await userService.getUserById(mockRequest);

      expect(result).toEqual([{ status: 400, error: validationErrors }]);
      expect(mockUserRepository.findById).not.toHaveBeenCalled();
    });

    it('deve retornar erro quando usuário não é encontrado', async () => {
      const mockRequest = {
        params: { id: '1' }
      };

      UserValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue([])
      }));
      mockUserRepository.findById.mockResolvedValue(null);

      const result = await userService.getUserById(mockRequest);

      expect(result).toEqual([{ status: 404, error: 'User not found' }]);
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      const mockRequest = {
        params: { id: '1' }
      };

      UserValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockRejectedValue(new Error('DB Error'))
      }));

      const result = await userService.getUserById(mockRequest);

      expect(result).toEqual([{ status: 500, error: 'Internal server error' }]);
    });
  });

  describe('updateUser', () => {
    it('deve atualizar usuário com dados válidos', async () => {
      const mockDataForm = { name: 'Updated Name' };
      const userId = '1';
      const mockUpdatedUser = { id: '1', name: 'Updated Name' };

      UserValidator.mockImplementation(() => ({
        validateUpdate: jest.fn().mockResolvedValue([])
      }));
      mockUserRepository.update.mockResolvedValue(mockUpdatedUser);

      const result = await userService.updateUser(mockDataForm, userId);

      expect(UserValidator).toHaveBeenCalledWith(mockUserRepository, mockDataForm);
      expect(mockUserRepository.update).toHaveBeenCalledWith('1', mockDataForm);
      expect(result).toEqual({ status: 200, data: mockUpdatedUser });
    });

    it('deve retornar erro de validação ao atualizar', async () => {
      const mockDataForm = { name: '' };
      const userId = '1';
      const validationErrors = ['Nome é obrigatório'];

      UserValidator.mockImplementation(() => ({
        validateUpdate: jest.fn().mockResolvedValue(validationErrors)
      }));

      const result = await userService.updateUser(mockDataForm, userId);

      expect(result).toEqual([{ status: 400, error: validationErrors }]);
      expect(mockUserRepository.update).not.toHaveBeenCalled();
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      const mockDataForm = { name: 'Updated Name' };
      const userId = '1';

      UserValidator.mockImplementation(() => ({
        validateUpdate: jest.fn().mockRejectedValue(new Error('DB Error'))
      }));

      const result = await userService.updateUser(mockDataForm, userId);

      expect(result).toEqual([{ status: 500, error: 'Internal server error' }]);
    });
  });

  describe('deactivateUser', () => {
    it('deve desativar usuário com ID válido', async () => {
      const userId = '1';

      UserValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue([])
      }));
      mockUserRepository.update.mockResolvedValue();

      const result = await userService.deactivateUser(userId);

      expect(UserValidator).toHaveBeenCalledWith(mockUserRepository, { id: '1' });
      expect(mockUserRepository.update).toHaveBeenCalledWith('1', { status: 'INACTIVE' });
      expect(result).toEqual({ status: 204 });
    });

    it('deve retornar erro de validação ao desativar', async () => {
      const userId = 'invalid';
      const validationErrors = ['ID inválido'];

      UserValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue(validationErrors)
      }));

      const result = await userService.deactivateUser(userId);

      expect(result).toEqual([{ status: 400, error: validationErrors }]);
      expect(mockUserRepository.update).not.toHaveBeenCalled();
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      const userId = '1';

      UserValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockRejectedValue(new Error('DB Error'))
      }));

      const result = await userService.deactivateUser(userId);

      expect(result).toEqual([{ status: 500, error: 'Internal server error' }]);
    });
  });

  describe('getUserFromToken', () => {
    it('deve retornar usuário quando token é válido', async () => {
      const mockRequest = {
        headers: {
          authorization: 'Bearer valid-token'
        }
      };
      const mockUser = { id: '1', email: 'test@example.com' };

      mockUserRepository.findByToken.mockResolvedValue(mockUser);

      const result = await userService.getUserFromToken(mockRequest);

      expect(mockUserRepository.findByToken).toHaveBeenCalledWith('valid-token');
      expect(result).toEqual({ status: 200, data: mockUser });
    });

    it('deve retornar erro quando token não está no header', async () => {
      const mockRequest = {
        headers: {}
      };

      const result = await userService.getUserFromToken(mockRequest);

      expect(result).toEqual({ status: 500, error: 'Internal server error' });
    });

    it('deve retornar erro quando usuário não é encontrado pelo token', async () => {
      const mockRequest = {
        headers: {
          authorization: 'Bearer invalid-token'
        }
      };

      mockUserRepository.findByToken.mockResolvedValue(null);

      const result = await userService.getUserFromToken(mockRequest);

      expect(mockUserRepository.findByToken).toHaveBeenCalledWith('invalid-token');
      expect(result).toEqual({ status: 404, error: 'User not found' });
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      const mockRequest = {
        headers: {
          authorization: 'Bearer valid-token'
        }
      };

      mockUserRepository.findByToken.mockRejectedValue(new Error('DB Error'));

      const result = await userService.getUserFromToken(mockRequest);

      expect(result).toEqual({ status: 500, error: 'Internal server error' });
    });
  });
});