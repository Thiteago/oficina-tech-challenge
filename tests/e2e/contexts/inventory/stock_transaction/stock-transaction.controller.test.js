import { StockTransactionController } from '../../../../../src/contexts/inventory/stock_transaction/presentation/controllers/stock-transaction.controller.js';
import { StockTransactionService } from "../../../../../src/contexts/inventory/stock_transaction/application/services/stock-transaction.service.js";

jest.mock("../../../../../src/contexts/inventory/stock_transaction/application/services/stock-transaction.service.js");

describe('StockTransactionController', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockReq = {
      body: {},
      params: {}
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      sendStatus: jest.fn()
    };
    StockTransactionService.mockClear();
  });

  describe('create', () => {
    it('deve retornar 201 com transaction criada', async () => {
      const mockTransaction = { id: '1', items: [] };
      StockTransactionService.prototype.create.mockResolvedValue({ stockTransaction: mockTransaction });

      await StockTransactionController.create(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(mockTransaction);
    });

    it('deve retornar 400 com erros de validação', async () => {
      const validationErrors = ['Items são obrigatórios'];
      StockTransactionService.prototype.create.mockResolvedValue({ errors: validationErrors });

      await StockTransactionController.create(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: validationErrors });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      StockTransactionService.prototype.create.mockRejectedValue(new Error('Database error'));

      await StockTransactionController.create(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });

  describe('list', () => {
    it('deve retornar 200 com lista de transactions', async () => {
      const mockTransactions = [{ id: '1', items: [] }];
      StockTransactionService.prototype.list.mockResolvedValue({ stockTransactions: mockTransactions });

      await StockTransactionController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockTransactions);
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      StockTransactionService.prototype.list.mockRejectedValue(new Error('Database error'));

      await StockTransactionController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });

  describe('get', () => {
    it('deve retornar 200 com transaction', async () => {
      const mockTransaction = { id: '1', items: [] };
      mockReq.params.id = '1';
      StockTransactionService.prototype.get.mockResolvedValue({ stockTransaction: mockTransaction });

      await StockTransactionController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockTransaction);
    });

    it('deve retornar 404 quando transaction não for encontrada', async () => {
      mockReq.params.id = '999';
      StockTransactionService.prototype.get.mockResolvedValue({ errors: ['Transação de estoque não encontrada'] });

      await StockTransactionController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Transação de estoque não encontrada'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      StockTransactionService.prototype.get.mockRejectedValue(new Error('Database error'));

      await StockTransactionController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });

  describe('delete', () => {
    it('deve retornar 204 quando deletado com sucesso', async () => {
      mockReq.params.id = '1';
      StockTransactionService.prototype.delete.mockResolvedValue({});

      await StockTransactionController.delete(mockReq, mockRes);

      expect(mockRes.sendStatus).toHaveBeenCalledWith(204);
    });

    it('deve retornar 400 com erros de validação', async () => {
      mockReq.params.id = '1';
      const validationErrors = ['ID inválido'];
      StockTransactionService.prototype.delete.mockResolvedValue({ errors: validationErrors });

      await StockTransactionController.delete(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: validationErrors });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      StockTransactionService.prototype.delete.mockRejectedValue(new Error('Database error'));

      await StockTransactionController.delete(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Internal server error" });
    });
  });
});