import { MechanicService } from '../../../../../src/contexts/workshop/mechanic/application/services/mechanic.service.js';
import { MechanicValidator } from '../../../../../src/contexts/workshop/mechanic/application/validators/mechanic.validator.js';
import { UserValidator } from '../../../../../src/contexts/identity/auth/application/validators/user.validator.js';

jest.mock('../../../../../src/contexts/workshop/mechanic/application/validators/mechanic.validator.js');
jest.mock('../../../../../src/contexts/identity/auth/application/validators/user.validator.js');

const mockMechanicRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findAll: jest.fn(),
  update: jest.fn(),
  softDelete: jest.fn(),
  restore: jest.fn(),
};

const mockUserRepository = {
  create: jest.fn(),
  update: jest.fn(),
  softDelete: jest.fn(),
  findByEmail: jest.fn(),
  findById: jest.fn(),
};
    

const mockMechanicValidator = {
  validateUpdate: jest.fn(),
  validateRestore: jest.fn(),
  validateDelete: jest.fn(),
};

const mockUserValidator = {
  validateCreate: jest.fn(),
};

describe('MechanicService', () => {
  let mechanicService;

  beforeEach(() => {
    jest.clearAllMocks();
    MechanicValidator.mockImplementation(() => mockMechanicValidator);
    UserValidator.mockImplementation(() => mockUserValidator);
    mechanicService = new MechanicService(mockMechanicRepository, mockUserRepository);
  });

  describe('create', () => {
    it('deve criar um mecânico com sucesso', async () => {
      const mockData = {
        email: 'mechanic@example.com',
        name: 'John Mechanic',
        password: 'password123',
      };

      const mockUser = {
        id: 1,
        email: mockData.email,
        name: mockData.name,
        password: mockData.password,
        role: 'MECHANIC',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockMechanic = {
        id: 1,
        userId: 1,
        user: mockUser,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceOrders: [],
      };

      mockUserValidator.validateCreate.mockResolvedValue([]);
      mockUserRepository.create.mockResolvedValue(mockUser);
      mockMechanicRepository.create.mockResolvedValue(mockMechanic);

      const result = await mechanicService.create(mockData);

      expect(mockUserValidator.validateCreate).toHaveBeenCalledWith(['role']);
      expect(mockUserRepository.create).toHaveBeenCalledWith({
        email: mockData.email,
        name: mockData.name,
        password: mockData.password,
        role: 'MECHANIC',
      });
      expect(mockMechanicRepository.create).toHaveBeenCalledWith({
        userId: 1,
      });
      expect(result).toEqual({ mechanic: mockMechanic });
    });

    it('deve retornar erros se a validação do usuário falhar', async () => {
      const mockData = {
        email: 'invalid-email',
        name: 'John Mechanic',
        password: 'password123',
      };

      const validationErrors = ['E-mail inválido'];
      mockUserValidator.validateCreate.mockResolvedValue(validationErrors);

      const result = await mechanicService.create(mockData);

      expect(mockUserValidator.validateCreate).toHaveBeenCalledWith(['role']);
      expect(mockUserRepository.create).not.toHaveBeenCalled();
      expect(mockMechanicRepository.create).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });
  });

  describe('get', () => {
    it('deve retornar um mecânico existente', async () => {
      const mockUser = {
        id: 1,
        email: 'mechanic@example.com',
        name: 'John Mechanic',
        role: 'MECHANIC',
        status: 'ACTIVE',
      };

      const mockMechanic = {
        id: 1,
        userId: 1,
        user: mockUser,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceOrders: [],
      };

      mockMechanicRepository.findById.mockResolvedValue(mockMechanic);

      const result = await mechanicService.get(1);

      expect(mockMechanicRepository.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual({ mechanic: mockMechanic });
    });

    it('deve retornar erro se o mecânico não for encontrado', async () => {
      mockMechanicRepository.findById.mockResolvedValue(null);

      const result = await mechanicService.get(1);

      expect(mockMechanicRepository.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual({ errors: ['Mecânico não encontrado'] });
    });
  });

  describe('list', () => {
    it('deve retornar uma lista de mecânicos', async () => {
      const mockUser1 = {
        id: 1,
        email: 'mechanic1@example.com',
        name: 'John Mechanic',
        role: 'MECHANIC',
      };

      const mockUser2 = {
        id: 2,
        email: 'mechanic2@example.com',
        name: 'Jane Mechanic',
        role: 'MECHANIC',
      };

      const mockMechanics = [
        {
          id: 1,
          userId: 1,
          user: mockUser1,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          serviceOrders: [],
        },
        {
          id: 2,
          userId: 2,
          user: mockUser2,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          serviceOrders: [],
        },
      ];

      mockMechanicRepository.findAll.mockResolvedValue(mockMechanics);

      const result = await mechanicService.list();

      expect(mockMechanicRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual({ mechanics: mockMechanics });
    });

    it('deve retornar array vazio quando não houver mecânicos', async () => {
      mockMechanicRepository.findAll.mockResolvedValue([]);

      const result = await mechanicService.list();

      expect(mockMechanicRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual({ mechanics: [] });
    });
  });

  describe('update', () => {
    it('deve atualizar um mecânico com sucesso', async () => {
      const mockData = {
      };

      const mockUser = {
        id: 1,
        email: 'mechanic@example.com',
        name: 'John Mechanic',
        role: 'MECHANIC',
      };

      const mockUpdatedMechanic = {
        id: 1,
        userId: 1,
        user: mockUser,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceOrders: [],
      };

      mockMechanicValidator.validateUpdate.mockResolvedValue([]);
      mockMechanicRepository.update.mockResolvedValue(mockUpdatedMechanic);

      const result = await mechanicService.update(1, mockData);

      expect(MechanicValidator).toHaveBeenCalledWith(mockData, mockMechanicRepository);
      expect(mockMechanicValidator.validateUpdate).toHaveBeenCalledWith(1);
      expect(mockMechanicRepository.update).toHaveBeenCalledWith(1, mockData);
      expect(result).toEqual({ mechanic: mockUpdatedMechanic });
    });

    it('deve retornar erros se a validação falhar', async () => {
      const mockData = {};

      const validationErrors = ['Mecânico não encontrado'];
      mockMechanicValidator.validateUpdate.mockResolvedValue(validationErrors);

      const result = await mechanicService.update(1, mockData);

      expect(mockMechanicValidator.validateUpdate).toHaveBeenCalledWith(1);
      expect(mockMechanicRepository.update).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve impedir atualização de campos protegidos', async () => {
      const mockData = {
        userId: 2,
        createdAt: new Date(),
      };

      const validationErrors = ['Não é possível alterar o userId do mecânico'];
      mockMechanicValidator.validateUpdate.mockResolvedValue(validationErrors);

      const result = await mechanicService.update(1, mockData);

      expect(mockMechanicValidator.validateUpdate).toHaveBeenCalledWith(1);
      expect(result).toEqual({ errors: validationErrors });
    });
  });

  describe('restore', () => {
    it('deve restaurar um mecânico com sucesso', async () => {
      const mockUser = {
        id: 1,
        email: 'mechanic@example.com',
        name: 'John Mechanic',
        role: 'MECHANIC',
        status: 'INACTIVE',
      };

      const mockMechanic = {
        id: 1,
        userId: 1,
        user: mockUser,
        deletedAt: new Date(),
      };

      const mockRestoredMechanic = {
        id: 1,
        userId: 1,
        user: mockUser,
        deletedAt: null,
      };

      const mockUpdatedUser = {
        ...mockUser,
        status: 'ACTIVE',
      };

      mockMechanicValidator.validateRestore.mockResolvedValue([]);
      mockMechanicRepository.restore.mockResolvedValue(mockRestoredMechanic);
      mockUserRepository.update.mockResolvedValue(mockUpdatedUser);

      const result = await mechanicService.restore(1);

      expect(MechanicValidator).toHaveBeenCalledWith({}, mockMechanicRepository);
      expect(mockMechanicValidator.validateRestore).toHaveBeenCalledWith(1);
      expect(mockMechanicRepository.restore).toHaveBeenCalledWith(1);
      expect(mockUserRepository.update).toHaveBeenCalledWith(1, { status: 'ACTIVE' });
      expect(result).toEqual({ mechanic: mockRestoredMechanic });
    });

    it('deve retornar erros se a validação falhar', async () => {
      const validationErrors = ['Mecânico não está deletado'];
      mockMechanicValidator.validateRestore.mockResolvedValue(validationErrors);

      const result = await mechanicService.restore(1);

      expect(mockMechanicValidator.validateRestore).toHaveBeenCalledWith(1);
      expect(mockMechanicRepository.restore).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });
  });

  describe('delete', () => {
    it('deve deletar um mecânico com sucesso', async () => {
      const mockUser = {
        id: 1,
        email: 'mechanic@example.com',
        name: 'John Mechanic',
        role: 'MECHANIC',
        status: 'ACTIVE',
      };

      const mockMechanic = {
        id: 1,
        userId: 1,
        user: mockUser,
        deletedAt: null,
        serviceOrders: [],
      };

      mockMechanicValidator.validateDelete.mockResolvedValue([]);
      mockMechanicRepository.findById.mockResolvedValue(mockMechanic);
      mockMechanicRepository.softDelete.mockResolvedValue();
      mockUserRepository.softDelete.mockResolvedValue();

      const result = await mechanicService.delete(1);

      expect(MechanicValidator).toHaveBeenCalledWith({}, mockMechanicRepository);
      expect(mockMechanicValidator.validateDelete).toHaveBeenCalledWith(1);
      expect(mockMechanicRepository.findById).toHaveBeenCalledWith(1);
      expect(mockMechanicRepository.softDelete).toHaveBeenCalledWith(1);
      expect(mockUserRepository.softDelete).toHaveBeenCalledWith(1);
      expect(result).toEqual({});
    });

    it('deve retornar erros se a validação falhar', async () => {
      const validationErrors = ['Mecânico não encontrado'];
      mockMechanicValidator.validateDelete.mockResolvedValue(validationErrors);

      const result = await mechanicService.delete(1);

      expect(mockMechanicValidator.validateDelete).toHaveBeenCalledWith(1);
      expect(mockMechanicRepository.softDelete).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro se o mecânico já estiver inativo', async () => {
      const mockUser = {
        id: 1,
        status: 'INACTIVE',
      };

      const mockMechanic = {
        id: 1,
        userId: 1,
        user: mockUser,
        deletedAt: new Date(),
      };

      const validationErrors = ['Mecânico já está inativo'];
      mockMechanicValidator.validateDelete.mockResolvedValue(validationErrors);

      const result = await mechanicService.delete(1);

      expect(result).toEqual({ errors: validationErrors });
    });
  });

  describe('Integração com User', () => {
    it('deve garantir que o mecânico tenha referência ao usuário correto', async () => {
      const mockUser = {
        id: 1,
        email: 'mechanic@example.com',
        name: 'John Mechanic',
        role: 'MECHANIC',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockMechanic = {
        id: 1,
        userId: 1,
        user: mockUser,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceOrders: [],
      };

      mockMechanicRepository.findById.mockResolvedValue(mockMechanic);

      const result = await mechanicService.get(1);

      expect(result.mechanic.userId).toBe(1);
      expect(result.mechanic.user.id).toBe(1);
      expect(result.mechanic.user.email).toBe('mechanic@example.com');
      expect(result.mechanic.user.role).toBe('MECHANIC');
    });

    it('deve manter a estrutura correta do mecânico sem dados de usuário duplicados', async () => {
      const mockUser = {
        id: 1,
        email: 'mechanic@example.com',
        name: 'John Mechanic',
      };

      const mockMechanic = {
        id: 1,
        userId: 1,
        user: mockUser,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceOrders: [],
      };

      mockMechanicRepository.findById.mockResolvedValue(mockMechanic);

      const result = await mechanicService.get(1);

      expect(result.mechanic.id).toBeDefined();
      expect(result.mechanic.userId).toBeDefined();
      expect(result.mechanic.user).toBeDefined();
      expect(result.mechanic.createdAt).toBeDefined();
      expect(result.mechanic.updatedAt).toBeDefined();
      
      expect(result.mechanic.user.email).toBeDefined();
      expect(result.mechanic.user.name).toBeDefined();
      
      expect(result.mechanic.name).toBeUndefined();
      expect(result.mechanic.email).toBeUndefined();
    });
  });
});