import { Service } from '../../../../../src/contexts/workshop/services/domain/entities/service.entity.js';

describe('Service Entity', () => {
  describe('Constructor', () => {
    it('deve criar uma instância de Service com todos os campos', () => {
      const mockDate = new Date();
      const mockServiceOrders = [
        { id: 1, description: 'Ordem 1' },
        { id: 2, description: 'Ordem 2' }
      ];

      const mockServiceResources = [
        { id: 1, name: 'Recurso 1' },
        { id: 2, name: 'Recurso 2' }
      ];

      const serviceData = {
        id: 1,
        name: 'Troca de Óleo',
        description: 'Troca completa de óleo do motor',
        price: 150.50,
        createdAt: mockDate,
        updatedAt: mockDate,
        deletedAt: null,
        serviceOrders: mockServiceOrders,
        serviceResources: mockServiceResources
      };

      const service = new Service(serviceData);

      expect(service.id).toBe(1);
      expect(service.name).toBe('Troca de Óleo');
      expect(service.description).toBe('Troca completa de óleo do motor');
      expect(service.price).toBe(150.50);
      expect(service.createdAt).toBe(mockDate);
      expect(service.updatedAt).toBe(mockDate);
      expect(service.deletedAt).toBeNull();
      expect(service.serviceOrders).toEqual(mockServiceOrders);
      expect(service.serviceResources).toEqual(mockServiceResources);
    });

    it('deve criar uma instância de Service com dados mínimos', () => {
      const serviceData = {
        id: 1,
        name: 'Alinhamento',
        price: 80.00
      };

      const service = new Service(serviceData);

      expect(service.id).toBe(1);
      expect(service.name).toBe('Alinhamento');
      expect(service.price).toBe(80.00);
      expect(service.description).toBeUndefined();
      expect(service.createdAt).toBeUndefined();
      expect(service.updatedAt).toBeUndefined();
      expect(service.deletedAt).toBeUndefined();
      expect(service.serviceOrders).toEqual([]);
      expect(service.serviceResources).toEqual([]);
    });

    it('deve inicializar serviceOrders como array vazio quando não fornecido', () => {
      const serviceData = {
        id: 1,
        name: 'Balanceamento'
      };

      const service = new Service(serviceData);

      expect(service.serviceOrders).toEqual([]);
      expect(Array.isArray(service.serviceOrders)).toBe(true);
    });

    it('deve inicializar serviceResources como array vazio quando não fornecido', () => {
      const serviceData = {
        id: 1,
        name: 'Balanceamento'
      };

      const service = new Service(serviceData);

      expect(service.serviceResources).toEqual([]);
      expect(Array.isArray(service.serviceResources)).toBe(true);
    });

    it('deve aceitar serviceOrders como array vazio', () => {
      const serviceData = {
        id: 1,
        name: 'Serviço Teste',
        serviceOrders: []
      };

      const service = new Service(serviceData);

      expect(service.serviceOrders).toEqual([]);
    });

    it('deve aceitar serviceResources como array vazio', () => {
      const serviceData = {
        id: 1,
        name: 'Serviço Teste',
        serviceResources: []
      };

      const service = new Service(serviceData);

      expect(service.serviceResources).toEqual([]);
    });

    it('deve aceitar serviceOrders com valores nulos', () => {
      const serviceData = {
        id: 1,
        name: 'Serviço Teste',
        serviceOrders: null
      };

      const service = new Service(serviceData);

      expect(service.serviceOrders).toEqual([]);
    });

    it('deve aceitar serviceResources com valores nulos', () => {
      const serviceData = {
        id: 1,
        name: 'Serviço Teste',
        serviceResources: null
      };

      const service = new Service(serviceData);

      expect(service.serviceResources).toEqual([]);
    });

    it('deve aceitar serviceOrders com valores undefined', () => {
      const serviceData = {
        id: 1,
        name: 'Serviço Teste',
        serviceOrders: undefined
      };

      const service = new Service(serviceData);

      expect(service.serviceOrders).toEqual([]);
    });

    it('deve aceitar serviceResources com valores undefined', () => {
      const serviceData = {
        id: 1,
        name: 'Serviço Teste',
        serviceResources: undefined
      };

      const service = new Service(serviceData);

      expect(service.serviceResources).toEqual([]);
    });

    it('deve manter serviceOrders quando fornecido', () => {
      const mockServiceOrders = [
        { id: 1, description: 'Ordem 1' },
        { id: 2, description: 'Ordem 2' }
      ];

      const serviceData = {
        id: 1,
        name: 'Serviço Teste',
        serviceOrders: mockServiceOrders
      };

      const service = new Service(serviceData);

      expect(service.serviceOrders).toEqual(mockServiceOrders);
      expect(service.serviceOrders).toHaveLength(2);
    });

    it('deve manter serviceResources quando fornecido', () => {
      const mockServiceResources = [
        { id: 1, name: 'Recurso 1' },
        { id: 2, name: 'Recurso 2' }
      ];

      const serviceData = {
        id: 1,
        name: 'Serviço Teste',
        serviceResources: mockServiceResources
      };

      const service = new Service(serviceData);

      expect(service.serviceResources).toEqual(mockServiceResources);
      expect(service.serviceResources).toHaveLength(2);
    });
  });

  describe('Validações de Tipo', () => {
    it('deve aceitar diferentes tipos de ID', () => {
      const stringIdService = new Service({ id: '1', name: 'Serviço 1' });
      const numberIdService = new Service({ id: 1, name: 'Serviço 1' });

      expect(stringIdService.id).toBe('1');
      expect(numberIdService.id).toBe(1);
    });

    it('deve aceitar diferentes formatos de preço', () => {
      const integerPriceService = new Service({ id: 1, name: 'Serviço 1', price: 100 });
      const floatPriceService = new Service({ id: 2, name: 'Serviço 2', price: 99.99 });
      const stringPriceService = new Service({ id: 3, name: 'Serviço 3', price: '150.50' });

      expect(integerPriceService.price).toBe(100);
      expect(floatPriceService.price).toBe(99.99);
      expect(stringPriceService.price).toBe('150.50');
    });

    it('deve aceitar datas como string ou Date', () => {
      const dateString = '2023-01-01T00:00:00.000Z';
      const dateObject = new Date(dateString);

      const serviceWithString = new Service({
        id: 1,
        name: 'Serviço 1',
        createdAt: dateString,
        updatedAt: dateString
      });

      const serviceWithDate = new Service({
        id: 1,
        name: 'Serviço 1',
        createdAt: dateObject,
        updatedAt: dateObject
      });

      expect(serviceWithString.createdAt).toBe(dateString);
      expect(serviceWithDate.createdAt).toBe(dateObject);
    });

    it('deve aceitar diferentes valores para deletedAt', () => {
      const activeService = new Service({ id: 1, name: 'Ativo', deletedAt: null });
      const deletedService = new Service({ id: 2, name: 'Deletado', deletedAt: new Date() });
      const undefinedDeletedService = new Service({ id: 3, name: 'Sem deletedAt' });

      expect(activeService.deletedAt).toBeNull();
      expect(deletedService.deletedAt).toBeInstanceOf(Date);
      expect(undefinedDeletedService.deletedAt).toBeUndefined();
    });
  });

  describe('Comportamento de Arrays', () => {
    it('deve permitir modificação do array serviceOrders (por ser referência)', () => {
      const initialServiceOrders = [{ id: 1, description: 'Ordem 1' }];
      const service = new Service({
        id: 1,
        name: 'Serviço Teste',
        serviceOrders: initialServiceOrders
      });

      service.serviceOrders.push({ id: 2, description: 'Ordem 2' });

      expect(service.serviceOrders).toHaveLength(2);
      expect(service.serviceOrders[1]).toEqual({ id: 2, description: 'Ordem 2' });
    });

    it('deve permitir modificação do array serviceResources (por ser referência)', () => {
      const initialServiceResources = [{ id: 1, name: 'Recurso 1' }];
      const service = new Service({
        id: 1,
        name: 'Serviço Teste',
        serviceResources: initialServiceResources
      });

      service.serviceResources.push({ id: 2, name: 'Recurso 2' });

      expect(service.serviceResources).toHaveLength(2);
      expect(service.serviceResources[1]).toEqual({ id: 2, name: 'Recurso 2' });
    });

    it('deve manter arrays serviceOrders e serviceResources independentes', () => {
      const serviceOrders = [{ id: 1, description: 'Ordem' }];
      const serviceResources = [{ id: 1, name: 'Recurso' }];

      const service = new Service({
        id: 1,
        name: 'Serviço Teste',
        serviceOrders,
        serviceResources
      });

      expect(service.serviceOrders).not.toBe(service.serviceResources);
      expect(service.serviceOrders[0].description).toBe('Ordem');
      expect(service.serviceResources[0].name).toBe('Recurso');
    });
  });

  describe('Casos Especiais', () => {
    it('deve lidar com objeto vazio', () => {
      const service = new Service({});

      expect(service.id).toBeUndefined();
      expect(service.name).toBeUndefined();
      expect(service.description).toBeUndefined();
      expect(service.price).toBeUndefined();
      expect(service.createdAt).toBeUndefined();
      expect(service.updatedAt).toBeUndefined();
      expect(service.deletedAt).toBeUndefined();
      expect(service.serviceOrders).toEqual([]);
      expect(service.serviceResources).toEqual([]);
    });

    it('deve lidar com undefined como parâmetro', () => {
      const service = new Service(undefined);

      expect(service.id).toBeUndefined();
      expect(service.name).toBeUndefined();
      expect(service.description).toBeUndefined();
      expect(service.price).toBeUndefined();
      expect(service.createdAt).toBeUndefined();
      expect(service.updatedAt).toBeUndefined();
      expect(service.deletedAt).toBeUndefined();
      expect(service.serviceOrders).toEqual([]);
      expect(service.serviceResources).toEqual([]);
    });

    it('deve lidar com null como parâmetro', () => {
      const service = new Service();

      expect(service.id).toBeUndefined();
      expect(service.name).toBeUndefined();
      expect(service.description).toBeUndefined();
      expect(service.price).toBeUndefined();
      expect(service.createdAt).toBeUndefined();
      expect(service.updatedAt).toBeUndefined();
      expect(service.deletedAt).toBeUndefined();
      expect(service.serviceOrders).toEqual([]);
      expect(service.serviceResources).toEqual([]);
    });

    it('deve lidar com propriedades extras no objeto de entrada', () => {
      const serviceData = {
        id: 1,
        name: 'Serviço Teste',
        extraProperty: 'valor_extra',
        anotherProperty: 123
      };

      const service = new Service(serviceData);

      expect(service.id).toBe(1);
      expect(service.name).toBe('Serviço Teste');
      expect(service.extraProperty).toBeUndefined();
      expect(service.anotherProperty).toBeUndefined();
    });

    it('deve lidar com valores extremos para price', () => {
      const zeroPriceService = new Service({ id: 1, name: 'Grátis', price: 0 });
      const negativePriceService = new Service({ id: 2, name: 'Negativo', price: -50 });
      const highPriceService = new Service({ id: 3, name: 'Caro', price: 999999.99 });

      expect(zeroPriceService.price).toBe(0);
      expect(negativePriceService.price).toBe(-50);
      expect(highPriceService.price).toBe(999999.99);
    });

    it('deve lidar com strings longas para name e description', () => {
      const longName = 'A'.repeat(255);
      const longDescription = 'B'.repeat(1000);

      const service = new Service({
        id: 1,
        name: longName,
        description: longDescription
      });

      expect(service.name).toBe(longName);
      expect(service.description).toBe(longDescription);
      expect(service.name.length).toBe(255);
      expect(service.description.length).toBe(1000);
    });
  });

  describe('Sem Parâmetros', () => {
    it('deve criar instância vazia quando chamado sem parâmetros', () => {
      const service = new Service();

      expect(service.id).toBeUndefined();
      expect(service.name).toBeUndefined();
      expect(service.description).toBeUndefined();
      expect(service.price).toBeUndefined();
      expect(service.createdAt).toBeUndefined();
      expect(service.updatedAt).toBeUndefined();
      expect(service.deletedAt).toBeUndefined();
      expect(service.serviceOrders).toEqual([]);
      expect(service.serviceResources).toEqual([]);
    });
  });

  describe('Relações com Outras Entidades', () => {
    it('deve manter referências a serviceOrders complexas', () => {
      const complexServiceOrders = [
        {
          id: 1,
          description: 'Ordem Complexa',
          status: 'PENDING',
          mechanic: { id: 1, name: 'Mecânico' },
          vehicle: { id: 1, licensePlate: 'ABC1234' }
        }
      ];

      const service = new Service({
        id: 1,
        name: 'Serviço Complexo',
        serviceOrders: complexServiceOrders
      });

      expect(service.serviceOrders[0].id).toBe(1);
      expect(service.serviceOrders[0].description).toBe('Ordem Complexa');
      expect(service.serviceOrders[0].status).toBe('PENDING');
      expect(service.serviceOrders[0].mechanic.name).toBe('Mecânico');
      expect(service.serviceOrders[0].vehicle.licensePlate).toBe('ABC1234');
    });

    it('deve manter referências a serviceResources complexas', () => {
      const complexServiceResources = [
        {
          id: 1,
          name: 'Recurso Complexo',
          quantity: 5,
          cost: 25.50,
          supplier: { id: 1, name: 'Fornecedor' }
        }
      ];

      const service = new Service({
        id: 1,
        name: 'Serviço Complexo',
        serviceResources: complexServiceResources
      });

      expect(service.serviceResources[0].id).toBe(1);
      expect(service.serviceResources[0].name).toBe('Recurso Complexo');
      expect(service.serviceResources[0].quantity).toBe(5);
      expect(service.serviceResources[0].cost).toBe(25.50);
      expect(service.serviceResources[0].supplier.name).toBe('Fornecedor');
    });
  });
});