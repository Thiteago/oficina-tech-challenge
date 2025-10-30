import { ResourceService } from '../../../../../src/contexts/inventory/resources/application/services/resource.service.js';
import { ResourceValidator } from '../../../../../src/contexts/inventory/resources/application/validators/resource.validator.js';

jest.mock('../../../../../src/contexts/inventory/resources/application/validators/resource.validator.js');

const mockResourceRepository = {
  create: jest.fn(),
  findAll: jest.fn(),
  findById: jest.fn(),
  update: jest.fn(),
  softDelete: jest.fn()
};

describe('ResourceService', () => {
  let resourceService;

  beforeEach(() => {
    resourceService = new ResourceService(mockResourceRepository);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('deve criar recurso com dados válidos', async () => {
      const mockData = { name: 'Test', price: 100 };
      const mockResource = { id: '1', ...mockData };
      
      ResourceValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue([])
      }));
      mockResourceRepository.create.mockResolvedValue(mockResource);

      const result = await resourceService.create(mockData);

      expect(ResourceValidator).toHaveBeenCalledWith(mockData, mockResourceRepository);
      expect(result).toEqual({ resource: mockResource });
    });

    it('deve retornar erros de validação ao criar', async () => {
      const mockData = { name: '' };
      const validationErrors = ['Nome é obrigatório'];
      
      ResourceValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockResolvedValue(validationErrors)
      }));

      const result = await resourceService.create(mockData);

      expect(result).toEqual({ errors: validationErrors });
      expect(mockResourceRepository.create).not.toHaveBeenCalled();
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      const mockData = { name: 'Test' };
      
      ResourceValidator.mockImplementation(() => ({
        validateCreate: jest.fn().mockRejectedValue(new Error('DB Error'))
      }));

      const result = await resourceService.create(mockData);

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });

  describe('list', () => {
    it('deve retornar lista de recursos', async () => {
      const mockResources = [{ id: '1', name: 'Resource 1' }];
      mockResourceRepository.findAll.mockResolvedValue(mockResources);

      const result = await resourceService.list();

      expect(mockResourceRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual({ resources: mockResources });
    });

    it('deve retornar erro interno em caso de falha', async () => {
      mockResourceRepository.findAll.mockRejectedValue(new Error('DB Error'));

      const result = await resourceService.list();

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });

  describe('get', () => {
    it('deve retornar recurso por ID', async () => {
      const mockResource = { id: '1', name: 'Test' };
      
      ResourceValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue([])
      }));
      mockResourceRepository.findById.mockResolvedValue(mockResource);

      const result = await resourceService.get('1');

      expect(ResourceValidator).toHaveBeenCalledWith({}, mockResourceRepository);
      expect(result).toEqual({ resource: mockResource });
    });

    it('deve retornar erro quando recurso não encontrado', async () => {
      ResourceValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue([])
      }));
      mockResourceRepository.findById.mockResolvedValue(null);

      const result = await resourceService.get('999');

      expect(result).toEqual({ errors: ["Recurso não encontrado"] });
    });

    it('deve retornar erros de validação', async () => {
      const validationErrors = ['ID inválido'];
      
      ResourceValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockResolvedValue(validationErrors)
      }));

      const result = await resourceService.get('invalid');

      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      ResourceValidator.mockImplementation(() => ({
        validateGet: jest.fn().mockRejectedValue(new Error('Validation Error'))
      }));

      const result = await resourceService.get('1');

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });

  describe('update', () => {
    it('deve atualizar recurso com dados válidos', async () => {
      const mockData = { name: 'Updated' };
      const mockResource = { id: '1', ...mockData };
      
      ResourceValidator.mockImplementation(() => ({
        validateUpdate: jest.fn().mockResolvedValue([])
      }));
      mockResourceRepository.update.mockResolvedValue(mockResource);

      const result = await resourceService.update('1', mockData);

      expect(ResourceValidator).toHaveBeenCalledWith(mockData, mockResourceRepository);
      expect(result).toEqual({ resource: mockResource });
    });

    it('deve retornar erros de validação ao atualizar', async () => {
      const mockData = { name: '' };
      const validationErrors = ['Nome é obrigatório'];
      
      ResourceValidator.mockImplementation(() => ({
        validateUpdate: jest.fn().mockResolvedValue(validationErrors)
      }));

      const result = await resourceService.update('1', mockData);

      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      const mockData = { name: 'Test' };
      
      ResourceValidator.mockImplementation(() => ({
        validateUpdate: jest.fn().mockRejectedValue(new Error('DB Error'))
      }));

      const result = await resourceService.update('1', mockData);

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });

  describe('delete', () => {
    it('deve deletar recurso com ID válido', async () => {
      ResourceValidator.mockImplementation(() => ({
        validateDelete: jest.fn().mockResolvedValue([])
      }));
      mockResourceRepository.softDelete.mockResolvedValue();

      await resourceService.delete('1');

      expect(mockResourceRepository.softDelete).toHaveBeenCalledWith('1');
    });

    it('deve retornar erros de validação ao deletar', async () => {
      const validationErrors = ['ID inválido'];
      
      ResourceValidator.mockImplementation(() => ({
        validateDelete: jest.fn().mockResolvedValue(validationErrors)
      }));

      const result = await resourceService.delete('invalid');

      expect(result).toEqual({ errors: validationErrors });
      expect(mockResourceRepository.softDelete).not.toHaveBeenCalled();
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      ResourceValidator.mockImplementation(() => ({
        validateDelete: jest.fn().mockRejectedValue(new Error('DB Error'))
      }));

      const result = await resourceService.delete('1');

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });

  describe('restore', () => {
    it('deve restaurar recurso com ID válido', async () => {
      const mockResource = { id: '1', name: 'Restored', deletedAt: null };
      
      ResourceValidator.mockImplementation(() => ({
        validateRestore: jest.fn().mockResolvedValue([])
      }));
      mockResourceRepository.update.mockResolvedValue(mockResource);

      const result = await resourceService.restore('1');

      expect(mockResourceRepository.update).toHaveBeenCalledWith('1', { deletedAt: null });
      expect(result).toEqual({ resource: mockResource });
    });

    it('deve retornar erros de validação ao restaurar', async () => {
      const validationErrors = ['Recurso não encontrado'];
      
      ResourceValidator.mockImplementation(() => ({
        validateRestore: jest.fn().mockResolvedValue(validationErrors)
      }));

      const result = await resourceService.restore('999');

      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro interno em caso de exceção', async () => {
      ResourceValidator.mockImplementation(() => ({
        validateRestore: jest.fn().mockRejectedValue(new Error('DB Error'))
      }));

      const result = await resourceService.restore('1');

      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });
});