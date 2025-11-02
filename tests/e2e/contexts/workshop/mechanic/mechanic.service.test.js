import { MechanicService } from '../../../../../src/contexts/workshop/mechanic/application/services/mechanic.service.js';
import { MechanicValidator } from '../../../../../src/contexts/workshop/mechanic/application/validators/mechanic.validator.js';

jest.mock('../../../../../src/contexts/workshop/mechanic/application/validators/mechanic.validator.js');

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
  validateCreate: jest.fn(),
  validateUpdate: jest.fn(),
  validateRestore: jest.fn(),
  validateDelete: jest.fn(),
};

describe('MechanicService', () => {
  let mechanicService;

  beforeEach(() => {
    jest.clearAllMocks();
    MechanicValidator.mockImplementation(() => mockMechanicValidator);
    mechanicService = new MechanicService(mockMechanicRepository, mockUserRepository);
  });

  describe('create', () => {
    it('deve criar um mecânico com sucesso', async () => {
      const mockData = {
        user: {
          email: 'mechanic@example.com',
          name: 'John Mechanic',
          password: 'password123',
        },
        specialization: 'Motor',
        experience: 5,
      };

      const mockCreatedMechanic = {
        id: 1,
        userId: 1,
        specialization: 'Motor',
        experience: 5,
        user: {
          id: 1,
          email: 'mechanic@example.com',
          name: 'John Mechanic',
          role: 'MECHANIC',
        },
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceOrders: [],
      };

      mockMechanicValidator.validateCreate.mockResolvedValue([]);
      mockMechanicRepository.create.mockResolvedValue(mockCreatedMechanic);

      const result = await mechanicService.create(mockData);

      expect(MechanicValidator).toHaveBeenCalledWith(mockData, mockMechanicRepository, mockUserRepository);
      expect(mockMechanicValidator.validateCreate).toHaveBeenCalled();
      expect(mockMechanicRepository.create).toHaveBeenCalledWith(mockData);
      expect(result).toEqual({ mechanic: mockCreatedMechanic });
    });

    it('deve retornar erros se a validação falhar', async () => {
      const mockData = {
        user: {
          email: 'invalid-email',
          name: 'John Mechanic',
          password: 'password123',
        },
      };

      const validationErrors = ['E-mail inválido'];
      mockMechanicValidator.validateCreate.mockResolvedValue(validationErrors);

      const result = await mechanicService.create(mockData);

      expect(mockMechanicValidator.validateCreate).toHaveBeenCalled();
      expect(mockMechanicRepository.create).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve lidar com erro interno do servidor', async () => {
      const mockData = {
        user: {
          email: 'mechanic@example.com',
          name: 'John Mechanic',
          password: 'password123',
        },
      };

      mockMechanicValidator.validateCreate.mockResolvedValue([]);
      mockMechanicRepository.create.mockRejectedValue(new Error('Database error'));

      const result = await mechanicService.create(mockData);

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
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

    it('deve lidar com erro interno do servidor', async () => {
      mockMechanicRepository.findById.mockRejectedValue(new Error('Database error'));

      const result = await mechanicService.get(1);

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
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

    it('deve lidar com erro interno do servidor', async () => {
      mockMechanicRepository.findAll.mockRejectedValue(new Error('Database error'));

      const result = await mechanicService.list();

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });

  describe('update', () => {
    it('deve atualizar um mecânico com sucesso', async () => {
      const mockData = {
        specialization: 'Suspensão',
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
        specialization: 'Suspensão',
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceOrders: [],
      };

      mockMechanicValidator.validateUpdate.mockResolvedValue([]);
      mockMechanicRepository.update.mockResolvedValue(mockUpdatedMechanic);

      const result = await mechanicService.update(1, mockData);

      expect(MechanicValidator).toHaveBeenCalledWith(mockData, mockMechanicRepository, mockUserRepository);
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

    it('deve lidar com erro interno do servidor', async () => {
      const mockData = {};

      mockMechanicValidator.validateUpdate.mockResolvedValue([]);
      mockMechanicRepository.update.mockRejectedValue(new Error('Database error'));

      const result = await mechanicService.update(1, mockData);

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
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

      const mockRestoredMechanic = {
        id: 1,
        userId: 1,
        user: mockUser,
        deletedAt: null,
      };

      mockMechanicValidator.validateRestore.mockResolvedValue([]);
      mockMechanicRepository.restore.mockResolvedValue(mockRestoredMechanic);
      mockUserRepository.update.mockResolvedValue();

      const result = await mechanicService.restore(1);

      expect(MechanicValidator).toHaveBeenCalledWith({}, mockMechanicRepository, mockUserRepository);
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

    it('deve lidar com erro interno do servidor', async () => {
      mockMechanicValidator.validateRestore.mockResolvedValue([]);
      mockMechanicRepository.restore.mockRejectedValue(new Error('Database error'));

      const result = await mechanicService.restore(1);

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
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

      expect(MechanicValidator).toHaveBeenCalledWith({}, mockMechanicRepository, mockUserRepository);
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

    it('deve lidar com erro interno do servidor', async () => {
      mockMechanicValidator.validateDelete.mockResolvedValue([]);
      mockMechanicRepository.findById.mockRejectedValue(new Error('Database error'));

      const result = await mechanicService.delete(1);

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });
});