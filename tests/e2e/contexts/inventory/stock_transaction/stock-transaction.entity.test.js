import { StockTransaction } from '../../../../../src/contexts/inventory/stock_transaction/domain/entities/stock-transaction.entity';

describe('StockTransaction Entity', () => {
  describe('Constructor', () => {
    it('deve criar instância com todos os campos fornecidos', () => {
      const mockData = {
        id: '1',
        resourceId: 'resource-1',
        type: 'IN',
        quantity: 100,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-02'),
        deletedAt: null,
        items: [{ id: 'item-1', name: 'Item 1' }]
      };

      const transaction = new StockTransaction(mockData);

      expect(transaction.id).toBe('1');
      expect(transaction.resourceId).toBe('resource-1');
      expect(transaction.type).toBe('IN');
      expect(transaction.quantity).toBe(100);
      expect(transaction.createdAt).toEqual(new Date('2023-01-01'));
      expect(transaction.updatedAt).toEqual(new Date('2023-01-02'));
      expect(transaction.deletedAt).toBeNull();
      expect(transaction.items).toEqual([{ id: 'item-1', name: 'Item 1' }]);
    });

    it('deve criar instância com objeto vazio quando nenhum parâmetro for passado', () => {
      const transaction = new StockTransaction();

      expect(transaction.id).toBeUndefined();
      expect(transaction.resourceId).toBeUndefined();
      expect(transaction.type).toBeUndefined();
      expect(transaction.quantity).toBeUndefined();
      expect(transaction.createdAt).toBeUndefined();
      expect(transaction.updatedAt).toBeUndefined();
      expect(transaction.deletedAt).toBeUndefined();
      expect(transaction.items).toBeUndefined();
    });

    it('deve criar instância quando apenas alguns campos são fornecidos', () => {
      const partialData = {
        resourceId: 'resource-1',
        type: 'OUT',
        quantity: 50
      };

      const transaction = new StockTransaction(partialData);

      expect(transaction.resourceId).toBe('resource-1');
      expect(transaction.type).toBe('OUT');
      expect(transaction.quantity).toBe(50);
      expect(transaction.id).toBeUndefined();
      expect(transaction.createdAt).toBeUndefined();
      expect(transaction.updatedAt).toBeUndefined();
      expect(transaction.deletedAt).toBeUndefined();
      expect(transaction.items).toBeUndefined();
    });

    it('deve criar instância com valores padrão quando parâmetro vazio é passado', () => {
      const transaction = new StockTransaction({});

      expect(transaction.id).toBeUndefined();
      expect(transaction.resourceId).toBeUndefined();
      expect(transaction.type).toBeUndefined();
      expect(transaction.quantity).toBeUndefined();
      expect(transaction.createdAt).toBeUndefined();
      expect(transaction.updatedAt).toBeUndefined();
      expect(transaction.deletedAt).toBeUndefined();
      expect(transaction.items).toBeUndefined();
    });
  });

  describe('isValid', () => {
    it('deve retornar true quando items tem length > 0', () => {
      const transaction = new StockTransaction({
        items: [{ id: 'item-1' }, { id: 'item-2' }]
      });

      expect(transaction.isValid()).toBe(true);
    });

    it('deve retornar false quando items está vazio', () => {
      const transaction = new StockTransaction({
        items: []
      });

      expect(transaction.isValid()).toBe(false);
    });

    it('deve retornar false quando items é undefined', () => {
      const transaction = new StockTransaction({
        items: undefined
      });

      expect(transaction.isValid()).toBe(false);
    });

    it('deve retornar false quando items é null', () => {
      const transaction = new StockTransaction({
        items: null
      });

      expect(transaction.isValid()).toBe(false);
    });

    it('deve retornar true quando items tem um elemento', () => {
      const transaction = new StockTransaction({
        items: [{ id: 'single-item' }]
      });

      expect(transaction.isValid()).toBe(true);
    });
  });

  describe('Valores Especiais', () => {
    it('deve lidar com quantity sendo zero', () => {
      const transaction = new StockTransaction({
        quantity: 0,
        items: [{}]
      });

      expect(transaction.quantity).toBe(0);
      expect(transaction.isValid()).toBe(true);
    });

    it('deve lidar com quantity sendo negativo', () => {
      const transaction = new StockTransaction({
        quantity: -10,
        items: [{}]
      });

      expect(transaction.quantity).toBe(-10);
      expect(transaction.isValid()).toBe(true);
    });

    it('deve lidar com type sendo string vazia', () => {
      const transaction = new StockTransaction({
        type: '',
        items: [{}]
      });

      expect(transaction.type).toBe('');
      expect(transaction.isValid()).toBe(true);
    });
  });

  describe('Múltiplas Instâncias', () => {
    it('deve criar múltiplas instâncias independentes', () => {
      const transaction1 = new StockTransaction({
        id: '1',
        quantity: 100,
        items: [{ id: 'item-1' }]
      });

      const transaction2 = new StockTransaction({
        id: '2',
        quantity: 200,
        items: [{ id: 'item-2' }]
      });

      expect(transaction1.id).toBe('1');
      expect(transaction1.quantity).toBe(100);
      expect(transaction1.isValid()).toBe(true);

      expect(transaction2.id).toBe('2');
      expect(transaction2.quantity).toBe(200);
      expect(transaction2.isValid()).toBe(true);

      expect(transaction1).not.toBe(transaction2);
    });
  });
});