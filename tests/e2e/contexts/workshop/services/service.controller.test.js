import { ServiceController } from '../../../../../src/contexts/workshop/services/presentation/controllers/service.controller.js';
import { ServicesService } from '../../../../../src/contexts/workshop/services/application/services/services.service.js';

jest.mock('../../../../../src/contexts/workshop/services/application/services/services.service.js');
jest.mock('../../../../../src/contexts/workshop/services/infra/prisma/service.repository.js');
jest.mock('../../../../../src/contexts/inventory/resources/infra/prisma/resource.repository.js');

describe('ServiceController', () => {
  let mockReq;
  let mockRes;
  let mockNext;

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

    mockNext = jest.fn();
  });

  describe('create', () => {
    it('deve retornar 201 e o serviço criado com sucesso', async () => {
      const serviceData = {
        name: 'Troca de Óleo',
        description: 'Troca completa de óleo do motor',
        price: 150.50,
        resources: [1, 2]
      };

      const createdService = {
        id: 1,
        ...serviceData,
        createdAt: new Date(),
        updatedAt: new Date(),
        serviceResources: [
          { id: 1, resourceId: 1, resource: { id: 1, name: 'Óleo' } },
          { id: 2, resourceId: 2, resource: { id: 2, name: 'Filtro' } }
        ]
      };

      mockReq.body = serviceData;

      ServicesService.prototype.create.mockResolvedValue({
        errors: null,
        service: createdService
      });

      await ServiceController.create(mockReq, mockRes);

      expect(ServicesService.prototype.create).toHaveBeenCalledWith(serviceData);
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(createdService);
    });

    it('deve retornar 400 com erros de validação', async () => {
      const invalidData = {
        name: '',
        description: '',
        price: -10,
        resources: []
      };

      const validationErrors = [
        'Nome é obrigatório e deve ser uma string não vazia.',
        'Descrição é obrigatória e deve ser uma string não vazia.',
        'Preço é obrigatório e deve ser um número não negativo.',
        'resources é obrigatório e deve ser um array não vazio.'
      ];

      mockReq.body = invalidData;

      ServicesService.prototype.create.mockResolvedValue({
        errors: validationErrors,
        service: null
      });

      await ServiceController.create(mockReq, mockRes);

      expect(ServicesService.prototype.create).toHaveBeenCalledWith(invalidData);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: validationErrors });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.body = {
        name: 'Troca de Óleo',
        description: 'Descrição',
        price: 100,
        resources: [1]
      };

      ServicesService.prototype.create.mockRejectedValue(new Error('Database error'));

      await ServiceController.create(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('get', () => {
    it('deve retornar 200 e o serviço quando encontrado', async () => {
      const serviceId = '1';
      const service = {
        id: serviceId,
        name: 'Troca de Óleo',
        description: 'Troca completa de óleo do motor',
        price: 150.50,
        serviceResources: [],
        serviceOrders: []
      };

      mockReq.params.id = serviceId;

      ServicesService.prototype.get.mockResolvedValue({
        errors: null,
        service: service
      });

      await ServiceController.get(mockReq, mockRes);

      expect(ServicesService.prototype.get).toHaveBeenCalledWith(serviceId);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(service);
    });

    it('deve retornar 404 quando serviço não for encontrado', async () => {
      const serviceId = 'non-existent';

      mockReq.params.id = serviceId;

      ServicesService.prototype.get.mockResolvedValue({
        errors: ['Serviço não encontrado'],
        service: null
      });

      await ServiceController.get(mockReq, mockRes);

      expect(ServicesService.prototype.get).toHaveBeenCalledWith(serviceId);
      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Serviço não encontrado'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      ServicesService.prototype.get.mockRejectedValue(new Error('Database error'));

      await ServiceController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('list', () => {
    it('deve retornar 200 e lista de serviços', async () => {
      const services = [
        { 
          id: 1, 
          name: 'Troca de Óleo', 
          description: 'Troca completa de óleo do motor',
          price: 150.50,
          serviceResources: [],
          serviceOrders: []
        },
        { 
          id: 2, 
          name: 'Alinhamento', 
          description: 'Alinhamento de direção',
          price: 80.00,
          serviceResources: [],
          serviceOrders: []
        }
      ];

      ServicesService.prototype.list.mockResolvedValue({
        services: services
      });

      await ServiceController.list(mockReq, mockRes);

      expect(ServicesService.prototype.list).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(services);
    });

    it('deve retornar 200 com array vazio quando não houver serviços', async () => {
      ServicesService.prototype.list.mockResolvedValue({
        services: []
      });

      await ServiceController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith([]);
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      ServicesService.prototype.list.mockRejectedValue(new Error('Database error'));

      await ServiceController.list(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('update', () => {
    it('deve retornar 200 e serviço atualizado com sucesso', async () => {
      const serviceId = '1';
      const updateData = { 
        name: 'Troca de Óleo Premium',
        price: 200.00
      };
      const updatedService = {
        id: serviceId,
        name: 'Troca de Óleo Premium',
        description: 'Troca completa de óleo do motor',
        price: 200.00,
        serviceResources: [],
        serviceOrders: []
      };

      mockReq.params.id = serviceId;
      mockReq.body = updateData;

      ServicesService.prototype.update.mockResolvedValue({
        errors: null,
        service: updatedService
      });

      await ServiceController.update(mockReq, mockRes);

      expect(ServicesService.prototype.update).toHaveBeenCalledWith(serviceId, updateData);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(updatedService);
    });

    it('deve retornar 400 com erros de validação no update', async () => {
      const serviceId = '1';
      const invalidUpdate = { 
        name: 'Serviço Existente',
        price: -50
      };

      mockReq.params.id = serviceId;
      mockReq.body = invalidUpdate;

      ServicesService.prototype.update.mockResolvedValue({
        errors: ['Já existe um serviço com este nome.', 'Preço deve ser um número não negativo.'],
        service: null
      });

      await ServiceController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ 
        error: ['Já existe um serviço com este nome.', 'Preço deve ser um número não negativo.'] 
      });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';
      mockReq.body = { name: 'Serviço Atualizado' };

      ServicesService.prototype.update.mockRejectedValue(new Error('Database error'));

      await ServiceController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('restore', () => {
    it('deve retornar 200 e serviço restaurado com sucesso', async () => {
      const serviceId = '1';
      const restoredService = {
        id: serviceId,
        name: 'Serviço Restaurado',
        description: 'Descrição',
        price: 100,
        deletedAt: null,
        serviceResources: [],
        serviceOrders: []
      };

      mockReq.params.id = serviceId;

      ServicesService.prototype.restore.mockResolvedValue({
        errors: null,
        service: restoredService
      });

      await ServiceController.restore(mockReq, mockRes);

      expect(ServicesService.prototype.restore).toHaveBeenCalledWith(serviceId);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(restoredService);
    });

    it('deve retornar 400 com erros ao restaurar serviço', async () => {
      const serviceId = 'non-existent';

      mockReq.params.id = serviceId;

      ServicesService.prototype.restore.mockResolvedValue({
        errors: ['Serviço não encontrado'],
        service: null
      });

      await ServiceController.restore(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Serviço não encontrado'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      ServicesService.prototype.restore.mockRejectedValue(new Error('Database error'));

      await ServiceController.restore(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('delete', () => {
    it('deve retornar 204 quando serviço for deletado com sucesso', async () => {
      const serviceId = '1';

      mockReq.params.id = serviceId;

      ServicesService.prototype.delete.mockResolvedValue({
        errors: null
      });

      await ServiceController.delete(mockReq, mockRes);

      expect(ServicesService.prototype.delete).toHaveBeenCalledWith(serviceId);
      expect(mockRes.sendStatus).toHaveBeenCalledWith(204);
    });

    it('deve retornar 400 com erros ao deletar serviço', async () => {
      const serviceId = 'non-existent';

      mockReq.params.id = serviceId;

      ServicesService.prototype.delete.mockResolvedValue({
        errors: ['Serviço não encontrado']
      });

      await ServiceController.delete(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ['Serviço não encontrado'] });
    });

    it('deve retornar 500 em caso de erro interno', async () => {
      mockReq.params.id = '1';

      ServicesService.prototype.delete.mockRejectedValue(new Error('Database error'));

      await ServiceController.delete(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('Edge Cases', () => {
    it('deve lidar com body vazio no create', async () => {
      mockReq.body = {};

      ServicesService.prototype.create.mockResolvedValue({
        errors: [
          'Nome é obrigatório e deve ser uma string não vazia.',
          'Descrição é obrigatória e deve ser uma string não vazia.',
          'Preço é obrigatório e deve ser um número não negativo.',
          'resources é obrigatório e deve ser um array não vazio.'
        ],
        service: null
      });

      await ServiceController.create(mockReq, mockRes);

      expect(ServicesService.prototype.create).toHaveBeenCalledWith({});
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('deve lidar com ID vazio no get', async () => {
      mockReq.params.id = '';

      ServicesService.prototype.get.mockResolvedValue({
        errors: ['Serviço não encontrado'],
        service: null
      });

      await ServiceController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('deve lidar com erro inesperado no service', async () => {
      mockReq.params.id = '1';

      ServicesService.prototype.get.mockRejectedValue('String error');

      await ServiceController.get(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });

    it('deve lidar com resources como array vazio no create', async () => {
      const serviceData = {
        name: 'Serviço sem Recursos',
        description: 'Descrição',
        price: 100,
        resources: []
      };

      mockReq.body = serviceData;

      ServicesService.prototype.create.mockResolvedValue({
        errors: ['resources é obrigatório e deve ser um array não vazio.'],
        service: null
      });

      await ServiceController.create(mockReq, mockRes);

      expect(ServicesService.prototype.create).toHaveBeenCalledWith(serviceData);
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('deve lidar com preço zero no update', async () => {
      const serviceId = '1';
      const updateData = { price: 0 };

      mockReq.params.id = serviceId;
      mockReq.body = updateData;

      ServicesService.prototype.update.mockResolvedValue({
        errors: null,
        service: { 
          id: 1, 
          name: 'Serviço Grátis', 
          description: 'Descrição',
          price: 0 
        }
      });

      await ServiceController.update(mockReq, mockRes);

      expect(ServicesService.prototype.update).toHaveBeenCalledWith(serviceId, updateData);
      expect(mockRes.status).toHaveBeenCalledWith(200);
    });
  });

  describe('Validação de Recursos', () => {
    it('deve lidar com recursos inexistentes no create', async () => {
      const serviceData = {
        name: 'Serviço com Recursos Inválidos',
        description: 'Descrição',
        price: 100,
        resources: [999, 1000]
      };

      mockReq.body = serviceData;

      ServicesService.prototype.create.mockResolvedValue({
        errors: [
          'Recurso com ID 999 não encontrado.',
          'Recurso com ID 1000 não encontrado.'
        ],
        service: null
      });

      await ServiceController.create(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: [
          'Recurso com ID 999 não encontrado.',
          'Recurso com ID 1000 não encontrado.'
        ]
      });
    });

    it('deve lidar com recursos inexistentes no update', async () => {
      const serviceId = '1';
      const updateData = {
        resources: [999]
      };

      mockReq.params.id = serviceId;
      mockReq.body = updateData;

      ServicesService.prototype.update.mockResolvedValue({
        errors: ['Recurso com ID 999 não encontrado.'],
        service: null
      });

      await ServiceController.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: ['Recurso com ID 999 não encontrado.']
      });
    });
  });
});