import { Vehicle } from "../../../../../src/contexts/workshop/vehicle/domain/entities/vehicle.entity.js";

describe('Vehicle Entity', () => {
  describe('Constructor', () => {
    it('deve criar uma instância de Vehicle com todos os campos', () => {
      const vehicleData = {
        id: '1',
        make: 'Toyota',
        model: 'Corolla',
        year: 2020,
        vin: '12345ABC',
        licensePlate: 'XYZ9876',
        clientId: 'client-1',
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-02'),
        deletedAt: null,
      };

      const vehicle = new Vehicle(vehicleData);

      expect(vehicle.id).toBe(vehicleData.id);
      expect(vehicle.make).toBe(vehicleData.make);
      expect(vehicle.model).toBe(vehicleData.model);
      expect(vehicle.year).toBe(vehicleData.year);
      expect(vehicle.vin).toBe(vehicleData.vin);
      expect(vehicle.licensePlate).toBe(vehicleData.licensePlate);
      expect(vehicle.clientId).toBe(vehicleData.clientId);
      expect(vehicle.createdAt).toBe(vehicleData.createdAt);
      expect(vehicle.updatedAt).toBe(vehicleData.updatedAt);
      expect(vehicle.deletedAt).toBe(vehicleData.deletedAt);
    });

    it('deve criar uma instância de Vehicle com dados mínimos', () => {
      const vehicleData = {
        make: 'Honda',
        model: 'Civic',
        year: 2021,
        vin: 'VIN123456',
        licensePlate: 'ABC1234',
        clientId: 'client-2',
      };

      const vehicle = new Vehicle(vehicleData);

      expect(vehicle.make).toBe(vehicleData.make);
      expect(vehicle.model).toBe(vehicleData.model);
      expect(vehicle.year).toBe(vehicleData.year);
      expect(vehicle.vin).toBe(vehicleData.vin);
      expect(vehicle.licensePlate).toBe(vehicleData.licensePlate);
      expect(vehicle.clientId).toBe(vehicleData.clientId);

      expect(vehicle.id).toBeUndefined();
      expect(vehicle.createdAt).toBeUndefined();
      expect(vehicle.updatedAt).toBeUndefined();
      expect(vehicle.deletedAt).toBeUndefined();
    });

    it('deve criar uma instância de Vehicle com objeto vazio', () => {
      const vehicle = new Vehicle();

      expect(vehicle.id).toBeUndefined();
      expect(vehicle.make).toBeUndefined();
      expect(vehicle.model).toBeUndefined();
      expect(vehicle.year).toBeUndefined();
      expect(vehicle.vin).toBeUndefined();
      expect(vehicle.licensePlate).toBeUndefined();
      expect(vehicle.clientId).toBeUndefined();
      expect(vehicle.createdAt).toBeUndefined();
      expect(vehicle.updatedAt).toBeUndefined();
      expect(vehicle.deletedAt).toBeUndefined();
    });

    it('deve criar uma instância de Vehicle com parâmetros undefined', () => {
      const vehicle = new Vehicle(undefined);

      expect(vehicle.id).toBeUndefined();
      expect(vehicle.make).toBeUndefined();
      expect(vehicle.model).toBeUndefined();
      expect(vehicle.year).toBeUndefined();
      expect(vehicle.vin).toBeUndefined();
      expect(vehicle.licensePlate).toBeUndefined();
      expect(vehicle.clientId).toBeUndefined();
      expect(vehicle.createdAt).toBeUndefined();
      expect(vehicle.updatedAt).toBeUndefined();
      expect(vehicle.deletedAt).toBeUndefined();
    });

    it('deve criar uma instância de Vehicle com alguns campos undefined', () => {
      const vehicleData = {
        id: '2',
        make: 'Ford',
        model: undefined,
        year: 2022,
        vin: 'VIN789',
        licensePlate: undefined,
        clientId: 'client-3',
        createdAt: new Date(),
        updatedAt: undefined,
        deletedAt: null,
      };

      const vehicle = new Vehicle(vehicleData);

      expect(vehicle.id).toBe(vehicleData.id);
      expect(vehicle.make).toBe(vehicleData.make);
      expect(vehicle.model).toBeUndefined();
      expect(vehicle.year).toBe(vehicleData.year);
      expect(vehicle.vin).toBe(vehicleData.vin);
      expect(vehicle.licensePlate).toBeUndefined();
      expect(vehicle.clientId).toBe(vehicleData.clientId);
      expect(vehicle.createdAt).toBe(vehicleData.createdAt);
      expect(vehicle.updatedAt).toBeUndefined();
      expect(vehicle.deletedAt).toBe(vehicleData.deletedAt);
    });
  });

  describe('Imutabilidade', () => {
    it('deve manter os valores originais mesmo se o objeto de entrada for modificado', () => {
      const originalData = {
        id: '3',
        make: 'Chevrolet',
        model: 'Onix',
        year: 2023,
      };

      const vehicle = new Vehicle(originalData);
      
      originalData.make = 'Modified';
      originalData.year = 1999;

      expect(vehicle.make).toBe('Chevrolet');
      expect(vehicle.year).toBe(2023);
    });
  });

  describe('Tipos de dados', () => {
    it('deve aceitar diferentes tipos de dados corretamente', () => {
      const date = new Date();
      const vehicleData = {
        id: 123,
        make: 'BMW',
        model: 'X5',
        year: '2020', 
        vin: null,
        licensePlate: 'XYZ123',
        clientId: 'client-4',
        createdAt: date,
        updatedAt: date,
        deletedAt: undefined,
      };

      const vehicle = new Vehicle(vehicleData);

      expect(vehicle.id).toBe(123);
      expect(vehicle.make).toBe('BMW');
      expect(vehicle.model).toBe('X5');
      expect(vehicle.year).toBe('2020');
      expect(vehicle.vin).toBeNull();
      expect(vehicle.licensePlate).toBe('XYZ123');
      expect(vehicle.clientId).toBe('client-4');
      expect(vehicle.createdAt).toBe(date);
      expect(vehicle.updatedAt).toBe(date);
      expect(vehicle.deletedAt).toBeUndefined();
    });
  });
});