import { ServicesService } from '../../../../../src/contexts/workshop/services/application/services/services.service.js';
import { ServiceValidator } from '../../../../../src/contexts/workshop/services/application/validators/service.validator.js';

jest.mock('../../../../../src/contexts/workshop/services/application/validators/service.validator.js');

const mockServiceRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findAll: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  restore: jest.fn(),
  findByName: jest.fn(),
};

const mockResourceRepository = {
  findById: jest.fn(),
};

const mockServiceValidator = {
  validateCreate: jest.fn(),
  validateUpdate: jest.fn(),
  validateRestore: jest.fn(),
  validateDelete: jest.fn(),
};

describe('ServicesService', () => {
  let servicesService;

  beforeEach(() => {
    jest.clearAllMocks();
    ServiceValidator.mockImplementation(() => mockServiceValidator);
    servicesService = new ServicesService(mockServiceRepository, mockResourceRepository);
  });

  describe('create', () => {
    it('deve criar um serviço com sucesso', async () => {
      const mockData = {
        name: 'Troca de Óleo',
        description: 'Troca completa de óleo do motor',
        price: 150.50,
        resources: [1, 2],
      };

      const mockCreatedService = {
        id: 1,
        ...mockData,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceResources: [
          { id: 1, resourceId: 1, resource: { id: 1, name: 'Óleo' } },
          { id: 2, resourceId: 2, resource: { id: 2, name: 'Filtro' } },
        ],
        serviceOrders: [],
      };

      mockServiceValidator.validateCreate.mockResolvedValue([]);
      mockServiceRepository.create.mockResolvedValue(mockCreatedService);

      const result = await servicesService.create(mockData);

      expect(ServiceValidator).toHaveBeenCalledWith(
        mockData,
        mockServiceRepository,
        mockResourceRepository
      );
      expect(mockServiceValidator.validateCreate).toHaveBeenCalled();
      expect(mockServiceRepository.create).toHaveBeenCalledWith(mockData);
      expect(result).toEqual({ service: mockCreatedService });
    });

    it('deve retornar erros se a validação falhar', async () => {
      const mockData = {
        name: '', 
        description: 'Descrição válida',
        price: -10,
        resources: [],
      };

      const validationErrors = [
        'Nome é obrigatório e deve ser uma string não vazia.',
        'Preço é obrigatório e deve ser um número não negativo.',
        'resources é obrigatório e deve ser um array não vazio.',
      ];

      mockServiceValidator.validateCreate.mockResolvedValue(validationErrors);

      const result = await servicesService.create(mockData);

      expect(mockServiceValidator.validateCreate).toHaveBeenCalled();
      expect(mockServiceRepository.create).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      const mockData = {
        name: 'Serviço Teste',
        description: 'Descrição',
        price: 100,
        resources: [1],
      };

      mockServiceValidator.validateCreate.mockRejectedValue(new Error('Erro inesperado'));

      const result = await servicesService.create(mockData);

      expect(mockServiceValidator.validateCreate).toHaveBeenCalled();
      expect(mockServiceRepository.create).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: [{ error: 'Internal server error' }] });
    });
  });

  describe('get', () => {
    it('deve retornar um serviço existente', async () => {
      const mockService = {
        id: 1,
        name: 'Troca de Óleo',
        description: 'Troca completa de óleo do motor',
        price: 150.50,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceResources: [],
        serviceOrders: [],
      };

      mockServiceRepository.findById.mockResolvedValue(mockService);

      const result = await servicesService.get(1);

      expect(mockServiceRepository.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual({ service: mockService });
    });

    it('deve retornar erro se o serviço não for encontrado', async () => {
      mockServiceRepository.findById.mockResolvedValue(null);

      const result = await servicesService.get(1);

      expect(mockServiceRepository.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual({ errors: ['Serviço não encontrado'] });
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      mockServiceRepository.findById.mockRejectedValue(new Error('Erro de banco'));

      const result = await servicesService.get(1);

      expect(mockServiceRepository.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual({ errors: [{ error: 'Internal server error' }] });
    });
  });

  describe('list', () => {
    it('deve retornar uma lista de serviços', async () => {
      const mockServices = [
        {
          id: 1,
          name: 'Troca de Óleo',
          description: 'Troca completa de óleo do motor',
          price: 150.50,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          serviceResources: [],
          serviceOrders: [],
        },
        {
          id: 2,
          name: 'Alinhamento',
          description: 'Alinhamento de direção',
          price: 80.00,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          serviceResources: [],
          serviceOrders: [],
        },
      ];

      mockServiceRepository.findAll.mockResolvedValue(mockServices);

      const result = await servicesService.list();

      expect(mockServiceRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual({ services: mockServices });
    });

    it('deve retornar array vazio quando não houver serviços', async () => {
      mockServiceRepository.findAll.mockResolvedValue([]);

      const result = await servicesService.list();

      expect(mockServiceRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual({ services: [] });
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      mockServiceRepository.findAll.mockRejectedValue(new Error('Erro de banco'));

      const result = await servicesService.list();

      expect(mockServiceRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual({ errors: [{ error: 'Internal server error' }] });
    });
  });

  describe('update', () => {
    it('deve atualizar um serviço com sucesso', async () => {
      const mockData = {
        name: 'Troca de Óleo Premium',
        description: 'Troca completa de óleo premium',
        price: 200.00,
        resources: [1, 3],
      };

      const mockUpdatedService = {
        id: 1,
        ...mockData,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceResources: [
          { id: 1, resourceId: 1, resource: { id: 1, name: 'Óleo Premium' } },
          { id: 3, resourceId: 3, resource: { id: 3, name: 'Filtro Premium' } },
        ],
        serviceOrders: [],
      };

      mockServiceValidator.validateUpdate.mockResolvedValue([]);
      mockServiceRepository.update.mockResolvedValue(mockUpdatedService);

      const result = await servicesService.update(1, mockData);

      expect(ServiceValidator).toHaveBeenCalledWith(
        mockData,
        mockServiceRepository,
        mockResourceRepository
      );
      expect(mockServiceValidator.validateUpdate).toHaveBeenCalledWith(1);
      expect(mockServiceRepository.update).toHaveBeenCalledWith(1, mockData);
      expect(result).toEqual({ service: mockUpdatedService });
    });

    it('deve retornar erros se a validação de atualização falhar', async () => {
      const mockData = {
        name: 'Serviço Existente',
        price: -50,
      };

      const validationErrors = [
        'Já existe um serviço com este nome.',
        'Preço deve ser um número não negativo.',
      ];

      mockServiceValidator.validateUpdate.mockResolvedValue(validationErrors);

      const result = await servicesService.update(1, mockData);

      expect(mockServiceValidator.validateUpdate).toHaveBeenCalledWith(1);
      expect(mockServiceRepository.update).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro interno em caso de exceção na atualização', async () => {
      const mockData = { name: 'Serviço Atualizado' };

      mockServiceValidator.validateUpdate.mockRejectedValue(new Error('Erro inesperado'));

      const result = await servicesService.update(1, mockData);

      expect(mockServiceValidator.validateUpdate).toHaveBeenCalledWith(1);
      expect(mockServiceRepository.update).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: [{ error: 'Internal server error' }] });
    });
  });

  describe('restore', () => {
    it('deve restaurar um serviço deletado com sucesso', async () => {
      const mockRestoredService = {
        id: 1,
        name: 'Serviço Restaurado',
        description: 'Descrição',
        price: 100,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceResources: [],
        serviceOrders: [],
      };

      mockServiceValidator.validateRestore.mockResolvedValue([]);
      mockServiceRepository.restore.mockResolvedValue(mockRestoredService);

      const result = await servicesService.restore(1);

      expect(ServiceValidator).toHaveBeenCalledWith(
        {},
        mockServiceRepository,
        mockResourceRepository
      );
      expect(mockServiceValidator.validateRestore).toHaveBeenCalledWith(1);
      expect(mockServiceRepository.restore).toHaveBeenCalledWith(1);
      expect(result).toEqual({ service: mockRestoredService });
    });

    it('deve retornar erros se a validação de restauração falhar', async () => {
      const validationErrors = ['Serviço não está deletado'];

      mockServiceValidator.validateRestore.mockResolvedValue(validationErrors);

      const result = await servicesService.restore(1);

      expect(mockServiceValidator.validateRestore).toHaveBeenCalledWith(1);
      expect(mockServiceRepository.restore).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro se o serviço não for encontrado após restauração', async () => {
      mockServiceValidator.validateRestore.mockResolvedValue([]);
      mockServiceRepository.restore.mockResolvedValue(null);

      const result = await servicesService.restore(1);

      expect(mockServiceValidator.validateRestore).toHaveBeenCalledWith(1);
      expect(mockServiceRepository.restore).toHaveBeenCalledWith(1);
      expect(result).toEqual({ errors: ['Serviço não encontrado'] });
    });

    it('deve retornar erro interno em caso de exceção na restauração', async () => {
      mockServiceValidator.validateRestore.mockRejectedValue(new Error('Erro inesperado'));

      const result = await servicesService.restore(1);

      expect(mockServiceValidator.validateRestore).toHaveBeenCalledWith(1);
      expect(mockServiceRepository.restore).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: [{ error: 'Internal server error' }] });
    });
  });

  describe('delete', () => {
    it('deve deletar um serviço com sucesso', async () => {
      const mockDeletedService = {
        id: 1,
        name: 'Serviço Deletado',
        deletedAt: new Date(),
      };

      mockServiceValidator.validateDelete.mockResolvedValue([]);
      mockServiceRepository.delete.mockResolvedValue(mockDeletedService);

      const result = await servicesService.delete(1);

      expect(ServiceValidator).toHaveBeenCalledWith(
        {},
        mockServiceRepository,
        mockResourceRepository
      );
      expect(mockServiceValidator.validateDelete).toHaveBeenCalledWith(1);
      expect(mockServiceRepository.delete).toHaveBeenCalledWith(1);
      expect(result).toEqual({});
    });

    it('deve retornar erros se a validação de exclusão falhar', async () => {
      const validationErrors = ['Serviço não encontrado'];

      mockServiceValidator.validateDelete.mockResolvedValue(validationErrors);

      const result = await servicesService.delete(1);

      expect(mockServiceValidator.validateDelete).toHaveBeenCalledWith(1);
      expect(mockServiceRepository.delete).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro se o serviço não for encontrado após exclusão', async () => {
      mockServiceValidator.validateDelete.mockResolvedValue([]);
      mockServiceRepository.delete.mockResolvedValue(null);

      const result = await servicesService.delete(1);

      expect(mockServiceValidator.validateDelete).toHaveBeenCalledWith(1);
      expect(mockServiceRepository.delete).toHaveBeenCalledWith(1);
      expect(result).toEqual({ errors: ['Serviço não encontrado'] });
    });

    it('deve retornar erro interno em caso de exceção na exclusão', async () => {
      mockServiceValidator.validateDelete.mockRejectedValue(new Error('Erro inesperado'));

      const result = await servicesService.delete(1);

      expect(mockServiceValidator.validateDelete).toHaveBeenCalledWith(1);
      expect(mockServiceRepository.delete).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: [{ error: 'Internal server error' }] });
    });
  });

  describe('Integração com Validator', () => {
    it('deve passar os repositórios corretos para o validator', async () => {
      const mockData = {
        name: 'Novo Serviço',
        description: 'Descrição',
        price: 100,
        resources: [1],
      };

      const mockService = {
        id: 1,
        ...mockData,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceResources: [],
        serviceOrders: [],
      };

      mockServiceValidator.validateCreate.mockResolvedValue([]);
      mockServiceRepository.create.mockResolvedValue(mockService);

      await servicesService.create(mockData);

      expect(ServiceValidator).toHaveBeenCalledWith(
        mockData,
        mockServiceRepository,
        mockResourceRepository
      );
    });
  });

  describe('Tratamento de Campos Protegidos', () => {
    it('deve impedir atualização de campos protegidos via validator', async () => {
      const mockData = {
        name: 'Serviço Atualizado',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const validationErrors = ['Não é possível alterar o createdAt do serviço'];

      mockServiceValidator.validateUpdate.mockResolvedValue(validationErrors);

      const result = await servicesService.update(1, mockData);

      expect(mockServiceValidator.validateUpdate).toHaveBeenCalledWith(1);
      expect(result).toEqual({ errors: validationErrors });
    });
  });

  describe('Casos de Erro do Repositório', () => {
    it('deve lidar com erro do repositório no create', async () => {
      const mockData = {
        name: 'Serviço Teste',
        description: 'Descrição',
        price: 100,
        resources: [1],
      };

      mockServiceValidator.validateCreate.mockResolvedValue([]);
      mockServiceRepository.create.mockRejectedValue(new Error('Erro de banco de dados'));

      const result = await servicesService.create(mockData);

      expect(result).toEqual({ errors: [{ error: 'Internal server error' }] });
    });

    it('deve lidar com erro do repositório no update', async () => {
      const mockData = { name: 'Serviço Atualizado' };

      mockServiceValidator.validateUpdate.mockResolvedValue([]);
      mockServiceRepository.update.mockRejectedValue(new Error('Erro de banco de dados'));

      const result = await servicesService.update(1, mockData);

      expect(result).toEqual({ errors: [{ error: 'Internal server error' }] });
    });
  });
});