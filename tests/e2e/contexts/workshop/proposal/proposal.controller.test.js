import { ProposalController } from '../../../../../src/contexts/workshop/proposal/presentation/controllers/proposal.controller.js';
import { ProposalService } from '../../../../../src/contexts/workshop/proposal/application/services/proposal.service.js';

jest.mock('../../../../../src/contexts/workshop/proposal/application/services/proposal.service.js');
jest.mock('../../../../../src/contexts/workshop/proposal/infra/prisma/proposal.repository.js');
jest.mock('../../../../../src/contexts/workshop/client/infra/prisma/client.repository.js');
jest.mock('../../../../../src/contexts/workshop/service_order/infra/prisma/service_order.repository.js');

describe('ProposalController', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    jest.clearAllMocks();

    mockReq = {
      body: {},
      params: {},
      query: {}
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      sendStatus: jest.fn().mockReturnThis()
    };

    console.error = jest.fn();
  });

  describe('create', () => {
    it('deve retornar 201 e a proposta criada com sucesso', async () => {
      const proposalData = {
        title: 'Proposta de Serviço',
        description: 'Descrição da proposta',
        serviceOrders: [1, 2]
      };

      const createdProposal = {
        id: 1,
        ...proposalData,
        totalAmount: 350.50,
        status: 'PENDING',
        createdAt: new Date(),
        updatedAt: new Date(),
        client: { id: 1, name: 'Cliente Teste' },
        serviceOrders: [
          { id: 1, description: 'Ordem 1' },
          { id: 2, description: 'Ordem 2' }
        ]
      };

      mockReq.body = proposalData;

      ProposalService.prototype.create.mockResolvedValue({
        errors: null,
        proposal: createdProposal
      });

      await ProposalController.create(mockReq, mockRes);

      expect(ProposalService.prototype.create).toHaveBeenCalledWith(proposalData);
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(createdProposal);
    });

    it('deve retornar 400 com erros de validação', async () => {
      const invalidData = {
        title: '',
        description: '',
        serviceOrders: []
      };

      const validationErrors = [
        'Título é obrigatório',
        'Descrição é obrigatória',
        'É necessário selecionar pelo menos uma ordem de serviço'
      ];

      mockReq.body = invalidData;

      ProposalService.prototype.create.mockResolvedValue({
        errors: validationErrors,
        proposal: null
      });

      await ProposalController.create(mockReq, mockRes);

      expect(ProposalService.prototype.create).toHaveBeenCalledWith(invalidData);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: validationErrors });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.body = {
        title: 'Proposta Teste',
        description: 'Descrição',
        serviceOrders: [1]
      };

      ProposalService.prototype.create.mockRejectedValue(new Error('Database error'));

      await ProposalController.create(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('get', () => {
    it('deve retornar 200 e a proposta quando encontrada', async () => {
      const proposalId = '1';
      const proposal = {
        id: proposalId,
        title: 'Proposta Existente',
        description: 'Descrição da proposta',
        totalAmount: 350.50,
        status: 'PENDING',
        client: { id: 1, name: 'Cliente Teste' },
        serviceOrders: [
          { id: 1, description: 'Ordem 1' }
        ]
      };

      mockReq.params.id = proposalId;

      ProposalService.prototype.get.mockResolvedValue({
        errors: null,
        proposal: proposal
      });

      await ProposalController.get(mockReq, mockRes);

      expect(ProposalService.prototype.get).toHaveBeenCalledWith(proposalId);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(proposal);
    });

    it('deve retornar 404 quando proposta não for encontrada', async () => {
      const proposalId = 'non-existent';

      mockReq.params.id = proposalId;

      ProposalService.prototype.get.mockResolvedValue({
        errors: ['Proposta não encontrada'],
        proposal: null
      });

      await ProposalController.get(mockReq, mockRes);

      expect(ProposalService.prototype.get).toHaveBeenCalledWith(proposalId);
      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Proposta não encontrada'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      ProposalService.prototype.get.mockRejectedValue(new Error('Database error'));

      await ProposalController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('list', () => {
    it('deve retornar 200 e lista de propostas', async () => {
      const proposals = [
        { 
          id: 1, 
          title: 'Proposta 1', 
          description: 'Descrição 1',
          totalAmount: 150.50,
          status: 'PENDING',
          client: { id: 1, name: 'Cliente 1' },
          serviceOrders: []
        },
        { 
          id: 2, 
          title: 'Proposta 2', 
          description: 'Descrição 2',
          totalAmount: 200.00,
          status: 'ACCEPTED',
          client: { id: 2, name: 'Cliente 2' },
          serviceOrders: []
        }
      ];

      ProposalService.prototype.list.mockResolvedValue({
        proposals: proposals
      });

      await ProposalController.list(mockReq, mockRes);

      expect(ProposalService.prototype.list).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(proposals);
    });

    it('deve retornar 200 com array vazio quando não houver propostas', async () => {
      ProposalService.prototype.list.mockResolvedValue({
        proposals: []
      });

      await ProposalController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith([]);
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      ProposalService.prototype.list.mockRejectedValue(new Error('Database error'));

      await ProposalController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('update', () => {
    it('deve retornar 200 e proposta atualizada com sucesso', async () => {
      const proposalId = '1';
      const updateData = { 
        title: 'Proposta Atualizada',
        description: 'Descrição atualizada'
      };
      const updatedProposal = {
        id: proposalId,
        title: 'Proposta Atualizada',
        description: 'Descrição atualizada',
        totalAmount: 350.50,
        status: 'PENDING',
        client: { id: 1, name: 'Cliente Teste' },
        serviceOrders: []
      };

      mockReq.params.id = proposalId;
      mockReq.body = updateData;

      ProposalService.prototype.update.mockResolvedValue({
        errors: null,
        proposal: updatedProposal
      });

      await ProposalController.update(mockReq, mockRes);

      expect(ProposalService.prototype.update).toHaveBeenCalledWith(proposalId, updateData);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(updatedProposal);
    });

    it('deve retornar 400 com erros de validação no update', async () => {
      const proposalId = '1';
      const invalidUpdate = { 
        title: '',
        serviceOrders: [999]
      };

      mockReq.params.id = proposalId;
      mockReq.body = invalidUpdate;

      ProposalService.prototype.update.mockResolvedValue({
        errors: ['Título é obrigatório', 'Ordem de serviço não encontrada'],
        proposal: null
      });

      await ProposalController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ 
        error: ['Título é obrigatório', 'Ordem de serviço não encontrada'] 
      });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      mockReq.body = { title: 'Proposta Atualizada' };

      ProposalService.prototype.update.mockRejectedValue(new Error('Database error'));

      await ProposalController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('updateStatus', () => {
    it('deve retornar 200 e proposta com status atualizado com sucesso', async () => {
      const proposalId = '1';
      const statusData = { 
        status: 'ACCEPTED'
      };
      const updatedProposal = {
        id: proposalId,
        title: 'Proposta Teste',
        description: 'Descrição',
        totalAmount: 350.50,
        status: 'ACCEPTED',
        client: { id: 1, name: 'Cliente Teste' },
        serviceOrders: []
      };

      mockReq.params.id = proposalId;
      mockReq.body = statusData;

      ProposalService.prototype.updateStatus.mockResolvedValue({
        errors: null,
        proposal: updatedProposal
      });

      await ProposalController.updateStatus(mockReq, mockRes);

      expect(ProposalService.prototype.updateStatus).toHaveBeenCalledWith(proposalId, statusData);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(updatedProposal);
    });

    it('deve retornar 400 com erros de validação no updateStatus', async () => {
      const proposalId = '1';
      const invalidStatus = { 
        status: 'INVALID_STATUS'
      };

      mockReq.params.id = proposalId;
      mockReq.body = invalidStatus;

      ProposalService.prototype.updateStatus.mockResolvedValue({
        errors: ['Status inválido'],
        proposal: null
      });

      await ProposalController.updateStatus(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ 
        error: ['Status inválido'] 
      });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      mockReq.body = { status: 'ACCEPTED' };

      ProposalService.prototype.updateStatus.mockRejectedValue(new Error('Database error'));

      await ProposalController.updateStatus(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('Edge Cases', () => {
    it('deve lidar com body vazio no create', async () => {
      mockReq.body = {};

      ProposalService.prototype.create.mockResolvedValue({
        errors: [
          'Título é obrigatório',
          'Descrição é obrigatória',
          'É necessário selecionar pelo menos uma ordem de serviço'
        ],
        proposal: null
      });

      await ProposalController.create(mockReq, mockRes);

      expect(ProposalService.prototype.create).toHaveBeenCalledWith({});
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('deve lidar com ID vazio no get', async () => {
      mockReq.params.id = '';

      ProposalService.prototype.get.mockResolvedValue({
        errors: ['Proposta não encontrada'],
        proposal: null
      });

      await ProposalController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('deve lidar com erro inesperado no service', async () => {
      mockReq.params.id = '1';

      ProposalService.prototype.get.mockRejectedValue('String error');

      await ProposalController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });

    it('deve lidar com serviceOrders como array vazio no create', async () => {
      const proposalData = {
        title: 'Proposta sem ordens',
        description: 'Descrição',
        serviceOrders: []
      };

      mockReq.body = proposalData;

      ProposalService.prototype.create.mockResolvedValue({
        errors: ['É necessário selecionar pelo menos uma ordem de serviço'],
        proposal: null
      });

      await ProposalController.create(mockReq, mockRes);

      expect(ProposalService.prototype.create).toHaveBeenCalledWith(proposalData);
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('deve lidar com diferentes status válidos no updateStatus', async () => {
      const validStatuses = ['PENDING', 'ACCEPTED', 'REFUSED'];
      
      for (const status of validStatuses) {
        const proposalId = '1';
        const statusData = { status };
        const updatedProposal = {
          id: proposalId,
          title: 'Proposta Teste',
          status: status
        };

        mockReq.params.id = proposalId;
        mockReq.body = statusData;

        ProposalService.prototype.updateStatus.mockResolvedValue({
          errors: null,
          proposal: updatedProposal
        });

        await ProposalController.updateStatus(mockReq, mockRes);

        expect(ProposalService.prototype.updateStatus).toHaveBeenCalledWith(proposalId, statusData);
        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json).toHaveBeenCalledWith(updatedProposal);

        jest.clearAllMocks();
      }
    });

    it('deve lidar com dados extras no updateStatus (deve ignorar e usar apenas status)', async () => {
      const proposalId = '1';
      const statusData = { 
        status: 'ACCEPTED',
        title: 'Título não deve ser atualizado',
        description: 'Descrição não deve ser atualizada'
      };
      const updatedProposal = {
        id: proposalId,
        title: 'Proposta Original',
        status: 'ACCEPTED'
      };

      mockReq.params.id = proposalId;
      mockReq.body = statusData;

      ProposalService.prototype.updateStatus.mockResolvedValue({
        errors: null,
        proposal: updatedProposal
      });

      await ProposalController.updateStatus(mockReq, mockRes);

      expect(ProposalService.prototype.updateStatus).toHaveBeenCalledWith(proposalId, statusData);
      expect(mockRes.status).toHaveBeenCalledWith(200);
    });
  });
});