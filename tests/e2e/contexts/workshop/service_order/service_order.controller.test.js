import { ServiceOrderController } from '../../../../../src/contexts/workshop/service_order/presentation/controllers/service_order.controller.js';
import { ServiceOrderService } from '../../../../../src/contexts/workshop/service_order/application/services/service_order.service.js';

jest.mock('../../../../../src/contexts/workshop/service_order/application/services/service_order.service.js')
jest.mock('../../../../../src/contexts/workshop/service_order/infra/prisma/service_order.repository.js')
jest.mock('../../../../../src/contexts/workshop/services/infra/prisma/service.repository.js')
jest.mock('../../../../../src/contexts/workshop/mechanic/infra/prisma/mechanic.repository.js')
jest.mock('../../../../../src/contexts/workshop/vehicle/infra/prisma/vehicle.repository.js')
jest.mock('../../../../../src/contexts/workshop/client/infra/prisma/client.repository.js')
jest.mock('../../../../../src/contexts/inventory/inventory/infra/prisma/inventory.repository.js')
jest.mock('../../../../../src/contexts/workshop/client/application/services/client.service.js')
jest.mock('../../../../../src/contexts/workshop/vehicle/application/services/vehicle.service.js')

describe('ServiceOrderController', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    jest.clearAllMocks();

    mockReq = {
      body: {},
      params: {},
      query: {}
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      sendStatus: jest.fn().mockReturnThis()
    };
  });

  describe('create', () => {
    it('deve retornar 201 e a ordem de serviço criada com sucesso', async () => {
      const serviceOrderData = {
        description: 'Troca de óleo e filtro',
        vehicleId: 1,
        services: [1, 2],
        createProposal: true
      };

      const createdServiceOrder = {
        id: 1,
        ...serviceOrderData,
        createdAt: new Date(),
        updatedAt: new Date(),
        services: [
          { id: 1, serviceId: 1, service: { id: 1, name: 'Troca de Óleo', price: 150.5 } },
          { id: 2, serviceId: 2, service: { id: 2, name: 'Troca de Filtro', price: 80} }
        ],
        status: [{ status: 'RECEIVED' }]
      };

      mockReq.body = serviceOrderData;

      ServiceOrderService.prototype.create.mockResolvedValue({
        errors: null,
        serviceOrder: createdServiceOrder
      });

      await ServiceOrderController.create(mockReq, mockRes);

      expect(ServiceOrderService.prototype.create).toHaveBeenCalledWith(serviceOrderData);
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(createdServiceOrder);
    });

    it('deve retornar 400 com erros de validação', async () => {
      const invalidData = {
        description: '',
        vehicleId: null
      };

      const validationErrors = [
        'Descrição é obrigatória.',
        'Veículo é obrigatório.'
      ];

      mockReq.body = invalidData;

      ServiceOrderService.prototype.create.mockResolvedValue({
        errors: validationErrors,
        serviceOrder: null
      });

      await ServiceOrderController.create(mockReq, mockRes);

      expect(ServiceOrderService.prototype.create).toHaveBeenCalledWith(invalidData);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: validationErrors });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.body = {
        description: 'Troca de óleo',
        vehicleId: 1
      };

      ServiceOrderService.prototype.create.mockRejectedValue(new Error('Database error'));

      await ServiceOrderController.create(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('createFull', () => {
  it('deve retornar 201 e a ordem de serviço criada com sucesso', async () => {
    const serviceOrderData = {
      client: {
        name: 'John Doe',
        phone: '123456789',
        document: '12345678900',
        documentType: 'CPF'
      },
      vehicle: {
        make: 'Toyota',
        model: 'Corolla',
        year: 2022,
        vin: 'VIN123456',
        licensePlate: 'ABC1234'
      },
      serviceIds: [1, 2],
      description: 'Revisão completa',
      mechanicId: 1
    };

    const createdServiceOrder = {
      id: 1,
      clientId: 1,
      vehicleId: 1,
      services: [1, 2],
      description: 'Revisão completa',
      mechanicId: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    mockReq.body = serviceOrderData;

    ServiceOrderService.prototype.createFull.mockResolvedValue({
      serviceOrder: createdServiceOrder
    });

    await ServiceOrderController.createFull(mockReq, mockRes);

    expect(ServiceOrderService.prototype.createFull).toHaveBeenCalledWith(serviceOrderData);
    expect(mockRes.status).toHaveBeenCalledWith(201);
    expect(mockRes.json).toHaveBeenCalledWith(createdServiceOrder);
  });

  it('deve retornar 400 com erros de validação do serviço', async () => {
    const invalidData = {
      client: {
        name: 'John Doe',
        phone: '123456789',
        document: '12345678900',
        documentType: 'CPF'
      },
      vehicle: {
        make: 'Toyota',
        model: 'Corolla'
      },
      serviceIds: [1],
      description: 'Revisão'
    };

    const validationErrors = [
      'Marca é obrigatória',
      'VIN é obrigatório',
      'Placa é obrigatória'
    ];

    mockReq.body = invalidData;

    ServiceOrderService.prototype.createFull.mockResolvedValue({
      errors: validationErrors
    });

    await ServiceOrderController.createFull(mockReq, mockRes);

    expect(ServiceOrderService.prototype.createFull).toHaveBeenCalledWith(invalidData);
    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({ error: validationErrors });
  });

  it('deve retornar 500 em caso de erro interno', async () => {
    mockReq.body = {
      client: {
        name: 'John Doe',
        phone: '123456789',
        document: '12345678900',
        documentType: 'CPF'
      },
      vehicle: {
        make: 'Toyota',
        model: 'Corolla',
        year: 2022,
        vin: 'VIN123456',
        licensePlate: 'ABC1234'
      },
      serviceIds: [1],
      description: 'Revisão'
    };

    ServiceOrderService.prototype.createFull.mockRejectedValue(new Error('Database connection failed'));

    await ServiceOrderController.createFull(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
  });

  it('deve retornar 400 quando serviço não for encontrado', async () => {
    const serviceOrderData = {
      client: {
        name: 'John Doe',
        phone: '123456789',
        document: '12345678900',
        documentType: 'CPF'
      },
      vehicle: {
        make: 'Toyota',
        model: 'Corolla',
        year: 2022,
        vin: 'VIN123456',
        licensePlate: 'ABC1234'
      },
      serviceIds: [999],
      description: 'Revisão'
    };

    const serviceErrors = ['Serviço com ID 999 não encontrado.'];

    mockReq.body = serviceOrderData;

    ServiceOrderService.prototype.createFull.mockResolvedValue({
      errors: serviceErrors
    });

    await ServiceOrderController.createFull(mockReq, mockRes);

    expect(ServiceOrderService.prototype.createFull).toHaveBeenCalledWith(serviceOrderData);
    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({ error: serviceErrors });
  });
});

  describe('get', () => {
    it('deve retornar 200 e a ordem de serviço quando encontrada', async () => {
      const serviceOrderId = '1';
      const serviceOrder = {
        id: serviceOrderId,
        description: 'Troca de óleo',
        status: [{ status: 'RECEIVED' }],
        services: [],
        vehicle: { id: 1, plate: 'ABC123' },
        proposal: null
      };

      mockReq.params.id = serviceOrderId;

      ServiceOrderService.prototype.get.mockResolvedValue({
        errors: null,
        serviceOrder: serviceOrder
      });

      await ServiceOrderController.get(mockReq, mockRes);

      expect(ServiceOrderService.prototype.get).toHaveBeenCalledWith(serviceOrderId);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(serviceOrder);
    });

    it('deve retornar 404 quando ordem de serviço não for encontrada', async () => {
      const serviceOrderId = 'non-existent';

      mockReq.params.id = serviceOrderId;

      ServiceOrderService.prototype.get.mockResolvedValue({
        errors: ['Ordem de serviço não encontrada'],
        serviceOrder: null
      });

      await ServiceOrderController.get(mockReq, mockRes);

      expect(ServiceOrderService.prototype.get).toHaveBeenCalledWith(serviceOrderId);
      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Ordem de serviço não encontrada'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      ServiceOrderService.prototype.get.mockRejectedValue(new Error('Database error'));

      await ServiceOrderController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('list', () => {
    it('deve retornar 200 e lista de ordens de serviço', async () => {
      const serviceOrders = [
        { 
          id: 1, 
          description: 'Troca de Óleo',
          status: [{ status: 'RECEIVED' }],
          services: [],
          vehicle: { id: 1, plate: 'ABC123' },
          proposal: null
        },
        { 
          id: 2, 
          description: 'Alinhamento',
          status: [{ status: 'IN_PROGRESS' }],
          services: [],
          vehicle: { id: 2, plate: 'DEF456' },
          proposal: null
        }
      ];

      ServiceOrderService.prototype.list.mockResolvedValue({
        serviceOrders: serviceOrders
      });

      await ServiceOrderController.list(mockReq, mockRes);

      expect(ServiceOrderService.prototype.list).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(serviceOrders);
    });

    it('deve retornar 200 com array vazio quando não houver ordens de serviço', async () => {
      ServiceOrderService.prototype.list.mockResolvedValue({
        serviceOrders: []
      });

      await ServiceOrderController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith([]);
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      ServiceOrderService.prototype.list.mockRejectedValue(new Error('Database error'));

      await ServiceOrderController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('update', () => {
    it('deve retornar 200 e ordem de serviço atualizada com sucesso', async () => {
      const serviceOrderId = '1';
      const updateData = { 
        description: 'Troca de óleo completa',
        services: [1, 2, 3]
      };
      const updatedServiceOrder = {
        id: serviceOrderId,
        description: 'Troca de óleo completa',
        status: [{ status: 'RECEIVED' }],
        services: [
          { serviceId: 1, service: { name: 'Troca de Óleo' } },
          { serviceId: 2, service: { name: 'Troca de Filtro' } },
          { serviceId: 3, service: { name: 'Limpeza' } }
        ],
        vehicle: { id: 1, plate: 'ABC123' },
        proposal: null
      };

      mockReq.params.id = serviceOrderId;
      mockReq.body = updateData;

      ServiceOrderService.prototype.update.mockResolvedValue({
        errors: null,
        serviceOrder: updatedServiceOrder
      });

      await ServiceOrderController.update(mockReq, mockRes);

      expect(ServiceOrderService.prototype.update).toHaveBeenCalledWith(serviceOrderId, updateData);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(updatedServiceOrder);
    });

    it('deve retornar 400 com erros de validação no update', async () => {
      const serviceOrderId = '1';
      const invalidUpdate = { 
        description: '',
        services: []
      };

      mockReq.params.id = serviceOrderId;
      mockReq.body = invalidUpdate;

      ServiceOrderService.prototype.update.mockResolvedValue({
        errors: ['Descrição é obrigatória.', 'É necessário selecionar pelo menos um serviço.'],
        serviceOrder: null
      });

      await ServiceOrderController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ 
        error: ['Descrição é obrigatória.', 'É necessário selecionar pelo menos um serviço.'] 
      });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      mockReq.body = { description: 'Descrição atualizada' };

      ServiceOrderService.prototype.update.mockRejectedValue(new Error('Database error'));

      await ServiceOrderController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('restore', () => {
    it('deve retornar 200 e ordem de serviço restaurada com sucesso', async () => {
      const serviceOrderId = '1';
      const restoredServiceOrder = {
        id: serviceOrderId,
        description: 'Ordem de Serviço Restaurada',
        status: [{ status: 'RECEIVED' }],
        services: [],
        vehicle: { id: 1, plate: 'ABC123' },
        proposal: null,
        deletedAt: null
      };

      mockReq.params.id = serviceOrderId;

      ServiceOrderService.prototype.restore.mockResolvedValue({
        errors: null,
        serviceOrder: restoredServiceOrder
      });

      await ServiceOrderController.restore(mockReq, mockRes);

      expect(ServiceOrderService.prototype.restore).toHaveBeenCalledWith(serviceOrderId);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(restoredServiceOrder);
    });

    it('deve retornar 400 com erros ao restaurar ordem de serviço', async () => {
      const serviceOrderId = 'non-existent';

      mockReq.params.id = serviceOrderId;

      ServiceOrderService.prototype.restore.mockResolvedValue({
        errors: ['Ordem de serviço não encontrada'],
        serviceOrder: null
      });

      await ServiceOrderController.restore(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Ordem de serviço não encontrada'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      ServiceOrderService.prototype.restore.mockRejectedValue(new Error('Database error'));

      await ServiceOrderController.restore(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('delete', () => {
    it('deve retornar 204 quando ordem de serviço for deletada com sucesso', async () => {
      const serviceOrderId = '1';

      mockReq.params.id = serviceOrderId;

      ServiceOrderService.prototype.delete.mockResolvedValue({
        errors: null
      });

      await ServiceOrderController.delete(mockReq, mockRes);

      expect(ServiceOrderService.prototype.delete).toHaveBeenCalledWith(serviceOrderId);
      expect(mockRes.sendStatus).toHaveBeenCalledWith(204);
    });

    it('deve retornar 400 com erros ao deletar ordem de serviço', async () => {
      const serviceOrderId = 'non-existent';

      mockReq.params.id = serviceOrderId;

      ServiceOrderService.prototype.delete.mockResolvedValue({
        errors: ['Ordem de serviço não encontrada']
      });

      await ServiceOrderController.delete(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Ordem de serviço não encontrada'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      ServiceOrderService.prototype.delete.mockRejectedValue(new Error('Database error'));

      await ServiceOrderController.delete(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('setMechanic', () => {
    it('deve retornar 200 e ordem de serviço quando mecânico for atribuído com sucesso', async () => {
      const serviceOrderId = '1';
      const mechanicData = { mechanicId: 1 };
      const serviceOrder = {
        id: serviceOrderId,
        description: 'Troca de óleo',
        mechanicId: 1,
        mechanic: { id: 1, name: 'João Silva' },
        status: [{ status: 'IN_PROGRESS' }],
        services: [],
        vehicle: { id: 1, plate: 'ABC123' },
        proposal: null
      };

      mockReq.params.id = serviceOrderId;
      mockReq.body = mechanicData;

      ServiceOrderService.prototype.setMechanic.mockResolvedValue({
        errors: null,
        serviceOrder: serviceOrder
      });

      await ServiceOrderController.setMechanic(mockReq, mockRes);

      expect(ServiceOrderService.prototype.setMechanic).toHaveBeenCalledWith(serviceOrderId, 1);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(serviceOrder);
    });

    it('deve retornar 400 com erros ao atribuir mecânico', async () => {
      const serviceOrderId = '1';
      const mechanicData = { mechanicId: 999 };

      mockReq.params.id = serviceOrderId;
      mockReq.body = mechanicData;

      ServiceOrderService.prototype.setMechanic.mockResolvedValue({
        errors: ['Mecânico não encontrado'],
        serviceOrder: null
      });

      await ServiceOrderController.setMechanic(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Mecânico não encontrado'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      mockReq.body = { mechanicId: 1 };

      ServiceOrderService.prototype.setMechanic.mockRejectedValue(new Error('Database error'));

      await ServiceOrderController.setMechanic(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('defineStatus', () => {
    it('deve retornar 200 e ordem de serviço quando status for definido com sucesso', async () => {
      const serviceOrderId = '1';
      const statusData = { status: 'FINISHED' };
      const serviceOrder = {
        id: serviceOrderId,
        description: 'Troca de óleo',
        status: [{ status: 'FINISHED' }],
        services: [],
        vehicle: { id: 1, plate: 'ABC123' },
        proposal: null
      };

      mockReq.params.id = serviceOrderId;
      mockReq.body = statusData;

      ServiceOrderService.prototype.defineStatus.mockResolvedValue({
        errors: null,
        serviceOrder: serviceOrder
      });

      await ServiceOrderController.defineStatus(mockReq, mockRes);

      expect(ServiceOrderService.prototype.defineStatus).toHaveBeenCalledWith(serviceOrderId, 'FINISHED');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(serviceOrder);
    });

    it('deve retornar 400 com erros ao definir status', async () => {
      const serviceOrderId = '1';
      const statusData = { status: 'INVALID_STATUS' };

      mockReq.params.id = serviceOrderId;
      mockReq.body = statusData;

      ServiceOrderService.prototype.defineStatus.mockResolvedValue({
        errors: ['Status inválido'],
        serviceOrder: null
      });

      await ServiceOrderController.defineStatus(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Status inválido'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      mockReq.body = { status: 'FINISHED' };

      ServiceOrderService.prototype.defineStatus.mockRejectedValue(new Error('Database error'));

      await ServiceOrderController.defineStatus(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('listByClient', () => {
    it('deve retornar 200 e as ordens de serviço do cliente quando encontradas', async () => {
      const clientId = '1';
      const serviceOrders = [
        { 
          id: 1, 
          description: 'Troca de Óleo',
          status: [{ status: 'RECEIVED' }],
          services: [],
          vehicle: { id: 1, plate: 'ABC123', clientId: 1 },
          proposal: null
        },
        { 
          id: 2, 
          description: 'Alinhamento',
          status: [{ status: 'IN_PROGRESS' }],
          services: [],
          vehicle: { id: 2, plate: 'DEF456', clientId: 1 },
          proposal: null
        }
      ];

      mockReq.params.clientId = clientId;

      ServiceOrderService.prototype.listByClient.mockResolvedValue({
        errors: null,
        serviceOrders: serviceOrders
      });

      await ServiceOrderController.listByClient(mockReq, mockRes);

      expect(ServiceOrderService.prototype.listByClient).toHaveBeenCalledWith(clientId);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(serviceOrders);
    });

    it('deve retornar 404 quando não houver ordens para o cliente', async () => {
      const clientId = '999';

      mockReq.params.clientId = clientId;

      ServiceOrderService.prototype.listByClient.mockResolvedValue({
        errors: ['Nenhuma ordem de serviço encontrada para este cliente'],
        serviceOrders: null
      });

      await ServiceOrderController.listByClient(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Nenhuma ordem de serviço encontrada para este cliente'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.clientId = '1';

      ServiceOrderService.prototype.listByClient.mockRejectedValue(new Error('Database error'));

      await ServiceOrderController.listByClient(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('averageExecution', () => {
    it('deve retornar 200 e o tempo médio de execução', async () => {
      const averageTime = '2.50 hora(s) em média nos últimos 30 dias.';

      ServiceOrderService.prototype.averageExecution.mockResolvedValue(averageTime);

      await ServiceOrderController.averageExecution(mockReq, mockRes);

      expect(ServiceOrderService.prototype.averageExecution).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(averageTime);
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      ServiceOrderService.prototype.averageExecution.mockRejectedValue(new Error('Database error'));

      await ServiceOrderController.averageExecution(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('Edge Cases', () => {
    it('deve lidar com body vazio no create', async () => {
      mockReq.body = {};

      ServiceOrderService.prototype.create.mockResolvedValue({
        errors: [
          'Descrição é obrigatória.',
          'Veículo é obrigatório.'
        ],
        serviceOrder: null
      });

      await ServiceOrderController.create(mockReq, mockRes);

      expect(ServiceOrderService.prototype.create).toHaveBeenCalledWith({});
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('deve lidar com ID vazio no get', async () => {
      mockReq.params.id = '';

      ServiceOrderService.prototype.get.mockResolvedValue({
        errors: ['Ordem de serviço não encontrada'],
        serviceOrder: null
      });

      await ServiceOrderController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('deve lidar com erro inesperado no service', async () => {
      mockReq.params.id = '1';

      ServiceOrderService.prototype.get.mockRejectedValue('String error');

      await ServiceOrderController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });

    it('deve lidar com services como array vazio no create', async () => {
      const serviceOrderData = {
        description: 'Ordem sem serviços',
        vehicleId: 1,
        services: []
      };

      mockReq.body = serviceOrderData;

      ServiceOrderService.prototype.create.mockResolvedValue({
        errors: ['É necessário selecionar pelo menos um serviço.'],
        serviceOrder: null
      });

      await ServiceOrderController.create(mockReq, mockRes);

      expect(ServiceOrderService.prototype.create).toHaveBeenCalledWith(serviceOrderData);
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('deve lidar com proposta criada automaticamente', async () => {
      const serviceOrderData = {
        description: 'Troca de óleo',
        vehicleId: 1,
        services: [1, 2],
        createProposal: true
      };

      const createdServiceOrder = {
        id: 1,
        ...serviceOrderData,
        proposal: { id: 1, title: 'Serviço para 1', totalAmount: 230.5 }
      };

      mockReq.body = serviceOrderData;

      ServiceOrderService.prototype.create.mockResolvedValue({
        errors: null,
        serviceOrder: createdServiceOrder
      });

      await ServiceOrderController.create(mockReq, mockRes);

      expect(ServiceOrderService.prototype.create).toHaveBeenCalledWith(serviceOrderData);
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(createdServiceOrder);
    });
  });
});