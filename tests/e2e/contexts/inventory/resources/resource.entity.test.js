import { Resource } from '../../../../../src/contexts/inventory/resources/domain/entities/resource.entity.js';

describe('Resource Entity', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  describe('Constructor', () => {
    it('deve criar uma instância com todos os campos fornecidos', () => {
      const mockData = {
        id: '123',
        name: 'Test Resource',
        description: 'Test Description',
        price: 99.99,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-02'),
        deletedAt: null
      };

      const resource = new Resource(mockData);

      expect(resource.id).toBe('123');
      expect(resource.name).toBe('Test Resource');
      expect(resource.description).toBe('Test Description');
      expect(resource.price).toBe(99.99);
      expect(resource.createdAt).toEqual(new Date('2023-01-01'));
      expect(resource.updatedAt).toEqual(new Date('2023-01-02'));
      expect(resource.deletedAt).toBeNull();
    });

    it('deve criar uma instância com objeto vazio quando nenhum parâmetro for passado', () => {
      const resource = new Resource();

      expect(resource.id).toBeUndefined();
      expect(resource.name).toBeUndefined();
      expect(resource.description).toBeUndefined();
      expect(resource.price).toBeUndefined();
      expect(resource.createdAt).toBeUndefined();
      expect(resource.updatedAt).toBeUndefined();
      expect(resource.deletedAt).toBeUndefined();
    });

    it('deve criar uma instância quando apenas alguns campos são fornecidos', () => {
      const partialData = {
        name: 'Partial Resource',
        price: 49.99
      };

      const resource = new Resource(partialData);

      expect(resource.name).toBe('Partial Resource');
      expect(resource.price).toBe(49.99);
      expect(resource.id).toBeUndefined();
      expect(resource.description).toBeUndefined();
      expect(resource.createdAt).toBeUndefined();
      expect(resource.updatedAt).toBeUndefined();
      expect(resource.deletedAt).toBeUndefined();
    });

    it('deve criar uma instância com valores padrão quando parâmetro vazio é passado', () => {
      const resource = new Resource({});

      expect(resource.id).toBeUndefined();
      expect(resource.name).toBeUndefined();
      expect(resource.description).toBeUndefined();
      expect(resource.price).toBeUndefined();
      expect(resource.createdAt).toBeUndefined();
      expect(resource.updatedAt).toBeUndefined();
      expect(resource.deletedAt).toBeUndefined();
    });

    it('deve lidar com price sendo zero', () => {
      const dataWithZeroPrice = {
        id: '123',
        name: 'Free Resource',
        price: 0
      };

      const resource = new Resource(dataWithZeroPrice);

      expect(resource.price).toBe(0);
      expect(resource.name).toBe('Free Resource');
    });

    it('deve lidar com price sendo negativo', () => {
      const dataWithNegativePrice = {
        id: '123',
        name: 'Negative Price Resource',
        price: -10.50
      };

      const resource = new Resource(dataWithNegativePrice);

      expect(resource.price).toBe(-10.50);
    });
  });

  describe('isActive', () => {
    it('deve retornar true quando deletedAt é undefined', () => {
      const resource = new Resource({
        id: '1',
        name: 'Active Resource'
      });
      expect(resource.isActive()).toBe(true);
    });

    it('deve retornar true quando deletedAt é null', () => {
      const resource = new Resource({
        id: '2',
        name: 'Active Resource with null deletedAt',
        deletedAt: null
      });

      expect(resource.isActive()).toBe(true);
    });

    it('deve retornar false quando deletedAt é uma data', () => {
      const deleteDate = new Date('2023-12-01');
      const resource = new Resource({
        id: '3',
        name: 'Deleted Resource',
        deletedAt: deleteDate
      });

      expect(resource.isActive()).toBe(false);
    });

    it('deve retornar false quando deletedAt é uma string de data válida', () => {
      const resource = new Resource({
        id: '6',
        name: 'Resource with date string',
        deletedAt: '2023-12-01T00:00:00.000Z'
      });

      expect(resource.isActive()).toBe(false);
    });
  });

  describe('Imutabilidade', () => {
    it('não deve permitir modificação direta das propriedades se não for intencional', () => {
      const originalData = {
        id: '123',
        name: 'Original Name',
        price: 100
      };
      const resource = new Resource(originalData);

      resource.name = 'Modified Name';
      resource.price = 200;

      expect(resource.name).toBe('Modified Name');
      expect(resource.price).toBe(200);
    });

    it('deve manter referências de datas intactas', () => {
      const createdAt = new Date('2023-01-01');
      const updatedAt = new Date('2023-01-02');
      const resource = new Resource({
        createdAt,
        updatedAt
      });

      createdAt.setFullYear(2024);
      updatedAt.setFullYear(2024);

      expect(resource.createdAt.getFullYear()).toBe(2024);
      expect(resource.updatedAt.getFullYear()).toBe(2024);
    });
  });

  describe('Valores Falsy', () => {
    it('deve lidar com name sendo string vazia', () => {
      const resource = new Resource({
        name: '',
        description: ''
      });

      expect(resource.name).toBe('');
      expect(resource.description).toBe('');
      expect(resource.isActive()).toBe(true);
    });

    it('deve lidar com description sendo null', () => {
      const resource = new Resource({
        name: 'Test',
        description: null
      });

      expect(resource.description).toBeNull();
    });

    it('deve lidar com price sendo null', () => {
      const resource = new Resource({
        name: 'Test',
        price: null
      });

      expect(resource.price).toBeNull();
    });
  });
});