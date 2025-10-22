import { Client } from '../../../../../src/contexts/workshop/client/domain/entities/client.entity.js';

describe('Client Entity', () => {
  describe('Constructor', () => {
    it('deve criar uma instância de Client com todos os campos', () => {
      const mockDate = new Date('2023-01-01');
      const clientData = {
        id: 'client-1',
        phone: '11999999999',
        address: { id: 'address-1', street: 'Rua Teste' },
        addressId: 'address-1',
        document: '12345678900',
        documentType: 'CPF',
        userId: 'user-1',
        createdAt: mockDate,
        updatedAt: mockDate,
        deletedAt: null,
        user: { id: 'user-1', name: 'John Doe' },
        vehicles: [{ id: 'vehicle-1', make: 'Toyota' }],
        proposals: [{ id: 'proposal-1', value: 10000 }],
      };

      const client = new Client(clientData);

      expect(client.id).toBe(clientData.id);
      expect(client.phone).toBe(clientData.phone);
      expect(client.addressId).toBe(clientData.addressId);
      expect(client.document).toBe(clientData.document);
      expect(client.documentType).toBe(clientData.documentType);
      expect(client.userId).toBe(clientData.userId);
      expect(client.createdAt).toBe(clientData.createdAt);
      expect(client.updatedAt).toBe(clientData.updatedAt);
      expect(client.deletedAt).toBe(clientData.deletedAt);
      
      expect(client.user).toBe(clientData.user);
      expect(client.address).toBe(clientData.address);
      
      expect(client.vehicles).toEqual([]);
      expect(client.proposals).toEqual([]);
    });

    it('deve criar uma instância de Client com dados mínimos', () => {
      const clientData = {
        phone: '11999999999',
        document: '12345678900',
        userId: 'user-1',
      };

      const client = new Client(clientData);

      expect(client.phone).toBe(clientData.phone);
      expect(client.document).toBe(clientData.document);
      expect(client.userId).toBe(clientData.userId);
      
      expect(client.documentType).toBe('CPF');
      expect(client.createdAt instanceof Date).toBe(true);
      expect(client.updatedAt instanceof Date).toBe(true);
      expect(client.deletedAt).toBeNull();
      
      expect(client.id).toBeUndefined();
      expect(client.addressId).toBeUndefined();
      expect(client.user).toBeUndefined();
      expect(client.address).toBeUndefined();
      
      expect(client.vehicles).toEqual([]);
      expect(client.proposals).toEqual([]);
    });

    it('deve criar uma instância de Client com objeto vazio', () => {
      const client = new Client();

      expect(client.id).toBeUndefined();
      expect(client.phone).toBeUndefined();
      expect(client.addressId).toBeUndefined();
      expect(client.document).toBeUndefined();
      expect(client.documentType).toBe('CPF');
      expect(client.userId).toBeUndefined();
      expect(client.createdAt instanceof Date).toBe(true);
      expect(client.updatedAt instanceof Date).toBe(true);
      expect(client.deletedAt).toBeNull();
      expect(client.user).toBeUndefined();
      expect(client.address).toBeUndefined();
      expect(client.vehicles).toEqual([]);
      expect(client.proposals).toEqual([]);
    });

    it('deve criar uma instância de Client com parâmetros undefined', () => {
      const client = new Client(undefined);

      expect(client.id).toBeUndefined();
      expect(client.phone).toBeUndefined();
      expect(client.addressId).toBeUndefined();
      expect(client.document).toBeUndefined();
      expect(client.documentType).toBe('CPF');
      expect(client.userId).toBeUndefined();
      expect(client.createdAt instanceof Date).toBe(true);
      expect(client.updatedAt instanceof Date).toBe(true);
      expect(client.deletedAt).toBeNull();
      expect(client.user).toBeUndefined();
      expect(client.address).toBeUndefined();
      expect(client.vehicles).toEqual([]);
      expect(client.proposals).toEqual([]);
    });

    it('deve criar uma instância de Client com alguns campos undefined', () => {
      const clientData = {
        id: 'client-2',
        phone: undefined,
        document: '12345678900',
        documentType: undefined,
        userId: 'user-2',
        addressId: null,
        createdAt: new Date('2023-01-01'),
        updatedAt: undefined,
        deletedAt: null,
      };

      const client = new Client(clientData);

      expect(client.id).toBe(clientData.id);
      expect(client.phone).toBeUndefined();
      expect(client.document).toBe(clientData.document);
      expect(client.documentType).toBe('CPF');
      expect(client.userId).toBe(clientData.userId);
      expect(client.addressId).toBeNull();
      expect(client.createdAt).toBe(clientData.createdAt);
      expect(client.updatedAt instanceof Date).toBe(true);
      expect(client.deletedAt).toBeNull();
    });

    it('deve ignorar vehicles e proposals passados no construtor', () => {
      const clientData = {
        phone: '11999999999',
        document: '12345678900',
        userId: 'user-1',
        vehicles: [{ id: 'vehicle-1', make: 'Toyota' }],
        proposals: [{ id: 'proposal-1', value: 10000 }],
      };

      const client = new Client(clientData);

      expect(client.vehicles).toEqual([]);
      expect(client.proposals).toEqual([]);
    });

    it('deve criar uma instância de Client com documentType customizado', () => {
      const clientData = {
        document: '12345678000199',
        documentType: 'CNPJ',
        phone: '11999999999',
        userId: 'user-1',
      };

      const client = new Client(clientData);

      expect(client.documentType).toBe('CNPJ');
    });

    it('deve criar uma instância de Client com deletedAt como Date', () => {
      const deleteDate = new Date('2023-12-01');
      const clientData = {
        phone: '11999999999',
        document: '12345678900',
        userId: 'user-1',
        deletedAt: deleteDate,
      };

      const client = new Client(clientData);

      expect(client.deletedAt).toBe(deleteDate);
    });
  });

  describe('Valores padrão', () => {
    it('deve usar CPF como documentType padrão quando não fornecido', () => {
      const client1 = new Client({ document: '12345678900' });
      const client2 = new Client({ document: '12345678900', documentType: undefined });
      const client3 = new Client();

      expect(client1.documentType).toBe('CPF');
      expect(client2.documentType).toBe('CPF');
      expect(client3.documentType).toBe('CPF');
    });

    it('deve usar datas atuais como padrão para createdAt e updatedAt', () => {
      const beforeCreation = new Date();
      const client = new Client();
      const afterCreation = new Date();

      expect(client.createdAt.getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
      expect(client.createdAt.getTime()).toBeLessThanOrEqual(afterCreation.getTime());
      expect(client.updatedAt.getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
      expect(client.updatedAt.getTime()).toBeLessThanOrEqual(afterCreation.getTime());
    });

    it('deve usar null como padrão para deletedAt', () => {
      const client1 = new Client();
      const client2 = new Client({ deletedAt: undefined });

      expect(client1.deletedAt).toBeNull();
      expect(client2.deletedAt).toBeNull();
    });
  });

  describe('Imutabilidade dos arrays', () => {
    it('deve manter vehicles como array vazio independente do input', () => {
      const vehiclesInput = [{ id: 'v1' }, { id: 'v2' }];
      const client = new Client({ vehicles: vehiclesInput });

      expect(client.vehicles).toEqual([]);
      expect(client.vehicles).not.toBe(vehiclesInput);
    });

    it('deve manter proposals como array vazio independente do input', () => {
      const proposalsInput = [{ id: 'p1' }, { id: 'p2' }];
      const client = new Client({ proposals: proposalsInput });

      expect(client.proposals).toEqual([]);
      expect(client.proposals).not.toBe(proposalsInput);
    });

    it('não deve permitir modificar os arrays internos através do input', () => {
      const vehiclesInput = [{ id: 'v1' }];
      const client = new Client({ vehicles: vehiclesInput });

      vehiclesInput.push({ id: 'v2' });
      expect(client.vehicles).toEqual([]);
    });
  });

  describe('Tipos de dados', () => {
    it('deve aceitar diferentes tipos de dados corretamente', () => {
      const clientData = {
        id: 123,
        phone: 11999999999,
        document: 12345678900,
        documentType: 'CNPJ',
        userId: 'user-1',
        addressId: null,
        createdAt: '2023-01-01',
        updatedAt: new Date(),
        deletedAt: undefined,
      };

      const client = new Client(clientData);

      expect(client.id).toBe(123);
      expect(client.phone).toBe(11999999999);
      expect(client.document).toBe(12345678900);
      expect(client.documentType).toBe('CNPJ');
      expect(client.userId).toBe('user-1');
      expect(client.addressId).toBeNull();
      expect(client.createdAt).toBe('2023-01-01');
      expect(client.updatedAt instanceof Date).toBe(true);
      expect(client.deletedAt).toBeNull();
    });

    it('deve lidar com addressId como número', () => {
      const client = new Client({ addressId: 12345 });

      expect(client.addressId).toBe(12345);
    });
  });

  describe('Comportamento de relacionamentos', () => {
    it('deve aceitar user como objeto completo', () => {
      const userData = {
        id: 'user-1',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'CLIENT'
      };

      const client = new Client({ user: userData });

      expect(client.user).toBe(userData);
    });

    it('deve aceitar address como objeto completo', () => {
      const addressData = {
        id: 'address-1',
        street: 'Rua Teste',
        number: '123',
        city: 'São Paulo',
        state: 'SP',
        zipCode: '01234000',
        country: 'Brasil'
      };

      const client = new Client({ address: addressData });

      expect(client.address).toBe(addressData);
    });

    it('deve lidar com addressId e address sendo fornecidos juntos', () => {
      const addressData = {
        id: 'address-1',
        street: 'Rua Teste'
      };

      const client = new Client({
        addressId: 'address-1',
        address: addressData
      });

      expect(client.addressId).toBe('address-1');
      expect(client.address).toBe(addressData);
    });
  });
});