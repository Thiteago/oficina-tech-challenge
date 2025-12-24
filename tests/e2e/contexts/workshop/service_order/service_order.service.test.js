import { ServiceOrderService } from '../../../../../src/contexts/workshop/service_order/application/services/service_order.service.js';
import { ServiceOrderValidator } from '../../../../../src/contexts/workshop/service_order/application/validators/service_order.validator.js';

jest.mock('../../../../../src/contexts/workshop/service_order/application/validators/service_order.validator.js');

const mockServiceOrderRepo = {
  create: jest.fn(),
  findById: jest.fn(),
  findAll: jest.fn(),
  update: jest.fn(),
  restore: jest.fn(),
  delete: jest.fn(),
  setMechanic: jest.fn(),
  defineStatus: jest.fn(),
  findByClientId: jest.fn(),
  past30days: jest.fn(),
};
const mockServiceRepo = {};
const mockMechanicRepo = {};
const mockVehicleRepo = {};
let mockClientRepo = {
  findById: jest.fn(),
};
const mockInventoryRepo = {};

const mockValidator = {
  validateCreate: jest.fn(),
  validateUpdate: jest.fn(),
  validateRestore: jest.fn(),
  validateDelete: jest.fn(),
  validateSetMechanic: jest.fn(),
  validateDefineStatus: jest.fn(),
  validateListByClient: jest.fn(),
};

describe('ServiceOrderService', () => {
  let serviceOrderService;

  beforeEach(() => {
    jest.clearAllMocks();
    ServiceOrderValidator.mockImplementation(() => mockValidator);
    serviceOrderService = new ServiceOrderService(
      mockServiceOrderRepo,
      mockServiceRepo,
      mockMechanicRepo,
      mockVehicleRepo,
      mockClientRepo,
      mockInventoryRepo
    );
  });

  describe('create', () => {
    it('deve criar uma ordem de serviço com sucesso quando a validação passar', async () => {
      const mockData = { description: 'Test order', vehicleId: 1 };
      const mockServiceOrder = { id: 1, ...mockData };

      mockValidator.validateCreate.mockResolvedValue([]);
      mockServiceOrderRepo.create.mockResolvedValue(mockServiceOrder);

      const result = await serviceOrderService.create(mockData);

      expect(mockValidator.validateCreate).toHaveBeenCalled();
      expect(mockServiceOrderRepo.create).toHaveBeenCalledWith(mockData);
      expect(result).toEqual({ serviceOrder: mockServiceOrder });
    });

    it('deve retornar erros quando a validação falhar', async () => {
      const mockData = { description: 'Test order' };
      const validationErrors = ['Erro de validação'];

      mockValidator.validateCreate.mockResolvedValue(validationErrors);

      const result = await serviceOrderService.create(mockData);

      expect(mockValidator.validateCreate).toHaveBeenCalled();
      expect(mockServiceOrderRepo.create).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });
  });

  describe('get', () => {
    it('deve retornar uma ordem de serviço quando encontrada', async () => {
      const mockServiceOrder = { id: 1, description: 'Test order' };

      mockServiceOrderRepo.findById.mockResolvedValue(mockServiceOrder);

      const result = await serviceOrderService.get(1);

      expect(mockServiceOrderRepo.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual({ serviceOrder: mockServiceOrder });
    });

    it('deve retornar erro quando ordem de serviço não for encontrada', async () => {
      mockServiceOrderRepo.findById.mockResolvedValue(null);

      const result = await serviceOrderService.get(999);

      expect(mockServiceOrderRepo.findById).toHaveBeenCalledWith(999);
      expect(result).toEqual({ errors: ['Ordem de serviço não encontrada'] });
    });
  });

  describe('list', () => {
    const mockOrdersMixed = [
      { id: 1, description: 'Order 1', status: [{ status: 'RECEIVED' }] },
      { id: 2, description: 'Order 2', status: [{ status: 'IN_PROGRESS' }] },
      { id: 3, description: 'Order 3', status: [{ status: 'IN_DIAGNOSIS' }] },
      { id: 4, description: 'Order 4', status: [{ status: 'WAITING_APPROVAL' }] },
    ];

    it('deve aplicar filtro de exclusão e ordenar por prioridade', async () => {
      mockServiceOrderRepo.findAll.mockResolvedValue([...mockOrdersMixed]);
      const result = await serviceOrderService.list({ sortBy: 'priority' });
      expect(mockServiceOrderRepo.findAll).toHaveBeenCalledWith(expect.objectContaining({
        where: {
          status: { none: { status: { in: ['FINISHED', 'DELIVERED', 'CANCELLED'] } } }
        }
      }));
      const sortedIds = result.serviceOrders.map(o => o.id);
      expect(sortedIds).toEqual([2, 4, 3, 1]);
    });

    it('deve incluir finalizadas quando solicitado (includeFinished=true)', async () => {
      mockServiceOrderRepo.findAll.mockResolvedValue([]);
      await serviceOrderService.list({ includeFinished: true });

      expect(mockServiceOrderRepo.findAll).toHaveBeenCalledWith(expect.objectContaining({
        where: {}
      }));
    });

    it('deve delegar ordenação ao banco quando sortBy for diferente de priority', async () => {
      mockServiceOrderRepo.findAll.mockResolvedValue(mockOrdersMixed);
      const params = { sortBy: 'createdAt', sortOrder: 'desc' };
      const result = await serviceOrderService.list(params);

      expect(mockServiceOrderRepo.findAll).toHaveBeenCalledWith(expect.objectContaining({
        orderBy: { createdAt: 'desc' }
      }));
      expect(result.serviceOrders).toEqual(mockOrdersMixed);
    });
  });

  describe('update', () => {
    it('deve atualizar uma ordem de serviço com sucesso quando a validação passar', async () => {
      const mockData = { description: 'Updated order' };
      const mockServiceOrder = { id: 1, ...mockData };

      mockValidator.validateUpdate.mockResolvedValue([]);
      mockServiceOrderRepo.update.mockResolvedValue(mockServiceOrder);

      const result = await serviceOrderService.update(1, mockData);

      expect(mockValidator.validateUpdate).toHaveBeenCalledWith(1);
      expect(mockServiceOrderRepo.update).toHaveBeenCalledWith(1, mockData);
      expect(result).toEqual({ serviceOrder: mockServiceOrder });
    });

    it('deve retornar erros quando a validação falhar', async () => {
      const mockData = { description: 'Updated order' };
      const validationErrors = ['Erro de validação na atualização'];

      mockValidator.validateUpdate.mockResolvedValue(validationErrors);

      const result = await serviceOrderService.update(1, mockData);

      expect(mockValidator.validateUpdate).toHaveBeenCalledWith(1);
      expect(mockServiceOrderRepo.update).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });
  });

  describe('restore', () => {
    it('deve restaurar uma ordem de serviço com sucesso quando a validação passar', async () => {
      const mockServiceOrder = { id: 1, description: 'Restored order' };

      mockValidator.validateRestore.mockResolvedValue([]);
      mockServiceOrderRepo.restore.mockResolvedValue(mockServiceOrder);

      const result = await serviceOrderService.restore(1);

      expect(mockValidator.validateRestore).toHaveBeenCalledWith(1);
      expect(mockServiceOrderRepo.restore).toHaveBeenCalledWith(1);
      expect(result).toEqual({ serviceOrder: mockServiceOrder });
    });

    it('deve retornar erros quando a validação falhar', async () => {
      const validationErrors = ['Erro de validação na restauração'];

      mockValidator.validateRestore.mockResolvedValue(validationErrors);

      const result = await serviceOrderService.restore(1);

      expect(mockValidator.validateRestore).toHaveBeenCalledWith(1);
      expect(mockServiceOrderRepo.restore).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro quando ordem de serviço não for encontrada na restauração', async () => {
      mockValidator.validateRestore.mockResolvedValue([]);
      mockServiceOrderRepo.restore.mockResolvedValue(null);

      const result = await serviceOrderService.restore(1);

      expect(mockServiceOrderRepo.restore).toHaveBeenCalledWith(1);
      expect(result).toEqual({ errors: ['Ordem de serviço não encontrada'] });
    });
  });

  describe('delete', () => {
    it('deve deletar uma ordem de serviço com sucesso quando a validação passar', async () => {
      mockValidator.validateDelete.mockResolvedValue([]);

      const result = await serviceOrderService.delete(1);

      expect(mockValidator.validateDelete).toHaveBeenCalledWith(1);
      expect(mockServiceOrderRepo.delete).toHaveBeenCalledWith(1);
      expect(result).toEqual({});
    });

    it('deve retornar erros quando a validação falhar', async () => {
      const validationErrors = ['Erro de validação na exclusão'];

      mockValidator.validateDelete.mockResolvedValue(validationErrors);

      const result = await serviceOrderService.delete(1);

      expect(mockValidator.validateDelete).toHaveBeenCalledWith(1);
      expect(mockServiceOrderRepo.delete).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });
  });

  describe('setMechanic', () => {
    it('deve atribuir um mecânico com sucesso quando a validação passar', async () => {
      const mockServiceOrder = { id: 1, mechanicId: 1 };

      mockValidator.validateSetMechanic.mockResolvedValue([]);
      mockServiceOrderRepo.setMechanic.mockResolvedValue(mockServiceOrder);

      const result = await serviceOrderService.setMechanic(1, 1);

      expect(mockValidator.validateSetMechanic).toHaveBeenCalledWith(1);
      expect(mockServiceOrderRepo.setMechanic).toHaveBeenCalledWith(1, 1);
      expect(result).toEqual({ serviceOrder: mockServiceOrder });
    });

    it('deve retornar erros quando a validação falhar', async () => {
      const validationErrors = ['Erro de validação na atribuição do mecânico'];

      mockValidator.validateSetMechanic.mockResolvedValue(validationErrors);

      const result = await serviceOrderService.setMechanic(1, 1);

      expect(mockValidator.validateSetMechanic).toHaveBeenCalledWith(1);
      expect(mockServiceOrderRepo.setMechanic).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro quando ordem de serviço não for encontrada na atribuição do mecânico', async () => {
      mockValidator.validateSetMechanic.mockResolvedValue([]);
      mockServiceOrderRepo.setMechanic.mockResolvedValue(null);

      const result = await serviceOrderService.setMechanic(1, 1);

      expect(mockServiceOrderRepo.setMechanic).toHaveBeenCalledWith(1, 1);
      expect(result).toEqual({ errors: ['Ordem de serviço não encontrada'] });
    });
  });

  describe('defineStatus', () => {
    it('deve definir status com sucesso quando a validação passar', async () => {
      const mockServiceOrder = {
        id: 1,
        proposal: {
          clientId: 10,
        },
        status: [
          {
            status: 'IN_PROGRESS',
            createdAt: new Date(),
          },
        ],
      };

      mockValidator.validateDefineStatus.mockResolvedValue([]);
      mockServiceOrderRepo.defineStatus.mockResolvedValue(mockServiceOrder);
      mockClientRepo.findById.mockResolvedValue({
        id: 10,
        user: {
          email: 'cliente@email.com',
        },
      });

      const result = await serviceOrderService.defineStatus(1, 'IN_PROGRESS');

      expect(mockValidator.validateDefineStatus).toHaveBeenCalledWith(1, 'IN_PROGRESS');
      expect(mockServiceOrderRepo.defineStatus).toHaveBeenCalledWith(1, 'IN_PROGRESS');
      expect(result).toEqual({ serviceOrder: mockServiceOrder });
    });

    it('deve retornar erros quando a validação falhar', async () => {
      const validationErrors = ['Erro de validação na definição do status'];

      mockValidator.validateDefineStatus.mockResolvedValue(validationErrors);

      const result = await serviceOrderService.defineStatus(1, 'INVALID_STATUS');

      expect(mockValidator.validateDefineStatus).toHaveBeenCalledWith(1, 'INVALID_STATUS');
      expect(mockServiceOrderRepo.defineStatus).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro quando ordem de serviço não for encontrada na definição do status', async () => {
      mockValidator.validateDefineStatus.mockResolvedValue([]);
      mockServiceOrderRepo.defineStatus.mockResolvedValue(null);

      const result = await serviceOrderService.defineStatus(1, 'FINISHED');

      expect(mockServiceOrderRepo.defineStatus).toHaveBeenCalledWith(1, 'FINISHED');
      expect(result).toEqual({ errors: ['Ordem de serviço não encontrada'] });
    });
  });

  describe('listByClient', () => {
    it('deve retornar ordens de serviço do cliente com sucesso quando a validação passar', async () => {
      const mockServiceOrders = [
        { id: 1, vehicle: { clientId: 1 } },
        { id: 2, vehicle: { clientId: 1 } },
      ];

      mockValidator.validateListByClient.mockResolvedValue([]);
      mockServiceOrderRepo.findByClientId.mockResolvedValue(mockServiceOrders);

      const result = await serviceOrderService.listByClient(1);

      expect(mockValidator.validateListByClient).toHaveBeenCalledWith(1);
      expect(mockServiceOrderRepo.findByClientId).toHaveBeenCalledWith(1);
      expect(result).toEqual({ serviceOrders: mockServiceOrders });
    });

    it('deve retornar erros quando a validação falhar', async () => {
      const validationErrors = ['Cliente não encontrado'];

      mockValidator.validateListByClient.mockResolvedValue(validationErrors);

      const result = await serviceOrderService.listByClient(999);

      expect(mockValidator.validateListByClient).toHaveBeenCalledWith(999);
      expect(mockServiceOrderRepo.findByClientId).not.toHaveBeenCalled();
      expect(result).toEqual({ errors: validationErrors });
    });

    it('deve retornar erro quando não houver ordens de serviço para o cliente', async () => {
      mockValidator.validateListByClient.mockResolvedValue([]);
      mockServiceOrderRepo.findByClientId.mockResolvedValue(null);

      const result = await serviceOrderService.listByClient(1);

      expect(mockServiceOrderRepo.findByClientId).toHaveBeenCalledWith(1);
      expect(result).toEqual({ errors: ['Nenhuma ordem de serviço encontrada para este cliente'] });
    });
  });

  describe('averageExecution', () => {
    it('deve calcular o tempo médio de execução corretamente', async () => {
      const mockServiceOrders = [
        {
          id: 1,
          createdAt: new Date('2024-01-01T10:00:00Z'),
          status: [
            { status: 'RECEIVED', createdAt: new Date('2024-01-01T10:00:00Z') },
            { status: 'FINISHED', createdAt: new Date('2024-01-01T12:00:00Z') },
          ],
        },
        {
          id: 2,
          createdAt: new Date('2024-01-02T09:00:00Z'),
          status: [
            { status: 'RECEIVED', createdAt: new Date('2024-01-02T09:00:00Z') },
            { status: 'FINISHED', createdAt: new Date('2024-01-02T11:30:00Z') },
          ],
        },
      ];

      mockServiceOrderRepo.past30days.mockResolvedValue(mockServiceOrders);

      const result = await serviceOrderService.averageExecution();

      expect(result).toBe('2.25 hora(s) em média nos últimos 30 dias.');
      expect(mockServiceOrderRepo.past30days).toHaveBeenCalled();
    });

    it('deve retornar 0 quando não houver ordens finalizadas', async () => {
      const mockServiceOrders = [
        {
          id: 1,
          createdAt: new Date('2024-01-01T10:00:00Z'),
          status: [
            { status: 'RECEIVED', createdAt: new Date('2024-01-01T10:00:00Z') },
          ],
        },
      ];

      mockServiceOrderRepo.past30days.mockResolvedValue(mockServiceOrders);

      const result = await serviceOrderService.averageExecution();

      expect(result).toBe(0);
    });

    it('deve retornar 0 quando não houver ordens nos últimos 30 dias', async () => {
      mockServiceOrderRepo.past30days.mockResolvedValue([]);

      const result = await serviceOrderService.averageExecution();

      expect(result).toBe(0);
    });

    it('deve lidar corretamente com múltiplos status e pegar o último FINISHED', async () => {
      const mockServiceOrders = [
        {
          id: 1,
          createdAt: new Date('2024-01-01T10:00:00Z'),
          status: [
            { status: 'RECEIVED', createdAt: new Date('2024-01-01T10:00:00Z') },
            { status: 'IN_PROGRESS', createdAt: new Date('2024-01-01T11:00:00Z') },
            { status: 'FINISHED', createdAt: new Date('2024-01-01T12:00:00Z') },
            { status: 'CANCELLED', createdAt: new Date('2024-01-01T13:00:00Z') },
          ],
        },
      ];

      mockServiceOrderRepo.past30days.mockResolvedValue(mockServiceOrders);

      const result = await serviceOrderService.averageExecution();

      expect(result).toBe('2.00 hora(s) em média nos últimos 30 dias.');
    });
  });
});