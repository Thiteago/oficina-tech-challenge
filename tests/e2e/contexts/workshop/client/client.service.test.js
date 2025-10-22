import { ClientService } from '../../../../../src/contexts/workshop/client/application/services/client.service.js';
import { ClientValidator } from '../../../../../src/contexts/workshop/client/application/validators/client.validator.js';

jest.mock('../../../../../src/contexts/workshop/client/application/validators/client.validator.js');

const mockClientRepository = {
  findById: jest.fn(),
  findAll: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  restore: jest.fn(),
  softDelete: jest.fn(),
  findByDocument: jest.fn(),
  findByDocumentAndType: jest.fn(),
};

const mockUserRepository = {
  findById: jest.fn(),
  restore: jest.fn(),
  softDelete: jest.fn(),
};

const mockClientValidator = {
  validateGet: jest.fn(),
  validateCreate: jest.fn(),
  validateUptade: jest.fn(),
  validateRestore: jest.fn(),
  validateDelete: jest.fn(),
  validateFindByDocument: jest.fn(),
};


describe('ClientService', () => {
  let clientService;
  
  beforeEach(() => {
    jest.clearAllMocks();
    ClientValidator.mockImplementation(() => mockClientValidator);
    clientService = new ClientService(mockClientRepository, mockUserRepository);
  });

  describe('get', () => {
    it('deve retornar cliente quando encontrado', async () => {
      const clientId = 'client-1';
      const mockClient = {
        id: clientId,
        phone: '11999999999',
        document: '12345678900',
      };

      mockClientValidator.validateGet.mockResolvedValue([]);
      mockClientRepository.findById.mockResolvedValue(mockClient);

      const result = await clientService.get(clientId);

      expect(mockClientValidator.validateGet).toHaveBeenCalledWith(clientId);
      expect(mockClientRepository.findById).toHaveBeenCalledWith(clientId);
      expect(result).toEqual({ client: mockClient });
    });

    it('deve retornar erros de validação', async () => {
      const clientId = 'invalid-id';
      const validationErrors = ['Client não encontrado'];

      mockClientValidator.validateGet.mockResolvedValue(validationErrors);

      const result = await clientService.get(clientId);

      expect(mockClientValidator.validateGet).toHaveBeenCalledWith(clientId);
      expect(mockClientRepository.findById).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro interno do servidor em caso de exceção', async () => {
      const clientId = 'client-1';

      mockClientValidator.validateGet.mockRejectedValue(new Error('Database error'));

      const result = await clientService.get(clientId);

      expect(result).toEqual({ errors: [{ error: 'Internal server error' }] });
    });
  });

  describe('list', () => {
    it('deve retornar lista de clientes', async () => {
      const mockClients = [
        { id: 'client-1', phone: '11999999999' },
        { id: 'client-2', phone: '11888888888' },
      ];

      mockClientRepository.findAll.mockResolvedValue(mockClients);

      const result = await clientService.list();

      expect(mockClientRepository.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ clients: mockClients });
    });

    it('deve retornar lista vazia quando não houver clientes', async () => {
      mockClientRepository.findAll.mockResolvedValue([]);

      const result = await clientService.list();

      expect(result).toEqual({ clients: [] });
    });

    it('deve retornar erro interno do servidor em caso de exceção', async () => {
      mockClientRepository.findAll.mockRejectedValue(new Error('Database error'));

      const result = await clientService.list();

      expect(result).toEqual({ errors: [{ error: 'Internal server error' }] });
    });
  });

  describe('create', () => {
    it('deve criar cliente com sucesso', async () => {
      const clientData = {
        phone: '11999999999',
        document: '12345678900',
        documentType: 'CPF',
        userId: 'user-1',
      };

      const mockNewClient = {
        id: 'client-1',
        ...clientData,
      };

      mockClientValidator.validateCreate.mockResolvedValue([]);
      mockClientRepository.create.mockResolvedValue(mockNewClient);

      const result = await clientService.create(clientData);

      expect(ClientValidator).toHaveBeenCalledWith(mockUserRepository, mockClientRepository, clientData);
      expect(mockClientValidator.validateCreate).toHaveBeenCalledTimes(1);
      expect(mockClientRepository.create).toHaveBeenCalledWith(clientData);
      expect(result).toEqual({ client: mockNewClient });
    });

    it('deve retornar erros de validação na criação', async () => {
      const clientData = {
        phone: '',
        document: 'invalid',
      };

      const validationErrors = ['Telefone é obrigatório', 'Documento inválido'];

      mockClientValidator.validateCreate.mockResolvedValue(validationErrors);

      const result = await clientService.create(clientData);

      expect(mockClientValidator.validateCreate).toHaveBeenCalledTimes(1);
      expect(mockClientRepository.create).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro interno do servidor em caso de exceção na criação', async () => {
      const clientData = {
        phone: '11999999999',
        document: '12345678900',
      };

      mockClientValidator.validateCreate.mockRejectedValue(new Error('Database error'));

      const result = await clientService.create(clientData);

      expect(result).toEqual({ errors: [{ error: 'Internal server error' }] });
    });
  });

  describe('update', () => {
    it('deve atualizar cliente com sucesso', async () => {
      const clientId = 'client-1';
      const updateData = {
        phone: '11888888888',
        model: 'Updated Model',
      };

      const mockUpdatedClient = {
        id: clientId,
        ...updateData,
      };

      mockClientValidator.validateUptade.mockResolvedValue([]);
      mockClientRepository.update.mockResolvedValue(mockUpdatedClient);

      const result = await clientService.update(clientId, updateData);

      expect(ClientValidator).toHaveBeenCalledWith(mockUserRepository, mockClientRepository, updateData);
      expect(mockClientValidator.validateUptade).toHaveBeenCalledWith(clientId);
      expect(mockClientRepository.update).toHaveBeenCalledWith(clientId, updateData);
      expect(result).toEqual({ client: mockUpdatedClient });
    });

    it('deve retornar erros de validação na atualização', async () => {
      const clientId = 'non-existent';
      const updateData = { phone: '11888888888' };

      const validationErrors = ['Client não encontrado'];

      mockClientValidator.validateUptade.mockResolvedValue(validationErrors);

      const result = await clientService.update(clientId, updateData);

      expect(mockClientValidator.validateUptade).toHaveBeenCalledWith(clientId);
      expect(mockClientRepository.update).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro interno do servidor em caso de exceção na atualização', async () => {
      const clientId = 'client-1';
      const updateData = { phone: '11888888888' };

      mockClientValidator.validateUptade.mockRejectedValue(new Error('Database error'));

      const result = await clientService.update(clientId, updateData);

      expect(result).toEqual({ errors: [{ error: 'Internal server error' }] });
    });
  });

  describe('restore', () => {
    it('deve restaurar cliente e usuário com sucesso', async () => {
      const clientId = 'client-1';
      const mockClient = {
        id: clientId,
        userId: 'user-1',
        deletedAt: new Date('2023-12-01'),
      };

      const mockRestoredClient = {
        id: clientId,
        deletedAt: null,
      };

      mockClientValidator.validateRestore.mockResolvedValue([]);
      mockClientRepository.findById.mockResolvedValue(mockClient);
      mockClientRepository.restore.mockResolvedValue(mockRestoredClient);
      mockUserRepository.restore.mockResolvedValue({});

      const result = await clientService.restore(clientId);

      expect(mockClientValidator.validateRestore).toHaveBeenCalledWith(clientId);
      expect(mockClientRepository.findById).toHaveBeenCalledWith(clientId);
      expect(mockClientRepository.restore).toHaveBeenCalledWith(clientId);
      expect(mockUserRepository.restore).toHaveBeenCalledWith('user-1');
      expect(result).toEqual({ client: mockRestoredClient });
    });

    it('deve retornar erros de validação no restore', async () => {
      const clientId = 'non-existent';
      const validationErrors = ['Cliente não encontrado'];

      mockClientValidator.validateRestore.mockResolvedValue(validationErrors);

      const result = await clientService.restore(clientId);

      expect(mockClientValidator.validateRestore).toHaveBeenCalledWith(clientId);
      expect(mockClientRepository.findById).not.toHaveBeenCalled();
      expect(mockClientRepository.restore).not.toHaveBeenCalled();
      expect(mockUserRepository.restore).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro interno do servidor em caso de exceção no restore', async () => {
      const clientId = 'client-1';

      mockClientValidator.validateRestore.mockRejectedValue(new Error('Database error'));

      const result = await clientService.restore(clientId);

      expect(result).toEqual({ errors: [{ error: 'Internal server error' }] });
    });
  });

  describe('delete', () => {
    it('deve deletar cliente e usuário com sucesso', async () => {
      const clientId = 'client-1';
      const mockClient = {
        id: clientId,
        userId: 'user-1',
        deletedAt: null,
      };

      mockClientValidator.validateDelete.mockResolvedValue([]);
      mockClientRepository.findById.mockResolvedValue(mockClient);
      mockClientRepository.softDelete.mockResolvedValue({});
      mockUserRepository.softDelete.mockResolvedValue({});

      const result = await clientService.delete(clientId);

      expect(mockClientValidator.validateDelete).toHaveBeenCalledWith(clientId);
      expect(mockClientRepository.findById).toHaveBeenCalledWith(clientId);
      expect(mockClientRepository.softDelete).toHaveBeenCalledWith(clientId);
      expect(mockUserRepository.softDelete).toHaveBeenCalledWith('user-1');
      expect(result).toEqual({});
    });

    it('deve retornar erros de validação no delete', async () => {
      const clientId = 'non-existent';
      const validationErrors = ['Cliente não encontrado'];

      mockClientValidator.validateDelete.mockResolvedValue(validationErrors);

      const result = await clientService.delete(clientId);

      expect(mockClientValidator.validateDelete).toHaveBeenCalledWith(clientId);
      expect(mockClientRepository.findById).not.toHaveBeenCalled();
      expect(mockClientRepository.softDelete).not.toHaveBeenCalled();
      expect(mockUserRepository.softDelete).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro interno do servidor em caso de exceção no delete', async () => {
      const clientId = 'client-1';

      mockClientValidator.validateDelete.mockRejectedValue(new Error('Database error'));

      const result = await clientService.delete(clientId);

      expect(result).toEqual({ errors: [{ error: 'Internal server error' }] });
    });
  });

  describe('findByDocument', () => {
    it('deve encontrar cliente por documento com sucesso', async () => {
      const document = '12345678900';
      const mockClient = {
        id: 'client-1',
        document,
        phone: '11999999999',
      };

      mockClientValidator.validateFindByDocument.mockResolvedValue([]);
      mockClientRepository.findByDocument.mockResolvedValue(mockClient);

      const result = await clientService.findByDocument(document);

      expect(mockClientValidator.validateFindByDocument).toHaveBeenCalledWith(document);
      expect(mockClientRepository.findByDocument).toHaveBeenCalledWith(document);
      expect(result).toEqual({ client: mockClient });
    });

    it('deve retornar erro quando cliente não for encontrado por documento', async () => {
      const document = '00000000000';

      mockClientValidator.validateFindByDocument.mockResolvedValue([]);
      mockClientRepository.findByDocument.mockResolvedValue(null);

      const result = await clientService.findByDocument(document);

      expect(mockClientValidator.validateFindByDocument).toHaveBeenCalledWith(document);
      expect(mockClientRepository.findByDocument).toHaveBeenCalledWith(document);
      expect(result).toEqual({ errors: [{ error: 'Client not found' }] });
    });

    it('deve retornar erros de validação na busca por documento', async () => {
      const document = '';
      const validationErrors = ['Documento é obrigatório'];

      mockClientValidator.validateFindByDocument.mockResolvedValue(validationErrors);

      const result = await clientService.findByDocument(document);

      expect(mockClientValidator.validateFindByDocument).toHaveBeenCalledWith(document);
      expect(mockClientRepository.findByDocument).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro interno do servidor em caso de exceção na busca por documento', async () => {
      const document = '12345678900';

      mockClientValidator.validateFindByDocument.mockRejectedValue(new Error('Database error'));

      const result = await clientService.findByDocument(document);

      expect(result).toEqual({ errors: [{ error: 'Internal server error' }] });
    });
  });
});