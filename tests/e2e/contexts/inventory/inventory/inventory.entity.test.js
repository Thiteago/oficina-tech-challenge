import { Inventory } from '../../../../../src/contexts/inventory/inventory/domain/entities/inventory.entity';

describe('Inventory Entity', () => {
  describe('Construtor', () => {
    it('deve criar uma instância vazia quando nenhum dado for fornecido', () => {
      const inventory = new Inventory();
      
      expect(inventory.id).toBeUndefined();
      expect(inventory.resource).toBeUndefined();
      expect(inventory.resourceId).toBeUndefined();
      expect(inventory.quantity).toBeUndefined();
      expect(inventory.createdAt).toBeUndefined();
      expect(inventory.updatedAt).toBeUndefined();
    });

    it('deve criar uma instância com todos os dados fornecidos', () => {
      const mockData = {
        id: 1,
        resource: { id: 1, name: 'Óleo do Motor' },
        resourceId: 1,
        quantity: 50,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02')
      };

      const inventory = new Inventory(mockData);

      expect(inventory.id).toBe(1);
      expect(inventory.resource).toEqual({ id: 1, name: 'Óleo do Motor' });
      expect(inventory.resourceId).toBe(1);
      expect(inventory.quantity).toBe(50);
      expect(inventory.createdAt).toEqual(new Date('2024-01-01'));
      expect(inventory.updatedAt).toEqual(new Date('2024-01-02'));
    });

    it('deve criar uma instância com dados parciais', () => {
      const mockData = {
        id: 1,
        resourceId: 1,
        quantity: 100
      };

      const inventory = new Inventory(mockData);

      expect(inventory.id).toBe(1);
      expect(inventory.resourceId).toBe(1);
      expect(inventory.quantity).toBe(100);
      expect(inventory.resource).toBeUndefined();
      expect(inventory.createdAt).toBeUndefined();
      expect(inventory.updatedAt).toBeUndefined();
    });

    it('deve criar uma instância com valores nulos', () => {
      const mockData = {
        id: null,
        resource: null,
        resourceId: null,
        quantity: null,
        createdAt: null,
        updatedAt: null
      };

      const inventory = new Inventory(mockData);

      expect(inventory.id).toBeNull();
      expect(inventory.resource).toBeNull();
      expect(inventory.resourceId).toBeNull();
      expect(inventory.quantity).toBeNull();
      expect(inventory.createdAt).toBeNull();
      expect(inventory.updatedAt).toBeNull();
    });

    it('deve criar uma instância com quantidade zero', () => {
      const mockData = {
        id: 1,
        resourceId: 1,
        quantity: 0
      };

      const inventory = new Inventory(mockData);

      expect(inventory.quantity).toBe(0);
    });

    it('deve criar uma instância com quantidade negativa', () => {
      const mockData = {
        id: 1,
        resourceId: 1,
        quantity: -10
      };

      const inventory = new Inventory(mockData);

      expect(inventory.quantity).toBe(-10);
    });
  });

  describe('Método haveStock', () => {
    it('deve retornar true quando quantity for maior que 0', () => {
      const inventory = new Inventory({ quantity: 1 });
      
      expect(inventory.haveStock()).toBe(true);
    });

    it('deve retornar true quando quantity for um número positivo grande', () => {
      const inventory = new Inventory({ quantity: 1000 });
      
      expect(inventory.haveStock()).toBe(true);
    });

    it('deve retornar false quando quantity for 0', () => {
      const inventory = new Inventory({ quantity: 0 });
      
      expect(inventory.haveStock()).toBe(false);
    });

    it('deve retornar false quando quantity for negativo', () => {
      const inventory = new Inventory({ quantity: -5 });
      
      expect(inventory.haveStock()).toBe(false);
    });

    it('deve retornar false quando quantity for undefined', () => {
      const inventory = new Inventory();
      
      expect(inventory.haveStock()).toBe(false);
    });

    it('deve retornar false quando quantity for null', () => {
      const inventory = new Inventory({ quantity: null });
      
      expect(inventory.haveStock()).toBe(false);
    });

    it('deve retornar false quando quantity for string vazia', () => {
      const inventory = new Inventory({ quantity: '' });
      
      expect(inventory.haveStock()).toBe(false);
    });

    it('deve retornar false quando quantity for string não numérica', () => {
      const inventory = new Inventory({ quantity: 'abc' });
      
      expect(inventory.haveStock()).toBe(false);
    });

    it('deve retornar true quando quantity for string numérica positiva', () => {
      const inventory = new Inventory({ quantity: '10' });
      
      expect(inventory.haveStock()).toBe(true);
    });

    it('deve retornar false quando quantity for string numérica zero', () => {
      const inventory = new Inventory({ quantity: '0' });
      
      expect(inventory.haveStock()).toBe(false);
    });

    it('deve retornar false quando quantity for string numérica negativa', () => {
      const inventory = new Inventory({ quantity: '-5' });
      
      expect(inventory.haveStock()).toBe(false);
    });
  });

  describe('Integração entre propriedades', () => {
    it('deve funcionar corretamente com todas as propriedades preenchidas', () => {
      const mockData = {
        id: 1,
        resource: { id: 1, name: 'Filtro de Ar', category: 'Filtros' },
        resourceId: 1,
        quantity: 25,
        createdAt: new Date('2024-01-01T10:00:00Z'),
        updatedAt: new Date('2024-01-01T11:00:00Z')
      };

      const inventory = new Inventory(mockData);

      expect(inventory.id).toBe(1);
      expect(inventory.resource).toEqual({ id: 1, name: 'Filtro de Ar', category: 'Filtros' });
      expect(inventory.resourceId).toBe(1);
      expect(inventory.quantity).toBe(25);
      expect(inventory.createdAt).toEqual(new Date('2024-01-01T10:00:00Z'));
      expect(inventory.updatedAt).toEqual(new Date('2024-01-01T11:00:00Z'));
      expect(inventory.haveStock()).toBe(true);
    });

    it('deve refletir mudanças na quantidade no método haveStock', () => {
      const inventory = new Inventory({ quantity: 10 });
      
      expect(inventory.haveStock()).toBe(true);

      inventory.quantity = 0;
      expect(inventory.haveStock()).toBe(false);

      inventory.quantity = 5;
      expect(inventory.haveStock()).toBe(true);

      inventory.quantity = -2;
      expect(inventory.haveStock()).toBe(false);
    });
  });

  describe('Validação de Tipos', () => {
    it('deve aceitar number para id, resourceId e quantity', () => {
      const inventory = new Inventory({
        id: 123,
        resourceId: 456,
        quantity: 789
      });

      expect(typeof inventory.id).toBe('number');
      expect(typeof inventory.resourceId).toBe('number');
      expect(typeof inventory.quantity).toBe('number');
    });

    it('deve aceitar object para resource', () => {
      const resource = { 
        id: 1, 
        name: 'Recurso Teste', 
        description: 'Descrição do recurso' 
      };
      const inventory = new Inventory({ resource });

      expect(typeof inventory.resource).toBe('object');
      expect(inventory.resource).toEqual(resource);
    });

    it('deve aceitar Date para createdAt e updatedAt', () => {
      const now = new Date();
      const inventory = new Inventory({
        createdAt: now,
        updatedAt: now
      });

      expect(inventory.createdAt).toBeInstanceOf(Date);
      expect(inventory.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('Casos Específicos de Negócio', () => {
    it('deve considerar estoque positivo mesmo com quantidade decimal', () => {
      const inventory = new Inventory({ quantity: 0.5 });
      
      expect(inventory.haveStock()).toBe(true);
    });

    it('deve considerar sem estoque quando quantity for 0.0', () => {
      const inventory = new Inventory({ quantity: 0 });
      
      expect(inventory.haveStock()).toBe(false);
    });

    it('deve funcionar com quantidade muito pequena positiva', () => {
      const inventory = new Inventory({ quantity: 0.0001 });
      
      expect(inventory.haveStock()).toBe(true);
    });

    it('deve lidar com cenários de estoque crítico', () => {
      const criticalStock = new Inventory({ quantity: 1 });
      const outOfStock = new Inventory({ quantity: 0 });
      const negativeStock = new Inventory({ quantity: -1 });

      expect(criticalStock.haveStock()).toBe(true);
      expect(outOfStock.haveStock()).toBe(false);
      expect(negativeStock.haveStock()).toBe(false);
    });

    it('deve funcionar corretamente em diferentes cenários de quantidade', () => {
      const testCases = [
        { quantity: 100, expected: true, description: 'deve ter estoque com quantidade 100' },
        { quantity: 1, expected: true, description: 'deve ter estoque com quantidade 1' },
        { quantity: 0.1, expected: true, description: 'deve ter estoque com quantidade 0.1' },
        { quantity: 0, expected: false, description: 'não deve ter estoque com quantidade 0' },
        { quantity: -1, expected: false, description: 'não deve ter estoque com quantidade negativa' },
        { quantity: undefined, expected: false, description: 'não deve ter estoque com quantidade undefined' },
        { quantity: null, expected: false, description: 'não deve ter estoque com quantidade null' },
        { quantity: '', expected: false, description: 'não deve ter estoque com quantidade string vazia' },
        { quantity: '10', expected: true, description: 'deve ter estoque com quantidade string "10"' },
        { quantity: '0', expected: false, description: 'não deve ter estoque com quantidade string "0"' }
      ];

      for (const testCase of testCases) {
        const { quantity, expected } = testCase;
        
        const inventory = new Inventory({ quantity });
        expect(inventory.haveStock()).toBe(expected);
    }
    });
  });

  describe('Imutabilidade dos Dados do Recurso', () => {
    it('deve manter a referência do objeto resource', () => {
      const resource = { id: 1, name: 'Recurso Original' };
      const inventory = new Inventory({ resource });

      expect(inventory.resource).toBe(resource);
    });

    it('deve permitir modificação das propriedades do resource sem afetar haveStock', () => {
      const resource = { id: 1, name: 'Recurso Teste' };
      const inventory = new Inventory({ 
        resource,
        quantity: 10 
      });

      inventory.resource.name = 'Recurso Modificado';
      
      expect(inventory.resource.name).toBe('Recurso Modificado');
      expect(inventory.haveStock()).toBe(true);
    });
  });
});