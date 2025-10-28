import { ProposalRepository } from '../../../../../src/contexts/workshop/proposal/infra/prisma/proposal.repository.js';
import { ServiceOrderRepository } from '../../../../../src/contexts/workshop/service_order/infra/prisma/service_order.repository.js';
import { MailService } from '../../../../../src/shared/infra/mail/mail.service.js';
import { Proposal } from '../../../../../src/contexts/workshop/proposal/domain/entities/proposal.entity';
import prisma from "../../../../../src/shared/infra/database/prisma.js";

jest.mock('../../../../../src/shared/infra/database/prisma.js', () => ({
  __esModule: true,
  default: {
    proposal: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
  },
}));

jest.mock('../../../../../src/contexts/workshop/service_order/infra/prisma/service_order.repository.js', () => ({
  ServiceOrderRepository: jest.fn().mockImplementation(() => ({
    findById: jest.fn(),
  })),
}));

jest.mock('../../../../../src/shared/infra/mail/mail.service.js', () => ({
  MailService: jest.fn().mockImplementation(() => ({
    send: jest.fn(),
  })),
}));

describe('ProposalRepository', () => {
  let proposalRepository;
  let prismaMock;
  let serviceOrderRepositoryMock;
  let mailServiceMock;

  beforeEach(() => {
    jest.clearAllMocks();
    
    prismaMock = prisma;
    serviceOrderRepositoryMock = {
      findById: jest.fn(),
    };
    
    mailServiceMock = {
      send: jest.fn(),
    };
    
    ServiceOrderRepository.mockImplementation(() => serviceOrderRepositoryMock);
    MailService.mockImplementation(() => mailServiceMock);
    
    proposalRepository = new ProposalRepository();
  });

  describe('create', () => {
    it('deve criar uma proposta com sucesso e calcular o totalAmount corretamente', async () => {
      const mockData = {
        title: 'Proposta de Serviço',
        description: 'Descrição da proposta',
        serviceOrders: [1, 2]
      };

      const mockServiceOrders = [
        {
          id: 1,
          vehicle: { clientId: 1 },
          services: [
            { service: { price: 100 } },
            { service: { price: 50 } }
          ]
        },
        {
          id: 2,
          vehicle: { clientId: 1 },
          services: [
            { service: { price: 200 } }
          ]
        }
      ];

      const mockProposal = {
        id: 1,
        title: 'Proposta de Serviço',
        description: 'Descrição da proposta',
        totalAmount: 350,
        client: {
          id: 1,
          user: {
            email: 'cliente@teste.com',
            name: 'Cliente Teste'
          }
        },
        serviceOrders: [
          { id: 1 },
          { id: 2 }
        ]
      };

      serviceOrderRepositoryMock.findById
        .mockResolvedValueOnce(mockServiceOrders[0])
        .mockResolvedValueOnce(mockServiceOrders[1]);

      prismaMock.proposal.create.mockResolvedValue(mockProposal);
      mailServiceMock.send.mockResolvedValue();

      const result = await proposalRepository.create(mockData);

      expect(ServiceOrderRepository).toHaveBeenCalledTimes(1);
      expect(serviceOrderRepositoryMock.findById).toHaveBeenCalledTimes(2);
      expect(serviceOrderRepositoryMock.findById).toHaveBeenCalledWith(1);
      expect(serviceOrderRepositoryMock.findById).toHaveBeenCalledWith(2);
      
      expect(prismaMock.proposal.create).toHaveBeenCalledWith({
        data: {
          title: 'Proposta de Serviço',
          description: 'Descrição da proposta',
          totalAmount: 350,
          client: {
            connect: { id: 1 }
          },
          serviceOrders: {
            connect: [{ id: 1 }, { id: 2 }]
          }
        },
        include: {
          client: {
            include: {
              user: true,
            },
          },
          serviceOrders: true
        },
      });

      expect(mailServiceMock.send).toHaveBeenCalledWith({
        to: 'cliente@teste.com',
        subject: 'Nova proposta criada: Proposta de Serviço',
        text: 'Olá Cliente Teste, sua proposta "Proposta de Serviço" foi criada com sucesso.'
      });

      expect(result).toBeInstanceOf(Proposal);
    });

    it('deve lidar com serviços sem preço corretamente', async () => {
      const mockData = {
        title: 'Proposta com serviços sem preço',
        serviceOrders: [1]
      };

      const mockServiceOrder = {
        id: 1,
        vehicle: { clientId: 1 },
        services: [
          { service: { price: null } },
          { service: { price: undefined } },
          { service: {} }
        ]
      };

      const mockProposal = {
        id: 1,
        title: 'Proposta com serviços sem preço',
        totalAmount: 0,
        client: { id: 1, user: null },
        serviceOrders: []
      };

      serviceOrderRepositoryMock.findById.mockResolvedValue(mockServiceOrder);
      prismaMock.proposal.create.mockResolvedValue(mockProposal);

      const result = await proposalRepository.create(mockData);

      expect(prismaMock.proposal.create).toHaveBeenCalledWith({
        data: {
          title: 'Proposta com serviços sem preço',
          description: undefined,
          totalAmount: 0,
          client: {
            connect: { id: 1 }
          },
          serviceOrders: {
            connect: [{ id: 1 }]
          }
        },
        include: {
          client: {
            include: {
              user: true,
            },
          },
          serviceOrders: true
        },
      });

      expect(result).toBeInstanceOf(Proposal);
    });

    it('deve não enviar email quando cliente não tiver email', async () => {
      const mockData = {
        title: 'Proposta sem email',
        serviceOrders: [1]
      };

      const mockServiceOrder = {
        id: 1,
        vehicle: { clientId: 1 },
        services: [{ service: { price: 100 } }]
      };

      const mockProposal = {
        id: 1,
        title: 'Proposta sem email',
        totalAmount: 100,
        client: { id: 1, user: null },
        serviceOrders: []
      };

      serviceOrderRepositoryMock.findById.mockResolvedValue(mockServiceOrder);
      prismaMock.proposal.create.mockResolvedValue(mockProposal);

      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      const result = await proposalRepository.create(mockData);

      expect(mailServiceMock.send).not.toHaveBeenCalled();
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        '⚠️ Nenhum e-mail encontrado para o cliente da proposta:',
        1
      );

      consoleWarnSpy.mockRestore();
      expect(result).toBeInstanceOf(Proposal);
    });
  });

  describe('createByCondition', () => {
    it('deve criar uma proposta usando createByCondition', async () => {
      const condition = {
        title: 'Proposta Condicional',
        description: 'Descrição condicional',
        totalAmount: 500,
        clientId: 1
      };

      const mockProposal = {
        id: 1,
        ...condition
      };

      prismaMock.proposal.create.mockResolvedValue(mockProposal);

      const result = await proposalRepository.createByCondition(condition);

      expect(prismaMock.proposal.create).toHaveBeenCalledWith({
        data: condition
      });

      expect(result).toBeInstanceOf(Proposal);
      expect(result.id).toBe(1);
      expect(result.title).toBe('Proposta Condicional');
    });
  });

  describe('findById', () => {
    it('deve retornar uma proposta quando encontrada', async () => {
      const mockProposal = {
        id: 1,
        title: 'Proposta Existente',
        client: { id: 1 },
        serviceOrders: [{ id: 1 }]
      };

      prismaMock.proposal.findUnique.mockResolvedValue(mockProposal);

      const result = await proposalRepository.findById(1);

      expect(prismaMock.proposal.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: {
          client: true,
          serviceOrders: true
        }
      });

      expect(result).toBeInstanceOf(Proposal);
      expect(result.id).toBe(1);
    });

    it('deve retornar null quando proposta não for encontrada', async () => {
      prismaMock.proposal.findUnique.mockResolvedValue(null);

      const result = await proposalRepository.findById(999);

      expect(prismaMock.proposal.findUnique).toHaveBeenCalledWith({
        where: { id: 999 },
        include: {
          client: true,
          serviceOrders: true
        }
      });

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('deve retornar todas as propostas', async () => {
      const mockProposals = [
        { id: 1, title: 'Proposta 1', client: {}, serviceOrders: [] },
        { id: 2, title: 'Proposta 2', client: {}, serviceOrders: [] }
      ];

      prismaMock.proposal.findMany.mockResolvedValue(mockProposals);

      const result = await proposalRepository.findAll();

      expect(prismaMock.proposal.findMany).toHaveBeenCalledWith({
        include: {
          client: true,
          serviceOrders: true
        }
      });

      expect(result).toHaveLength(2);
      result.forEach(proposal => {
        expect(proposal).toBeInstanceOf(Proposal);
      });
    });

    it('deve retornar array vazio quando não houver propostas', async () => {
      prismaMock.proposal.findMany.mockResolvedValue([]);

      const result = await proposalRepository.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('update', () => {
    it('deve atualizar uma proposta sem modificar serviceOrders', async () => {
      const updateData = {
        title: 'Proposta Atualizada',
        description: 'Descrição atualizada'
      };

      const mockUpdatedProposal = {
        id: 1,
        ...updateData,
        client: { id: 1 },
        serviceOrders: []
      };

      prismaMock.proposal.update.mockResolvedValue(mockUpdatedProposal);

      const result = await proposalRepository.update(1, updateData);

      expect(prismaMock.proposal.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: updateData,
        include: { serviceOrders: true, client: true }
      });

      expect(result).toBeInstanceOf(Proposal);
      expect(result.title).toBe('Proposta Atualizada');
    });

    it('deve atualizar serviceOrders adicionando e removendo ordens de serviço', async () => {
      const currentServiceOrders = [
        { id: 1 },
        { id: 2 }
      ];

      const updateData = {
        title: 'Proposta Atualizada',
        serviceOrders: [2, 3]
      };

      const mockCurrentProposal = {
        id: 1,
        serviceOrders: currentServiceOrders
      };

      const mockUpdatedProposal = {
        id: 1,
        title: 'Proposta Atualizada',
        client: { id: 1 },
        serviceOrders: [{ id: 2 }, { id: 3 }]
      };

      prismaMock.proposal.findUnique.mockResolvedValue(mockCurrentProposal);
      prismaMock.proposal.update
        .mockResolvedValueOnce()
        .mockResolvedValueOnce()
        .mockResolvedValueOnce(mockUpdatedProposal);

      const result = await proposalRepository.update(1, updateData);

      expect(prismaMock.proposal.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: { serviceOrders: true }
      });

      expect(prismaMock.proposal.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          serviceOrders: {
            connect: [{ id: 3 }]
          }
        }
      });

      expect(prismaMock.proposal.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          serviceOrders: {
            disconnect: [{ id: 1 }]
          }
        }
      });

      expect(prismaMock.proposal.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { title: 'Proposta Atualizada' },
        include: { serviceOrders: true, client: true }
      });

      expect(result).toBeInstanceOf(Proposal);
    });

    it('deve lidar com serviceOrders vazios no update', async () => {
      const currentServiceOrders = [{ id: 1 }];
      const updateData = {
        serviceOrders: []
      };

      const mockCurrentProposal = {
        id: 1,
        serviceOrders: currentServiceOrders
      };

      const mockUpdatedProposal = {
        id: 1,
        serviceOrders: [],
        client: { id: 1 }
      };

      prismaMock.proposal.findUnique.mockResolvedValue(mockCurrentProposal);
      prismaMock.proposal.update.mockResolvedValue(mockUpdatedProposal);

      const result = await proposalRepository.update(1, updateData);

      expect(prismaMock.proposal.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          serviceOrders: {
            disconnect: [{ id: 1 }]
          }
        }
      });

      expect(result).toBeInstanceOf(Proposal);
    });

    it('deve lidar com serviceOrders iguais aos atuais', async () => {
      const currentServiceOrders = [{ id: 1 }, { id: 2 }];
      const updateData = {
        serviceOrders: [1, 2]
      };

      const mockCurrentProposal = {
        id: 1,
        serviceOrders: currentServiceOrders
      };

      const mockUpdatedProposal = {
        id: 1,
        serviceOrders: currentServiceOrders,
        client: { id: 1 }
      };

      prismaMock.proposal.findUnique.mockResolvedValue(mockCurrentProposal);
      prismaMock.proposal.update.mockResolvedValue(mockUpdatedProposal);

      const result = await proposalRepository.update(1, updateData);

      expect(prismaMock.proposal.update).toHaveBeenCalledTimes(1);
      expect(prismaMock.proposal.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {},
        include: { serviceOrders: true, client: true }
      });

      expect(result).toBeInstanceOf(Proposal);
    });
  });

  describe('sendMail', () => {
    it('deve enviar email corretamente usando o mailService da instância', async () => {
      const proposal = {
        id: 1,
        title: 'Proposta Teste',
        client: {
          user: {
            email: 'teste@example.com',
            name: 'Usuário Teste'
          }
        }
      };

      mailServiceMock.send.mockResolvedValue();

      await proposalRepository.sendMail(proposal);

      expect(mailServiceMock.send).toHaveBeenCalledWith({
        to: 'teste@example.com',
        subject: 'Nova proposta criada: Proposta Teste',
        text: 'Olá Usuário Teste, sua proposta "Proposta Teste" foi criada com sucesso.'
      });
    });

    it('deve não enviar email quando não houver email do cliente', async () => {
      const proposal = {
        id: 1,
        title: 'Proposta Sem Email',
        client: {
          user: null
        }
      };

      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      await proposalRepository.sendMail(proposal);

      expect(mailServiceMock.send).not.toHaveBeenCalled();
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        '⚠️ Nenhum e-mail encontrado para o cliente da proposta:',
        1
      );

      consoleWarnSpy.mockRestore();
    });
  });

  describe('Constructor', () => {
    it('deve inicializar o mailService no constructor', () => {
      expect(proposalRepository.mailService).toBeDefined();
      expect(proposalRepository.mailService).toBe(mailServiceMock);
    });

    it('deve criar uma nova instância de MailService no constructor', () => {
      expect(MailService).toHaveBeenCalledTimes(1);
    });
  });
});