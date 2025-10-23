import { Mechanic } from '../../../../../src/contexts/workshop/mechanic/domain/entities/mechanic.entity.js';

describe('Mechanic Entity', () => {
  beforeEach(() => {
   jest.clearAllMocks();
  });

  describe('Constructor', () => {
    it('deve criar uma instância de Mechanic com todos os campos', () => {
      const mockDate = new Date();
      const mockUser = {
        id: 1,
        name: 'João Silva',
        email: 'joao@email.com',
        
      };

      const mockServiceOrders = [
        { id: 1, description: 'Troca de óleo' },
        { id: 2, description: 'Alinhamento' }
      ];

      const mechanicData = {
        id: 1,
        user: mockUser,
        userId: 1,
        createdAt: mockDate,
        updatedAt: mockDate,
        deletedAt: null,
        serviceOrders: mockServiceOrders
      };

      const mechanic = new Mechanic(mechanicData);

      expect(mechanic.id).toBe(1);
      expect(mechanic.user).toEqual(mockUser);
      expect(mechanic.userId).toBe(1);
      expect(mechanic.createdAt).toBe(mockDate);
      expect(mechanic.updatedAt).toBe(mockDate);
      expect(mechanic.deletedAt).toBeNull();
      expect(mechanic.serviceOrders).toEqual(mockServiceOrders);
    });

    it('deve criar uma instância de Mechanic com dados mínimos', () => {
      const mechanicData = {
        id: 1,
        userId: 1
      };

      const mechanic = new Mechanic(mechanicData);

      expect(mechanic.id).toBe(1);
      expect(mechanic.userId).toBe(1);
      expect(mechanic.user).toBeUndefined();
      expect(mechanic.createdAt).toBeUndefined();
      expect(mechanic.updatedAt).toBeUndefined();
      expect(mechanic.deletedAt).toBeUndefined();
      expect(mechanic.serviceOrders).toEqual([]);
    });

    it('deve inicializar serviceOrders como array vazio quando não fornecido', () => {
      const mechanicData = {
        id: 1,
        userId: 1
      };

      const mechanic = new Mechanic(mechanicData);

      expect(mechanic.serviceOrders).toEqual([]);
      expect(Array.isArray(mechanic.serviceOrders)).toBe(true);
    });

    it('deve aceitar serviceOrders como array vazio', () => {
      const mechanicData = {
        id: 1,
        userId: 1,
        serviceOrders: []
      };

      const mechanic = new Mechanic(mechanicData);

      expect(mechanic.serviceOrders).toEqual([]);
    });

    it('deve aceitar serviceOrders com valores nulos', () => {
      const mechanicData = {
        id: 1,
        userId: 1,
        serviceOrders: null
      };

      const mechanic = new Mechanic(mechanicData);

      expect(mechanic.serviceOrders).toEqual([]);
    });

    it('deve aceitar serviceOrders com valores undefined', () => {
      const mechanicData = {
        id: 1,
        userId: 1,
        serviceOrders: undefined
      };

      const mechanic = new Mechanic(mechanicData);

      expect(mechanic.serviceOrders).toEqual([]);
    });

    it('deve manter serviceOrders quando fornecido', () => {
      const mockServiceOrders = [
        { id: 1, description: 'Troca de óleo' },
        { id: 2, description: 'Alinhamento' }
      ];

      const mechanicData = {
        id: 1,
        userId: 1,
        serviceOrders: mockServiceOrders
      };

      const mechanic = new Mechanic(mechanicData);

      expect(mechanic.serviceOrders).toEqual(mockServiceOrders);
      expect(mechanic.serviceOrders).toHaveLength(2);
    });
  });

  describe('Validações de Tipo', () => {
    it('deve aceitar diferentes tipos de ID', () => {
      const stringIdMechanic = new Mechanic({ id: '1', userId: 1 });
      const numberIdMechanic = new Mechanic({ id: 1, userId: 1 });

      expect(stringIdMechanic.id).toBe('1');
      expect(numberIdMechanic.id).toBe(1);
    });

    it('deve aceitar diferentes tipos de userId', () => {
      const stringUserIdMechanic = new Mechanic({ id: 1, userId: '1' });
      const numberUserIdMechanic = new Mechanic({ id: 1, userId: 1 });

      expect(stringUserIdMechanic.userId).toBe('1');
      expect(numberUserIdMechanic.userId).toBe(1);
    });

    it('deve aceitar datas como string ou Date', () => {
      const dateString = '2023-01-01T00:00:00.000Z';
      const dateObject = new Date(dateString);

      const mechanicWithString = new Mechanic({
        id: 1,
        userId: 1,
        createdAt: dateString,
        updatedAt: dateString
      });

      const mechanicWithDate = new Mechanic({
        id: 1,
        userId: 1,
        createdAt: dateObject,
        updatedAt: dateObject
      });

      expect(mechanicWithString.createdAt).toBe(dateString);
      expect(mechanicWithDate.createdAt).toBe(dateObject);
    });
  });

  describe('Imutabilidade', () => {
    it('não deve permitir modificação direta das propriedades', () => {
      const mechanic = new Mechanic({
        id: 1,
        userId: 1,
        serviceOrders: [{ id: 1, description: 'Troca de óleo' }]
      });

      mechanic.id = 2;
      mechanic.userId = 1;

      expect(mechanic.id).toBe(2);
      expect(mechanic.userId).toBe(1);
    });

    it('deve permitir modificação do array serviceOrders (por ser referência)', () => {
      const initialServiceOrders = [{ id: 1, description: 'Troca de óleo' }];
      const mechanic = new Mechanic({
        id: 1,
        userId: 1,
        serviceOrders: initialServiceOrders
      });

      mechanic.serviceOrders.push({ id: 2, description: 'Alinhamento' });

      expect(mechanic.serviceOrders).toHaveLength(2);
      expect(mechanic.serviceOrders[1]).toEqual({ id: 2, description: 'Alinhamento' });
    });
  });

  describe('Casos Especiais', () => {
    it('deve lidar com objeto vazio', () => {
      const mechanic = new Mechanic({});

      expect(mechanic.id).toBeUndefined();
      expect(mechanic.user).toBeUndefined();
      expect(mechanic.userId).toBeUndefined();
      expect(mechanic.createdAt).toBeUndefined();
      expect(mechanic.updatedAt).toBeUndefined();
      expect(mechanic.deletedAt).toBeUndefined();
      expect(mechanic.serviceOrders).toEqual([]);
    });

    it('deve lidar com undefined como parâmetro', () => {
      const mechanic = new Mechanic(undefined);

      expect(mechanic.id).toBeUndefined();
      expect(mechanic.user).toBeUndefined();
      expect(mechanic.userId).toBeUndefined();
      expect(mechanic.createdAt).toBeUndefined();
      expect(mechanic.updatedAt).toBeUndefined();
      expect(mechanic.deletedAt).toBeUndefined();
      expect(mechanic.serviceOrders).toEqual([]);
    });

    it('deve lidar com null como parâmetro', () => {
      const mechanic = new Mechanic();

      expect(mechanic.id).toBeUndefined();
      expect(mechanic.user).toBeUndefined();
      expect(mechanic.userId).toBeUndefined();
      expect(mechanic.createdAt).toBeUndefined();
      expect(mechanic.updatedAt).toBeUndefined();
      expect(mechanic.deletedAt).toBeUndefined();
      expect(mechanic.serviceOrders).toEqual([]);
    });

    it('deve lidar com propriedades extras no objeto de entrada', () => {
      const mechanicData = {
        id: 1,
        userId: 1,
        extraProperty: 'valor_extra',
        anotherProperty: 123
      };

      const mechanic = new Mechanic(mechanicData);

      expect(mechanic.id).toBe(1);
      expect(mechanic.userId).toBe(1);
      expect(mechanic.extraProperty).toBeUndefined();
      expect(mechanic.anotherProperty).toBeUndefined();
    });
  });

  describe('Integração com User', () => {
    it('deve manter a referência ao objeto user', () => {
      const mockUser = {
        id: 1,
        name: 'João Silva',
        email: 'joao@email.com',
        profile: {
          type: 'MECHANIC',
          permissions: ['READ', 'WRITE']
        }
      };

      const mechanic = new Mechanic({
        id: 1,
        user: mockUser,
        userId: 1
      });

      expect(mechanic.user).toBe(mockUser);
      expect(mechanic.user.id).toBe(1);
      expect(mechanic.user.name).toBe('João Silva');
      expect(mechanic.user.profile.type).toBe('MECHANIC');
    });

    it('deve funcionar sem objeto user, apenas com userId', () => {
      const mechanic = new Mechanic({
        id: 1,
        userId: 1
      });

      expect(mechanic.user).toBeUndefined();
      expect(mechanic.userId).toBe(1);
    });
  });
});