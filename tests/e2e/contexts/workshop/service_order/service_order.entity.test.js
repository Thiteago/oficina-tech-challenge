import { ServiceOrder } from '../../../../../src/contexts/workshop/service_order/domain/entities/service_order.entity.js';
import { finishedStatuses } from '../../../../../src/contexts/workshop/service_order/domain/constants/service_order.constants.js';

jest.mock('../../../../../src/contexts/workshop/service_order/domain/constants/service_order.constants.js', () => ({
  finishedStatuses: ['FINISHED', 'DELIVERED', 'CANCELLED'],
  validStatuses: ['RECEIVED', 'IN_DIAGNOSIS', 'WAITING_APPROVAL', 'IN_PROGRESS'],
}));

describe('ServiceOrder Entity', () => {
  describe('Constructor', () => {
    it('deve criar uma instância de ServiceOrder com todos os campos', () => {
      const mockDate = new Date();
      const mockProposal = { id: 1, value: 500.00 };
      const mockServices = [
        { id: 1, name: 'Troca de Óleo', price: 150.50 },
        { id: 2, name: 'Alinhamento', price: 80.00 }
      ];
      const mockMechanic = { id: 1, name: 'João Mecânico' };
      const mockVehicle = { id: 1, licensePlate: 'ABC1234' };

      const serviceOrderData = {
        id: 1,
        description: 'Ordem de serviço para troca de óleo e alinhamento',
        status: 'IN_PROGRESS',
        createdAt: mockDate,
        updatedAt: mockDate,
        deletedAt: null,
        proposal: mockProposal,
        services: mockServices,
        mechanic: mockMechanic,
        vehicle: mockVehicle
      };

      const serviceOrder = new ServiceOrder(serviceOrderData);

      expect(serviceOrder.id).toBe(1);
      expect(serviceOrder.description).toBe('Ordem de serviço para troca de óleo e alinhamento');
      expect(serviceOrder.status).toBe('IN_PROGRESS');
      expect(serviceOrder.createdAt).toBe(mockDate);
      expect(serviceOrder.updatedAt).toBe(mockDate);
      expect(serviceOrder.deletedAt).toBeNull();
      expect(serviceOrder.proposal).toEqual(mockProposal);
      expect(serviceOrder.services).toEqual(mockServices);
      expect(serviceOrder.mechanic).toEqual(mockMechanic);
      expect(serviceOrder.vehicle).toEqual(mockVehicle);
    });

    it('deve criar uma instância de ServiceOrder com dados mínimos', () => {
      const serviceOrderData = {
        id: 1,
        description: 'Descrição básica',
        status: 'RECEIVED'
      };

      const serviceOrder = new ServiceOrder(serviceOrderData);

      expect(serviceOrder.id).toBe(1);
      expect(serviceOrder.description).toBe('Descrição básica');
      expect(serviceOrder.status).toBe('RECEIVED');
      expect(serviceOrder.createdAt).toBeUndefined();
      expect(serviceOrder.updatedAt).toBeUndefined();
      expect(serviceOrder.deletedAt).toBeUndefined();
      expect(serviceOrder.proposal).toBeUndefined();
      expect(serviceOrder.services).toEqual([]);
      expect(serviceOrder.mechanic).toBeUndefined();
      expect(serviceOrder.vehicle).toBeUndefined();
    });

    it('deve inicializar services como array vazio quando não fornecido', () => {
      const serviceOrderData = {
        id: 1,
        description: 'Ordem sem serviços',
        status: 'RECEIVED'
      };

      const serviceOrder = new ServiceOrder(serviceOrderData);

      expect(serviceOrder.services).toEqual([]);
      expect(Array.isArray(serviceOrder.services)).toBe(true);
    });

    it('deve aceitar services como array vazio', () => {
      const serviceOrderData = {
        id: 1,
        description: 'Ordem sem serviços',
        status: 'RECEIVED',
        services: []
      };

      const serviceOrder = new ServiceOrder(serviceOrderData);

      expect(serviceOrder.services).toEqual([]);
    });

    it('deve aceitar services com valores nulos', () => {
      const serviceOrderData = {
        id: 1,
        description: 'Ordem sem serviços',
        status: 'RECEIVED',
        services: null
      };

      const serviceOrder = new ServiceOrder(serviceOrderData);

      expect(serviceOrder.services).toEqual([]);
    });

    it('deve aceitar services com valores undefined', () => {
      const serviceOrderData = {
        id: 1,
        description: 'Ordem sem serviços',
        status: 'RECEIVED',
        services: undefined
      };

      const serviceOrder = new ServiceOrder(serviceOrderData);

      expect(serviceOrder.services).toEqual([]);
    });

    it('deve manter services quando fornecido', () => {
      const mockServices = [
        { id: 1, name: 'Troca de Óleo' },
        { id: 2, name: 'Alinhamento' }
      ];

      const serviceOrderData = {
        id: 1,
        description: 'Ordem com serviços',
        status: 'RECEIVED',
        services: mockServices
      };

      const serviceOrder = new ServiceOrder(serviceOrderData);

      expect(serviceOrder.services).toEqual(mockServices);
      expect(serviceOrder.services).toHaveLength(2);
    });
  });

  describe('Método isFinished', () => {
    it('deve retornar true para status FINISHED', () => {
      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem finalizada',
        status: 'FINISHED'
      });

      expect(serviceOrder.isFinished()).toBe(true);
    });

    it('deve retornar true para status DELIVERED', () => {
      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem entregue',
        status: 'DELIVERED'
      });

      expect(serviceOrder.isFinished()).toBe(true);
    });

    it('deve retornar true para status CANCELLED', () => {
      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem cancelada',
        status: 'CANCELLED'
      });

      expect(serviceOrder.isFinished()).toBe(true);
    });

    it('deve retornar false para status RECEIVED', () => {
      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem recebida',
        status: 'RECEIVED'
      });

      expect(serviceOrder.isFinished()).toBe(false);
    });

    it('deve retornar false para status IN_DIAGNOSIS', () => {
      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem em diagnóstico',
        status: 'IN_DIAGNOSIS'
      });

      expect(serviceOrder.isFinished()).toBe(false);
    });

    it('deve retornar false para status WAITING_APPROVAL', () => {
      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem aguardando aprovação',
        status: 'WAITING_APPROVAL'
      });

      expect(serviceOrder.isFinished()).toBe(false);
    });

    it('deve retornar false para status IN_PROGRESS', () => {
      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem em andamento',
        status: 'IN_PROGRESS'
      });

      expect(serviceOrder.isFinished()).toBe(false);
    });

    it('deve retornar false para status desconhecido', () => {
      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem com status desconhecido',
        status: 'UNKNOWN_STATUS'
      });

      expect(serviceOrder.isFinished()).toBe(false);
    });

    it('deve retornar false quando status é undefined', () => {
      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem sem status'
      });

      expect(serviceOrder.isFinished()).toBe(false);
    });

    it('deve retornar false quando status é null', () => {
      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem com status nulo',
        status: null
      });

      expect(serviceOrder.isFinished()).toBe(false);
    });

    it('deve retornar false quando status é string vazia', () => {
      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem com status vazio',
        status: ''
      });

      expect(serviceOrder.isFinished()).toBe(false);
    });
  });

  describe('Validações de Tipo', () => {
    it('deve aceitar diferentes tipos de ID', () => {
      const stringIdOrder = new ServiceOrder({ id: '1', description: 'Ordem 1', status: 'RECEIVED' });
      const numberIdOrder = new ServiceOrder({ id: 1, description: 'Ordem 1', status: 'RECEIVED' });

      expect(stringIdOrder.id).toBe('1');
      expect(numberIdOrder.id).toBe(1);
    });

    it('deve aceitar datas como string ou Date', () => {
      const dateString = '2023-01-01T00:00:00.000Z';
      const dateObject = new Date(dateString);

      const orderWithString = new ServiceOrder({
        id: 1,
        description: 'Ordem',
        status: 'RECEIVED',
        createdAt: dateString,
        updatedAt: dateString
      });

      const orderWithDate = new ServiceOrder({
        id: 1,
        description: 'Ordem',
        status: 'RECEIVED',
        createdAt: dateObject,
        updatedAt: dateObject
      });

      expect(orderWithString.createdAt).toBe(dateString);
      expect(orderWithDate.createdAt).toBe(dateObject);
    });

    it('deve aceitar diferentes valores para deletedAt', () => {
      const activeOrder = new ServiceOrder({ id: 1, description: 'Ativa', status: 'RECEIVED', deletedAt: null });
      const deletedOrder = new ServiceOrder({ id: 2, description: 'Deletada', status: 'RECEIVED', deletedAt: new Date() });
      const undefinedDeletedOrder = new ServiceOrder({ id: 3, description: 'Sem deletedAt', status: 'RECEIVED' });

      expect(activeOrder.deletedAt).toBeNull();
      expect(deletedOrder.deletedAt).toBeInstanceOf(Date);
      expect(undefinedDeletedOrder.deletedAt).toBeUndefined();
    });
  });

  describe('Comportamento de Arrays', () => {
    it('deve permitir modificação do array services (por ser referência)', () => {
      const initialServices = [{ id: 1, name: 'Serviço 1' }];
      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem Teste',
        status: 'RECEIVED',
        services: initialServices
      });

      serviceOrder.services.push({ id: 2, name: 'Serviço 2' });

      expect(serviceOrder.services).toHaveLength(2);
      expect(serviceOrder.services[1]).toEqual({ id: 2, name: 'Serviço 2' });
    });
  });

  describe('Casos Especiais', () => {
    it('deve lidar com objeto vazio', () => {
      const serviceOrder = new ServiceOrder({});

      expect(serviceOrder.id).toBeUndefined();
      expect(serviceOrder.description).toBeUndefined();
      expect(serviceOrder.status).toBeUndefined();
      expect(serviceOrder.createdAt).toBeUndefined();
      expect(serviceOrder.updatedAt).toBeUndefined();
      expect(serviceOrder.deletedAt).toBeUndefined();
      expect(serviceOrder.proposal).toBeUndefined();
      expect(serviceOrder.services).toEqual([]);
      expect(serviceOrder.mechanic).toBeUndefined();
      expect(serviceOrder.vehicle).toBeUndefined();
    });

    it('deve lidar com undefined como parâmetro', () => {
      const serviceOrder = new ServiceOrder(undefined);

      expect(serviceOrder.id).toBeUndefined();
      expect(serviceOrder.description).toBeUndefined();
      expect(serviceOrder.status).toBeUndefined();
      expect(serviceOrder.createdAt).toBeUndefined();
      expect(serviceOrder.updatedAt).toBeUndefined();
      expect(serviceOrder.deletedAt).toBeUndefined();
      expect(serviceOrder.proposal).toBeUndefined();
      expect(serviceOrder.services).toEqual([]);
      expect(serviceOrder.mechanic).toBeUndefined();
      expect(serviceOrder.vehicle).toBeUndefined();
    });

    it('deve lidar com null como parâmetro', () => {
      const serviceOrder = new ServiceOrder();

      expect(serviceOrder.id).toBeUndefined();
      expect(serviceOrder.description).toBeUndefined();
      expect(serviceOrder.status).toBeUndefined();
      expect(serviceOrder.createdAt).toBeUndefined();
      expect(serviceOrder.updatedAt).toBeUndefined();
      expect(serviceOrder.deletedAt).toBeUndefined();
      expect(serviceOrder.proposal).toBeUndefined();
      expect(serviceOrder.services).toEqual([]);
      expect(serviceOrder.mechanic).toBeUndefined();
      expect(serviceOrder.vehicle).toBeUndefined();
    });

    it('deve lidar com propriedades extras no objeto de entrada', () => {
      const serviceOrderData = {
        id: 1,
        description: 'Ordem Teste',
        status: 'RECEIVED',
        extraProperty: 'valor_extra',
        anotherProperty: 123
      };

      const serviceOrder = new ServiceOrder(serviceOrderData);

      expect(serviceOrder.id).toBe(1);
      expect(serviceOrder.description).toBe('Ordem Teste');
      expect(serviceOrder.status).toBe('RECEIVED');
      expect(serviceOrder.extraProperty).toBeUndefined();
      expect(serviceOrder.anotherProperty).toBeUndefined();
    });

    it('deve lidar com strings longas para description', () => {
      const longDescription = 'A'.repeat(1000);

      const serviceOrder = new ServiceOrder({
        id: 1,
        description: longDescription,
        status: 'RECEIVED'
      });

      expect(serviceOrder.description).toBe(longDescription);
      expect(serviceOrder.description.length).toBe(1000);
    });
  });

  describe('Relações com Outras Entidades', () => {
    it('deve manter referência ao proposal complexo', () => {
      const mockProposal = {
        id: 1,
        value: 500.00,
        status: 'APPROVED',
        client: { id: 1, name: 'Cliente Teste' },
        items: [
          { id: 1, serviceId: 1, quantity: 1, price: 150.50 },
          { id: 2, serviceId: 2, quantity: 1, price: 80.00 }
        ]
      };

      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem Complexa',
        status: 'WAITING_APPROVAL',
        proposal: mockProposal
      });

      expect(serviceOrder.proposal.id).toBe(1);
      expect(serviceOrder.proposal.value).toBe(500.00);
      expect(serviceOrder.proposal.status).toBe('APPROVED');
      expect(serviceOrder.proposal.client.name).toBe('Cliente Teste');
      expect(serviceOrder.proposal.items).toHaveLength(2);
    });

    it('deve manter referência ao mechanic complexo', () => {
      const mockMechanic = {
        id: 1,
        userId: 1,
        user: {
          id: 1,
          name: 'João Mecânico',
          email: 'joao@oficina.com',
          role: 'MECHANIC'
        },
        specialization: 'Motor',
        experience: 5
      };

      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem Complexa',
        status: 'IN_PROGRESS',
        mechanic: mockMechanic
      });

      expect(serviceOrder.mechanic.id).toBe(1);
      expect(serviceOrder.mechanic.user.name).toBe('João Mecânico');
      expect(serviceOrder.mechanic.user.role).toBe('MECHANIC');
      expect(serviceOrder.mechanic.specialization).toBe('Motor');
    });

    it('deve manter referência ao vehicle complexo', () => {
      const mockVehicle = {
        id: 1,
        licensePlate: 'ABC1234',
        make: 'Toyota',
        model: 'Corolla',
        year: 2022,
        client: { id: 1, name: 'Cliente Veículo' }
      };

      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem Complexa',
        status: 'RECEIVED',
        vehicle: mockVehicle
      });

      expect(serviceOrder.vehicle.id).toBe(1);
      expect(serviceOrder.vehicle.licensePlate).toBe('ABC1234');
      expect(serviceOrder.vehicle.make).toBe('Toyota');
      expect(serviceOrder.vehicle.model).toBe('Corolla');
      expect(serviceOrder.vehicle.client.name).toBe('Cliente Veículo');
    });

    it('deve manter referência a services complexos', () => {
      const mockServices = [
        {
          id: 1,
          name: 'Troca de Óleo Complexa',
          description: 'Troca completa de óleo do motor com filtro',
          price: 150.50,
          serviceResources: [
            { id: 1, resourceId: 1, quantity: 1, resource: { id: 1, name: 'Óleo' } },
            { id: 2, resourceId: 2, quantity: 1, resource: { id: 2, name: 'Filtro' } }
          ]
        }
      ];

      const serviceOrder = new ServiceOrder({
        id: 1,
        description: 'Ordem Complexa',
        status: 'RECEIVED',
        services: mockServices
      });

      expect(serviceOrder.services[0].id).toBe(1);
      expect(serviceOrder.services[0].name).toBe('Troca de Óleo Complexa');
      expect(serviceOrder.services[0].price).toBe(150.50);
      expect(serviceOrder.services[0].serviceResources).toHaveLength(2);
      expect(serviceOrder.services[0].serviceResources[0].resource.name).toBe('Óleo');
    });
  });
});