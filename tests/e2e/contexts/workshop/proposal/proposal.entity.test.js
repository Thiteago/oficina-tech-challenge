
import { Proposal } from '../../../../../src/contexts/workshop/proposal/domain/entities/proposal.entity';
import { PROPOSAL_STATUS } from '../../../../../src/contexts/workshop/proposal//domain/constants/proposal.constants';

describe('Proposal Entity', () => {
  describe('PROPOSAL_STATUS', () => {
    it('deve conter os status corretos', () => {
      expect(PROPOSAL_STATUS).toEqual(['PENDING', 'ACCEPTED', 'REFUSED']);
    });

    it('deve ter exatamente 3 status definidos', () => {
      expect(PROPOSAL_STATUS).toHaveLength(3);
    });
  });

  describe('Proposal Class', () => {
    describe('Construtor', () => {
      it('deve criar uma instância vazia quando nenhum dado for fornecido', () => {
        const proposal = new Proposal();
        
        expect(proposal.id).toBeUndefined();
        expect(proposal.title).toBeUndefined();
        expect(proposal.description).toBeUndefined();
        expect(proposal.totalAmount).toBeUndefined();
        expect(proposal.status).toBeUndefined();
        expect(proposal.createdAt).toBeUndefined();
        expect(proposal.updatedAt).toBeUndefined();
        expect(proposal.client).toBeUndefined();
        expect(proposal.clientId).toBeUndefined();
        expect(proposal.serviceOrders).toBeUndefined();
      });

      it('deve criar uma instância com todos os dados fornecidos', () => {
        const mockData = {
          id: 1,
          title: 'Proposta de Serviço',
          description: 'Descrição detalhada da proposta',
          totalAmount: 1500.50,
          status: 'PENDING',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-02'),
          client: { id: 1, name: 'Cliente Teste' },
          clientId: 1,
          serviceOrders: [
            { id: 1, description: 'Ordem 1' },
            { id: 2, description: 'Ordem 2' }
          ]
        };

        const proposal = new Proposal(mockData);

        expect(proposal.id).toBe(1);
        expect(proposal.title).toBe('Proposta de Serviço');
        expect(proposal.description).toBe('Descrição detalhada da proposta');
        expect(proposal.totalAmount).toBe(1500.50);
        expect(proposal.status).toBe('PENDING');
        expect(proposal.createdAt).toEqual(new Date('2024-01-01'));
        expect(proposal.updatedAt).toEqual(new Date('2024-01-02'));
        expect(proposal.client).toEqual({ id: 1, name: 'Cliente Teste' });
        expect(proposal.clientId).toBe(1);
        expect(proposal.serviceOrders).toEqual([
          { id: 1, description: 'Ordem 1' },
          { id: 2, description: 'Ordem 2' }
        ]);
      });

      it('deve criar uma instância com dados parciais', () => {
        const mockData = {
          id: 1,
          title: 'Proposta Simples',
          totalAmount: 500
        };

        const proposal = new Proposal(mockData);

        expect(proposal.id).toBe(1);
        expect(proposal.title).toBe('Proposta Simples');
        expect(proposal.totalAmount).toBe(500);
        expect(proposal.description).toBeUndefined();
        expect(proposal.status).toBeUndefined();
        expect(proposal.client).toBeUndefined();
        expect(proposal.serviceOrders).toBeUndefined();
      });

      it('deve criar uma instância com valores nulos', () => {
        const mockData = {
          id: null,
          title: null,
          description: null,
          totalAmount: null,
          status: null,
          createdAt: null,
          updatedAt: null,
          client: null,
          clientId: null,
          serviceOrders: null
        };

        const proposal = new Proposal(mockData);

        expect(proposal.id).toBeNull();
        expect(proposal.title).toBeNull();
        expect(proposal.description).toBeNull();
        expect(proposal.totalAmount).toBeNull();
        expect(proposal.status).toBeNull();
        expect(proposal.createdAt).toBeNull();
        expect(proposal.updatedAt).toBeNull();
        expect(proposal.client).toBeNull();
        expect(proposal.clientId).toBeNull();
        expect(proposal.serviceOrders).toBeNull();
      });
    });

    describe('Método isFinished', () => {
      it('deve retornar true quando status for ACCEPTED', () => {
        const proposal = new Proposal({ status: 'ACCEPTED' });
        
        expect(proposal.isFinished()).toBe(true);
      });

      it('deve retornar true quando status for REFUSED', () => {
        const proposal = new Proposal({ status: 'REFUSED' });
        
        expect(proposal.isFinished()).toBe(true);
      });

      it('deve retornar false quando status for PENDING', () => {
        const proposal = new Proposal({ status: 'PENDING' });
        
        expect(proposal.isFinished()).toBe(false);
      });

      it('deve retornar false quando status for undefined', () => {
        const proposal = new Proposal();
        
        expect(proposal.isFinished()).toBe(false);
      });

      it('deve retornar false quando status for null', () => {
        const proposal = new Proposal({ status: null });
        
        expect(proposal.isFinished()).toBe(false);
      });

      it('deve retornar false quando status for um valor não finalizado', () => {
        const proposal = new Proposal({ status: 'IN_PROGRESS' });
        
        expect(proposal.isFinished()).toBe(false);
      });

      it('deve retornar false quando status for uma string vazia', () => {
        const proposal = new Proposal({ status: '' });
        
        expect(proposal.isFinished()).toBe(false);
      });
    });

    describe('Integração com PROPOSAL_STATUS', () => {
      it('deve considerar ACCEPTED e REFUSED como status finalizados', () => {
        const acceptedProposal = new Proposal({ status: 'ACCEPTED' });
        const refusedProposal = new Proposal({ status: 'REFUSED' });
        
        expect(acceptedProposal.isFinished()).toBe(true);
        expect(refusedProposal.isFinished()).toBe(true);
      });

      it('deve considerar PENDING como status não finalizado', () => {
        const pendingProposal = new Proposal({ status: 'PENDING' });
        
        expect(pendingProposal.isFinished()).toBe(false);
      });

      it('todos os status definidos na constante devem ser testados', () => {
        PROPOSAL_STATUS.forEach(status => {
          const proposal = new Proposal({ status });
          const expectedFinished = status === 'ACCEPTED' || status === 'REFUSED';
          
          expect(proposal.isFinished()).toBe(expectedFinished);
        });
      });
    });

    describe('Validação de Tipos', () => {
      it('deve aceitar number para id e totalAmount', () => {
        const proposal = new Proposal({
          id: 123,
          totalAmount: 999.99
        });

        expect(typeof proposal.id).toBe('number');
        expect(typeof proposal.totalAmount).toBe('number');
      });

      it('deve aceitar string para title e description', () => {
        const proposal = new Proposal({
          title: 'Título da Proposta',
          description: 'Descrição da proposta'
        });

        expect(typeof proposal.title).toBe('string');
        expect(typeof proposal.description).toBe('string');
      });

      it('deve aceitar Date para createdAt e updatedAt', () => {
        const now = new Date();
        const proposal = new Proposal({
          createdAt: now,
          updatedAt: now
        });

        expect(proposal.createdAt).toBeInstanceOf(Date);
        expect(proposal.updatedAt).toBeInstanceOf(Date);
      });

      it('deve aceitar object para client', () => {
        const client = { id: 1, name: 'Cliente' };
        const proposal = new Proposal({ client });

        expect(typeof proposal.client).toBe('object');
        expect(proposal.client).toEqual(client);
      });

      it('deve aceitar array para serviceOrders', () => {
        const serviceOrders = [{ id: 1 }, { id: 2 }];
        const proposal = new Proposal({ serviceOrders });

        expect(Array.isArray(proposal.serviceOrders)).toBe(true);
        expect(proposal.serviceOrders).toHaveLength(2);
      });
    });

    describe('Casos Específicos de Negócio', () => {
      it('deve permitir proposta sem serviceOrders', () => {
        const proposal = new Proposal({
          id: 1,
          title: 'Proposta sem ordens de serviço',
          serviceOrders: undefined
        });

        expect(proposal.serviceOrders).toBeUndefined();
        expect(proposal.isFinished()).toBe(false);
      });

      it('deve permitir proposta com serviceOrders vazio', () => {
        const proposal = new Proposal({
          id: 1,
          title: 'Proposta com ordens vazias',
          serviceOrders: []
        });

        expect(proposal.serviceOrders).toEqual([]);
        expect(proposal.serviceOrders).toHaveLength(0);
      });

      it('deve calcular corretamente se está finalizada em diferentes cenários', () => {
        const testCases = [
          { status: 'ACCEPTED', expected: true, description: 'deve estar finalizada quando ACCEPTED' },
          { status: 'REFUSED', expected: true, description: 'deve estar finalizada quando REFUSED' },
          { status: 'PENDING', expected: false, description: 'não deve estar finalizada quando PENDING' },
          { status: undefined, expected: false, description: 'não deve estar finalizada quando status undefined' },
          { status: null, expected: false, description: 'não deve estar finalizada quando status null' },
          { status: '', expected: false, description: 'não deve estar finalizada quando status string vazia' },
          { status: 'ANY_OTHER_STATUS', expected: false, description: 'não deve estar finalizada quando status desconhecido' }
        ];

        testCases.forEach(({ status, expected, description }) => {
          const proposal = new Proposal({ status });
          expect(proposal.isFinished()).toBe(expected);
        });
      });
    });
  });
});