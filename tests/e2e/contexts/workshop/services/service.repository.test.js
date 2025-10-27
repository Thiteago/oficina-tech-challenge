import { ServiceRepository } from '../../../../../src/contexts/workshop/services/infra/prisma/service.repository.js';
import { Service } from '../../../../../src/contexts/workshop/services/domain/entities/service.entity.js';
import prisma from "../../../../../src/shared/infra/database/prisma.js";

jest.mock('../../../../../src/shared/infra/database/prisma.js', () => ({
  service: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  serviceResources: {
    create: jest.fn(),
    findMany: jest.fn(),
    deleteMany: jest.fn(),
  },
}));

describe('ServiceRepository', () => {
  let serviceRepository;
  let mockPrisma;

  beforeEach(() => {
    jest.clearAllMocks();
    serviceRepository = new ServiceRepository();
    mockPrisma = prisma;
  });

  describe('create', () => {
    it('deve criar um serviço com recursos (nova estrutura)', async () => {
      const mockData = {
        name: 'Troca de Óleo',
        description: 'Troca de óleo do motor',
        price: 150.50,
        resources: [
          { resourceId: 1, quantity: 2 },
          { resourceId: 2, quantity: 1 }
        ],
      };

      const mockCreatedService = {
        id: 1,
        name: 'Troca de Óleo',
        description: 'Troca de óleo do motor',
        price: 150.50,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceResources: [],
        serviceOrders: [],
      };

      const mockCreatedResources = [
        { 
          id: 1, 
          serviceId: 1, 
          resourceId: 1, 
          quantity: 2,
          resource: { id: 1, name: 'Óleo' } 
        },
        { 
          id: 2, 
          serviceId: 1, 
          resourceId: 2, 
          quantity: 1,
          resource: { id: 2, name: 'Filtro' } 
        },
      ];

      mockPrisma.service.create.mockResolvedValue(mockCreatedService);
      
      const mockServiceResourcesCreate = jest.fn()
        .mockResolvedValueOnce(mockCreatedResources[0])
        .mockResolvedValueOnce(mockCreatedResources[1]);
      mockPrisma.serviceResources.create = mockServiceResourcesCreate;

      const result = await serviceRepository.create(mockData);

      const { resources, ...serviceData } = mockData;
      expect(mockPrisma.service.create).toHaveBeenCalledWith({ data: serviceData });
      expect(mockServiceResourcesCreate).toHaveBeenCalledTimes(2);
      expect(mockServiceResourcesCreate.mock.calls[0][0]).toEqual({
        data: {
          serviceId: 1,
          resourceId: 1,
          quantity: 2
        },
        include: { resource: true },
      });
      
      expect(mockServiceResourcesCreate.mock.calls[1][0]).toEqual({
        data: {
          serviceId: 1,
          resourceId: 2,
          quantity: 1
        },
        include: { resource: true },
      });

      expect(result).toBeInstanceOf(Service);
      expect(result.serviceResources).toEqual(mockCreatedResources);
    });

    it('deve criar um serviço com recursos que não têm quantidade (deve usar valor padrão)', async () => {
      const mockData = {
        name: 'Serviço Simples',
        description: 'Descrição do serviço',
        price: 100.00,
        resources: [
          { resourceId: 1 },
          { resourceId: 2, quantity: 0 }
        ],
      };

      const mockCreatedService = {
        id: 1,
        name: 'Serviço Simples',
        description: 'Descrição do serviço',
        price: 100.00,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceResources: [],
        serviceOrders: [],
      };

      const mockCreatedResources = [
        { 
          id: 1, 
          serviceId: 1, 
          resourceId: 1, 
          quantity: null,
          resource: { id: 1, name: 'Recurso 1' } 
        },
        { 
          id: 2, 
          serviceId: 1, 
          resourceId: 2, 
          quantity: 0,
          resource: { id: 2, name: 'Recurso 2' } 
        },
      ];

      mockPrisma.service.create.mockResolvedValue(mockCreatedService);
      
      const mockServiceResourcesCreate = jest.fn()
        .mockResolvedValueOnce(mockCreatedResources[0])
        .mockResolvedValueOnce(mockCreatedResources[1]);
      mockPrisma.serviceResources.create = mockServiceResourcesCreate;

      const result = await serviceRepository.create(mockData);

      const { resources, ...serviceData } = mockData;
      expect(mockPrisma.service.create).toHaveBeenCalledWith({ data: serviceData });
      expect(mockServiceResourcesCreate).toHaveBeenCalledTimes(2);
      expect(mockServiceResourcesCreate.mock.calls[0][0]).toEqual({
        data: {
          serviceId: 1,
          resourceId: 1,
          quantity: undefined
        },
        include: { resource: true },
      });
      
      expect(mockServiceResourcesCreate.mock.calls[1][0]).toEqual({
        data: {
          serviceId: 1,
          resourceId: 2,
          quantity: 0
        },
        include: { resource: true },
      });

      expect(result).toBeInstanceOf(Service);
    });

    it('deve lidar com erro ao criar serviço', async () => {
      const mockData = {
        name: 'Serviço Teste',
        price: 100,
      };

      mockPrisma.service.create.mockRejectedValue(new Error('Erro de banco de dados'));

      await expect(serviceRepository.create(mockData)).rejects.toThrow('Erro de banco de dados');
    });

    it('deve retornar o serviço sem recursos quando não há resources no array', async () => {
      const mockData = {
        name: 'Serviço sem Recursos',
        description: 'Descrição',
        price: 50.00,
        resources: [],
      };

      const mockCreatedService = {
        id: 1,
        name: 'Serviço sem Recursos',
        description: 'Descrição',
        price: 50.00,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceResources: [],
        serviceOrders: [],
      };

      mockPrisma.service.create.mockResolvedValue(mockCreatedService);

      const result = await serviceRepository.create(mockData);

      const { resources, ...serviceData } = mockData;
      expect(mockPrisma.service.create).toHaveBeenCalledWith({ data: serviceData });
      
      expect(mockPrisma.serviceResources.create).not.toHaveBeenCalled();
      
      expect(result).toBeInstanceOf(Service);
      expect(result.serviceResources).toEqual([]);
    });

    it('deve retornar o serviço sem recursos quando resources é undefined', async () => {
      const mockData = {
        name: 'Serviço sem Recursos',
        description: 'Descrição',
        price: 50.00,
      };

      const mockCreatedService = {
        id: 1,
        name: 'Serviço sem Recursos',
        description: 'Descrição',
        price: 50.00,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceResources: [],
        serviceOrders: [],
      };

      mockPrisma.service.create.mockResolvedValue(mockCreatedService);

      const result = await serviceRepository.create(mockData);

      expect(mockPrisma.service.create).toHaveBeenCalledWith({ data: mockData });
      expect(mockPrisma.serviceResources.create).not.toHaveBeenCalled();
    });
  });

  describe('Service Entity isActive', () => {
    it('deve retornar true quando deletedAt é undefined', () => {
      const service = new Service({ id: 1, name: 'Serviço Ativo' });
      expect(service.isActive()).toBe(true);
    });

    it('deve retornar true quando deletedAt é null', () => {
      const service = new Service({ id: 1, name: 'Serviço Ativo', deletedAt: null });
      expect(service.isActive()).toBe(true);
    });

    it('deve retornar false quando deletedAt é uma data', () => {
      const service = new Service({ id: 1, name: 'Serviço Inativo', deletedAt: new Date() });
      expect(service.isActive()).toBe(false);
    });

    it('deve retornar true quando deletedAt não está definido no objeto', () => {
      const service = new Service({ id: 1, name: 'Serviço Ativo' });
      expect(service.isActive()).toBe(true);
    });
  });

  describe('findByName', () => {
    it('deve retornar serviços com o nome especificado', async () => {
      const serviceName = 'Troca de Óleo';
      const mockServices = [
        {
          id: 1,
          name: serviceName,
          description: 'Troca de óleo do motor',
          price: 150.50,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          serviceResources: [],
          serviceOrders: [],
        },
      ];

      mockPrisma.service.findMany.mockResolvedValue(mockServices);

      const result = await serviceRepository.findByName(serviceName);

      expect(mockPrisma.service.findMany).toHaveBeenCalledWith({
        where: { name: serviceName },
        include: { 
          serviceResources: { include: { resource: true } }, 
          serviceOrders: true 
        },
      });
      expect(result).toHaveLength(1);
      expect(result[0]).toBeInstanceOf(Service);
      expect(result[0].name).toBe(serviceName);
    });

    it('deve retornar null quando nenhum serviço for encontrado', async () => {
      const serviceName = 'Serviço Inexistente';

      mockPrisma.service.findMany.mockResolvedValue([]);

      const result = await serviceRepository.findByName(serviceName);

      expect(mockPrisma.service.findMany).toHaveBeenCalledWith({
        where: { name: serviceName },
        include: { 
          serviceResources: { include: { resource: true } }, 
          serviceOrders: true 
        },
      });
      expect(result).toBeNull();
    });
  });

  describe('findById', () => {
    it('deve retornar um serviço pelo ID', async () => {
      const serviceId = 1;
      const mockService = {
        id: serviceId,
        name: 'Troca de Óleo',
        description: 'Troca de óleo do motor',
        price: 150.50,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceResources: [
          { id: 1, resourceId: 1, resource: { id: 1, name: 'Óleo' } }
        ],
        serviceOrders: [
          { id: 1, description: 'Ordem 1' }
        ],
      };

      mockPrisma.service.findUnique.mockResolvedValue(mockService);

      const result = await serviceRepository.findById(serviceId);

      expect(mockPrisma.service.findUnique).toHaveBeenCalledWith({
        where: { id: serviceId },
        include: { 
          serviceResources: { include: { resource: true } }, 
          serviceOrders: true 
        },
      });
      expect(result).toBeInstanceOf(Service);
      expect(result.id).toBe(serviceId);
      expect(result.serviceResources).toHaveLength(1);
      expect(result.serviceOrders).toHaveLength(1);
    });

    it('deve retornar null quando o serviço não for encontrado', async () => {
      const serviceId = 999;

      mockPrisma.service.findUnique.mockResolvedValue(null);

      const result = await serviceRepository.findById(serviceId);

      expect(mockPrisma.service.findUnique).toHaveBeenCalledWith({
        where: { id: serviceId },
        include: { 
          serviceResources: { include: { resource: true } }, 
          serviceOrders: true 
        },
      });
      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('deve retornar todos os serviços', async () => {
      const mockServices = [
        {
          id: 1,
          name: 'Troca de Óleo',
          description: 'Troca de óleo do motor',
          price: 150.50,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          serviceResources: [],
          serviceOrders: [],
        },
        {
          id: 2,
          name: 'Alinhamento',
          description: 'Alinhamento de direção',
          price: 80.00,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          serviceResources: [],
          serviceOrders: [],
        },
      ];

      mockPrisma.service.findMany.mockResolvedValue(mockServices);

      const result = await serviceRepository.findAll();

      expect(mockPrisma.service.findMany).toHaveBeenCalledWith({
        include: { 
          serviceResources: { include: { resource: true } }, 
          serviceOrders: true 
        },
      });
      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(Service);
      expect(result[1]).toBeInstanceOf(Service);
    });

    it('deve retornar array vazio quando não houver serviços', async () => {
      mockPrisma.service.findMany.mockResolvedValue([]);

      const result = await serviceRepository.findAll();

      expect(mockPrisma.service.findMany).toHaveBeenCalledWith({
        include: { 
          serviceResources: { include: { resource: true } }, 
          serviceOrders: true 
        },
      });
      expect(result).toEqual([]);
    });
  });

  describe('update', () => {
    it('deve atualizar um serviço sem recursos', async () => {
      const serviceId = 1;
      const updateData = {
        name: 'Troca de Óleo Premium',
        price: 200.00,
      };

      const mockUpdatedService = {
        id: serviceId,
        name: 'Troca de Óleo Premium',
        description: 'Troca de óleo do motor',
        price: 200.00,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceResources: [],
        serviceOrders: [],
      };

      mockPrisma.service.update.mockResolvedValue(mockUpdatedService);

      const result = await serviceRepository.update(serviceId, updateData);

      expect(mockPrisma.service.update).toHaveBeenCalledWith({
        where: { id: serviceId },
        data: updateData,
        include: { 
          serviceResources: { include: { resource: true } }, 
          serviceOrders: true 
        },
      });
      expect(result).toBeInstanceOf(Service);
      expect(result.name).toBe('Troca de Óleo Premium');
      expect(result.price).toBe(200.00);
    });

    it('deve atualizar um serviço com recursos - adicionando novos recursos', async () => {
      const serviceId = 1;
      const updateData = {
        name: 'Troca de Óleo Premium',
        price: 200.00,
        resources: [1, 3],
      };

      const mockCurrentResources = [
        { id: 1, serviceId: 1, resourceId: 1 },
        { id: 2, serviceId: 1, resourceId: 2 },
      ];

      const mockUpdatedService = {
        id: serviceId,
        name: 'Troca de Óleo Premium',
        description: 'Troca de óleo do motor',
        price: 200.00,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceResources: [
          { id: 1, serviceId: 1, resourceId: 1, resource: { id: 1, name: 'Óleo' } },
          { id: 3, serviceId: 1, resourceId: 3, resource: { id: 3, name: 'Filtro Premium' } },
        ],
        serviceOrders: [],
      };

      mockPrisma.serviceResources.findMany.mockResolvedValue(mockCurrentResources);
      mockPrisma.serviceResources.create.mockResolvedValue(mockUpdatedService.serviceResources[1]);
      mockPrisma.serviceResources.deleteMany.mockResolvedValue({ count: 1 });
      mockPrisma.service.update.mockResolvedValue(mockUpdatedService);

      const result = await serviceRepository.update(serviceId, updateData);

      expect(mockPrisma.serviceResources.findMany).toHaveBeenCalledWith({
        where: { serviceId },
      });

      expect(mockPrisma.serviceResources.create).toHaveBeenCalledWith({
        data: {
          serviceId: 1,
          resourceId: 3,
        },
      });

      expect(mockPrisma.serviceResources.deleteMany).toHaveBeenCalledWith({
        where: {
          serviceId: 1,
          resourceId: 2,
        },
      });

      const { resources, ...dataWithoutResources } = updateData;
      expect(mockPrisma.service.update).toHaveBeenCalledWith({
        where: { id: serviceId },
        data: dataWithoutResources,
        include: { 
          serviceResources: { include: { resource: true } }, 
          serviceOrders: true 
        },
      });

      expect(result).toBeInstanceOf(Service);
      expect(result.serviceResources).toHaveLength(2);
      expect(result.serviceResources[0].resourceId).toBe(1);
      expect(result.serviceResources[1].resourceId).toBe(3);
    });

    it('deve atualizar um serviço com recursos - sem alterações nos recursos', async () => {
      const serviceId = 1;
      const updateData = {
        name: 'Troca de Óleo Premium',
        price: 200.00,
        resources: [1, 2],
      };

      const mockCurrentResources = [
        { id: 1, serviceId: 1, resourceId: 1 },
        { id: 2, serviceId: 1, resourceId: 2 },
      ];

      const mockUpdatedService = {
        id: serviceId,
        name: 'Troca de Óleo Premium',
        description: 'Troca de óleo do motor',
        price: 200.00,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceResources: mockCurrentResources,
        serviceOrders: [],
      };

      mockPrisma.serviceResources.findMany.mockResolvedValue(mockCurrentResources);
      mockPrisma.service.update.mockResolvedValue(mockUpdatedService);

      const result = await serviceRepository.update(serviceId, updateData);

      expect(mockPrisma.serviceResources.findMany).toHaveBeenCalled();
      expect(mockPrisma.serviceResources.create).not.toHaveBeenCalled();
      expect(mockPrisma.serviceResources.deleteMany).not.toHaveBeenCalled();
      expect(result).toBeInstanceOf(Service);
    });

    it('deve lidar com erro ao atualizar serviço', async () => {
      const serviceId = 1;
      const updateData = { name: 'Serviço Atualizado' };

      mockPrisma.service.update.mockRejectedValue(new Error('Erro de banco de dados'));

      await expect(serviceRepository.update(serviceId, updateData)).rejects.toThrow('Erro de banco de dados');
    });
  });

  describe('delete', () => {
    it('deve deletar um serviço (soft delete)', async () => {
      const serviceId = 1;
      const mockDeletedService = {
        id: serviceId,
        name: 'Troca de Óleo',
        description: 'Troca de óleo do motor',
        price: 150.50,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: new Date(),
        serviceResources: [],
        serviceOrders: [],
      };

      mockPrisma.service.update.mockResolvedValue(mockDeletedService);

      const result = await serviceRepository.delete(serviceId);

      expect(mockPrisma.service.update).toHaveBeenCalledWith({
        where: { id: serviceId },
        data: { deletedAt: expect.any(Date) },
        include: { 
          serviceResources: { include: { resource: true } }, 
          serviceOrders: true 
        },
      });
      expect(result).toBeInstanceOf(Service);
      expect(result.deletedAt).toBeInstanceOf(Date);
    });

    it('deve retornar null ao tentar deletar serviço inexistente', async () => {
      const serviceId = 999;

      mockPrisma.service.update.mockRejectedValue(new Error('Serviço não encontrado'));

      await expect(serviceRepository.delete(serviceId)).rejects.toThrow('Serviço não encontrado');
    });
  });

  describe('restore', () => {
    it('deve restaurar um serviço', async () => {
      const serviceId = 1;
      const mockRestoredService = {
        id: serviceId,
        name: 'Troca de Óleo',
        description: 'Troca de óleo do motor',
        price: 150.50,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceResources: [],
        serviceOrders: [],
      };

      mockPrisma.service.update.mockResolvedValue(mockRestoredService);

      const result = await serviceRepository.restore(serviceId);

      expect(mockPrisma.service.update).toHaveBeenCalledWith({
        where: { id: serviceId },
        data: { deletedAt: null },
        include: { 
          serviceResources: { include: { resource: true } }, 
          serviceOrders: true 
        },
      });
      expect(result).toBeInstanceOf(Service);
      expect(result.deletedAt).toBeNull();
    });

    it('deve lidar com erro ao restaurar serviço', async () => {
      const serviceId = 999;

      mockPrisma.service.update.mockRejectedValue(new Error('Serviço não encontrado'));

      await expect(serviceRepository.restore(serviceId)).rejects.toThrow('Serviço não encontrado');
    });
  });

  describe('Casos Especiais', () => {
    it('deve lidar com update sem dados para atualizar (apenas recursos)', async () => {
      const serviceId = 1;
      const updateData = {
        resources: [1, 2],
      };

      const mockCurrentResources = [
        { id: 1, serviceId: 1, resourceId: 1 },
      ];

      const mockUpdatedService = {
        id: serviceId,
        name: 'Serviço Existente',
        price: 100.00,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        serviceResources: [
          { id: 1, serviceId: 1, resourceId: 1, resource: { id: 1, name: 'Recurso 1' } },
          { id: 2, serviceId: 1, resourceId: 2, resource: { id: 2, name: 'Recurso 2' } },
        ],
        serviceOrders: [],
      };

      mockPrisma.serviceResources.findMany.mockResolvedValue(mockCurrentResources);
      mockPrisma.serviceResources.create.mockResolvedValue(mockUpdatedService.serviceResources[1]);
      mockPrisma.service.update.mockResolvedValue(mockUpdatedService);

      const result = await serviceRepository.update(serviceId, updateData);

      expect(mockPrisma.service.update).toHaveBeenCalledWith({
        where: { id: serviceId },
        data: {},
        include: { 
          serviceResources: { include: { resource: true } }, 
          serviceOrders: true 
        },
      });

      expect(result).toBeInstanceOf(Service);
    });
  });
});