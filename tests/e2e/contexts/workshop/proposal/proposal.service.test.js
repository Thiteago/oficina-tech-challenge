import { ProposalService } from '../../../../../src/contexts/workshop/proposal/application/services/proposal.service.js';
import { ProposalValidator } from '../../../../../src/contexts/workshop/proposal/application/validators/proposal.validator.js';

jest.mock('../../../../../src/contexts/workshop/proposal/application/validators/proposal.validator.js')

const mockProposalRepo = {
  create: jest.fn(),
  findById: jest.fn(),
  findAll: jest.fn(),
  update: jest.fn(),
};

const mockClientRepo = {};
const mockServiceOrderRepo = {};

const mockValidator = {
  validateCreate: jest.fn(),
  validateGet: jest.fn(),
  validateUpdate: jest.fn(),
  validateUpdateStatus: jest.fn(),
};

describe('ProposalService', () => {
  let proposalService;

  beforeEach(() => {
   jest.clearAllMocks();
    ProposalValidator.mockImplementation(() => mockValidator);
    proposalService = new ProposalService(
      mockProposalRepo,
      mockClientRepo,
      mockServiceOrderRepo
    );
  });

  describe('create', () => {
    it('deve criar uma proposta com sucesso quando a validação passar', async () => {
      const mockData = {
        title: 'Proposta de Serviço',
        description: 'Descrição da proposta',
        serviceOrders: [1, 2]
      };

      const mockProposal = {
        id: 1,
        ...mockData,
        totalAmount: 350,
        status: 'PENDING'
      };

      mockValidator.validateCreate.mockResolvedValue([]);
      mockProposalRepo.create.mockResolvedValue(mockProposal);

      const result = await proposalService.create(mockData);

      expect(ProposalValidator).toHaveBeenCalledWith(
        mockData,
        mockProposalRepo,
        mockClientRepo,
        mockServiceOrderRepo
      );
      expect(mockValidator.validateCreate).toHaveBeenCalled();
      expect(mockProposalRepo.create).toHaveBeenCalledWith(mockData);
      expect(result).toEqual({ proposal: mockProposal });
    });

    it('deve retornar erros quando a validação falhar', async () => {
      const mockData = {
        title: '',
        serviceOrders: []
      };

      const validationErrors = [
        'Título é obrigatório',
        'É necessário pelo menos uma ordem de serviço'
      ];

      mockValidator.validateCreate.mockResolvedValue(validationErrors);

      const result = await proposalService.create(mockData);

      expect(mockValidator.validateCreate).toHaveBeenCalled();
      expect(mockProposalRepo.create).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro interno quando ocorrer uma exceção', async () => {
      const mockData = {
        title: 'Proposta Teste',
        serviceOrders: [1]
      };

      mockValidator.validateCreate.mockRejectedValue(new Error('Erro inesperado'));

      const result = await proposalService.create(mockData);

      expect(mockValidator.validateCreate).toHaveBeenCalled();
      expect(mockProposalRepo.create).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });

  describe('get', () => {
    it('deve retornar uma proposta quando encontrada', async () => {
      const mockProposal = {
        id: 1,
        title: 'Proposta Existente',
        status: 'PENDING'
      };

      mockValidator.validateGet.mockResolvedValue([]);
      mockProposalRepo.findById.mockResolvedValue(mockProposal);

      const result = await proposalService.get(1);

      expect(ProposalValidator).toHaveBeenCalledWith(
        {},
        mockProposalRepo
      );
      expect(mockValidator.validateGet).toHaveBeenCalledWith(1);
      expect(mockProposalRepo.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual({ proposal: mockProposal });
    });

    it('deve retornar erros quando a validação falhar', async () => {
      const validationErrors = ['Proposta não encontrada'];

      mockValidator.validateGet.mockResolvedValue(validationErrors);

      const result = await proposalService.get(999);

      expect(mockValidator.validateGet).toHaveBeenCalledWith(999);
      expect(mockProposalRepo.findById).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro interno quando ocorrer uma exceção', async () => {
      mockValidator.validateGet.mockRejectedValue(new Error('Erro de banco'));

      const result = await proposalService.get(1);

      expect(mockValidator.validateGet).toHaveBeenCalledWith(1);
      expect(mockProposalRepo.findById).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });

  describe('list', () => {
    it('deve retornar lista de propostas com sucesso', async () => {
      const mockProposals = [
        { id: 1, title: 'Proposta 1', status: 'PENDING' },
        { id: 2, title: 'Proposta 2', status: 'ACCEPTED' }
      ];

      mockProposalRepo.findAll.mockResolvedValue(mockProposals);

      const result = await proposalService.list();

      expect(mockProposalRepo.findAll).toHaveBeenCalled();
      expect(result).toEqual({ proposals: mockProposals });
    });

    it('deve retornar array vazio quando não houver propostas', async () => {
      mockProposalRepo.findAll.mockResolvedValue([]);

      const result = await proposalService.list();

      expect(mockProposalRepo.findAll).toHaveBeenCalled();
      expect(result).toEqual({ proposals: [] });
    });

    it('deve retornar erro interno quando ocorrer uma exceção', async () => {
      mockProposalRepo.findAll.mockRejectedValue(new Error('Erro de banco'));

      const result = await proposalService.list();

      expect(mockProposalRepo.findAll).toHaveBeenCalled();
      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });

  describe('update', () => {
    it('deve atualizar uma proposta com sucesso quando a validação passar', async () => {
      const mockData = {
        title: 'Proposta Atualizada',
        description: 'Descrição atualizada'
      };

      const mockUpdatedProposal = {
        id: 1,
        ...mockData,
        status: 'PENDING'
      };

      mockValidator.validateUpdate.mockResolvedValue([]);
      mockProposalRepo.update.mockResolvedValue(mockUpdatedProposal);

      const result = await proposalService.update(1, mockData);

      expect(ProposalValidator).toHaveBeenCalledWith(
        mockData,
        mockProposalRepo,
        mockClientRepo,
        mockServiceOrderRepo
      );
      expect(mockValidator.validateUpdate).toHaveBeenCalledWith(1);
      expect(mockProposalRepo.update).toHaveBeenCalledWith(1, mockData);
      expect(result).toEqual({ proposal: mockUpdatedProposal });
    });

    it('deve retornar erros quando a validação falhar', async () => {
      const mockData = {
        title: '',
        serviceOrders: [999]
      };

      const validationErrors = [
        'Título é obrigatório',
        'Ordem de serviço não encontrada'
      ];

      mockValidator.validateUpdate.mockResolvedValue(validationErrors);

      const result = await proposalService.update(1, mockData);

      expect(mockValidator.validateUpdate).toHaveBeenCalledWith(1);
      expect(mockProposalRepo.update).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro interno quando ocorrer uma exceção', async () => {
      const mockData = { title: 'Proposta Atualizada' };

      mockValidator.validateUpdate.mockRejectedValue(new Error('Erro inesperado'));

      const result = await proposalService.update(1, mockData);

      expect(mockValidator.validateUpdate).toHaveBeenCalledWith(1);
      expect(mockProposalRepo.update).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });
  });

  describe('updateStatus', () => {
    it('deve atualizar o status de uma proposta com sucesso quando a validação passar', async () => {
      const mockData = {
        status: 'ACCEPTED'
      };

      const mockUpdatedProposal = {
        id: 1,
        title: 'Proposta Teste',
        status: 'ACCEPTED'
      };

      mockValidator.validateUpdateStatus.mockResolvedValue([]);
      mockProposalRepo.update.mockResolvedValue(mockUpdatedProposal);

      const result = await proposalService.updateStatus(1, mockData);

      expect(ProposalValidator).toHaveBeenCalledWith(
        mockData,
        mockProposalRepo
      );
      expect(mockValidator.validateUpdateStatus).toHaveBeenCalledWith(1);
      expect(mockProposalRepo.update).toHaveBeenCalledWith(1, { status: 'ACCEPTED' });
      expect(result).toEqual({ proposal: mockUpdatedProposal });
    });

    it('deve retornar erros quando a validação de status falhar', async () => {
      const mockData = {
        status: 'INVALID_STATUS'
      };

      const validationErrors = ['Status inválido'];

      mockValidator.validateUpdateStatus.mockResolvedValue(validationErrors);

      const result = await proposalService.updateStatus(1, mockData);

      expect(mockValidator.validateUpdateStatus).toHaveBeenCalledWith(1);
      expect(mockProposalRepo.update).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro interno quando ocorrer uma exceção', async () => {
      const mockData = { status: 'ACCEPTED' };

      mockValidator.validateUpdateStatus.mockRejectedValue(new Error('Erro inesperado'));

      const result = await proposalService.updateStatus(1, mockData);

      expect(mockValidator.validateUpdateStatus).toHaveBeenCalledWith(1);
      expect(mockProposalRepo.update).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: [{ error: "Internal server error" }] });
    });

    it('deve extrair apenas o status do data para a atualização', async () => {
      const mockData = {
        status: 'REFUSED',
        title: 'Este título não deve ser atualizado',
        description: 'Esta descrição não deve ser atualizada'
      };

      const mockUpdatedProposal = {
        id: 1,
        title: 'Proposta Original',
        status: 'REFUSED'
      };

      mockValidator.validateUpdateStatus.mockResolvedValue([]);
      mockProposalRepo.update.mockResolvedValue(mockUpdatedProposal);

      const result = await proposalService.updateStatus(1, mockData);

      expect(mockProposalRepo.update).toHaveBeenCalledWith(1, { status: 'REFUSED' });
      expect(result).toEqual({ proposal: mockUpdatedProposal });
    });
  });

  describe('Constructor', () => {
    it('deve inicializar com os repositórios fornecidos', () => {
      expect(proposalService.proposalRepository).toBe(mockProposalRepo);
      expect(proposalService.clientRepository).toBe(mockClientRepo);
      expect(proposalService.serviceOrderRepository).toBe(mockServiceOrderRepo);
    });

    it('deve criar instância válida sem erros', () => {
      expect(proposalService).toBeInstanceOf(ProposalService);
      expect(typeof proposalService.create).toBe('function');
      expect(typeof proposalService.get).toBe('function');
      expect(typeof proposalService.list).toBe('function');
      expect(typeof proposalService.update).toBe('function');
      expect(typeof proposalService.updateStatus).toBe('function');
    });
  });

  describe('Casos de Borda', () => {
    it('deve lidar com dados vazios no create', async () => {
      const emptyData = {};

      mockValidator.validateCreate.mockResolvedValue(['Dados inválidos']);

      const result = await proposalService.create(emptyData);

      expect(mockValidator.validateCreate).toHaveBeenCalled();
      expect(result).toEqual({ errors: ['Dados inválidos'] });
    });

    it('deve lidar com ID string no get', async () => {
      const mockProposal = { id: '1', title: 'Proposta' };

      mockValidator.validateGet.mockResolvedValue([]);
      mockProposalRepo.findById.mockResolvedValue(mockProposal);

      const result = await proposalService.get('1');

      expect(mockValidator.validateGet).toHaveBeenCalledWith('1');
      expect(mockProposalRepo.findById).toHaveBeenCalledWith('1');
      expect(result).toEqual({ proposal: mockProposal });
    });

    it('deve lidar com status em diferentes formatos no updateStatus', async () => {
      const testCases = [
        { status: 'accepted', expected: 'accepted' },
        { status: 'REFUSED', expected: 'REFUSED' },
        { status: 'pending', expected: 'pending' }
      ];

      for (const testCase of testCases) {
        mockValidator.validateUpdateStatus.mockResolvedValue([]);
        mockProposalRepo.update.mockResolvedValue({ id: 1, status: testCase.expected });

        const result = await proposalService.updateStatus(1, { status: testCase.status });

        expect(mockProposalRepo.update).toHaveBeenCalledWith(1, { status: testCase.expected });
        expect(result.proposal.status).toBe(testCase.expected);
        
        jest.clearAllMocks();
      }
    });
  });
});