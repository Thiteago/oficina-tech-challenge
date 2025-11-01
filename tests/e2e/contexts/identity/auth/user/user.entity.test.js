import { User } from '../../../../../../src/contexts/identity/auth/domain/entities/user.entity';

describe('User Entity', () => {
  describe('Constructor', () => {
    it('deve criar instância com todos os campos fornecidos', () => {
      const mockData = {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        password: 'hashedpassword',
        role: 'ADMIN',
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-02'),
        status: 'ACTIVE'
      };

      const user = new User(mockData);

      expect(user.id).toBe('1');
      expect(user.email).toBe('test@example.com');
      expect(user.name).toBe('Test User');
      expect(user.password).toBe('hashedpassword');
      expect(user.role).toBe('ADMIN');
      expect(user.createdAt).toEqual(new Date('2023-01-01'));
      expect(user.updatedAt).toEqual(new Date('2023-01-02'));
      expect(user.status).toBe('ACTIVE');
    });

    it('deve criar instância com objeto vazio quando nenhum parâmetro for passado', () => {
      const user = new User();

      expect(user.id).toBeUndefined();
      expect(user.email).toBeUndefined();
      expect(user.name).toBeUndefined();
      expect(user.password).toBeUndefined();
      expect(user.role).toBeUndefined();
      expect(user.createdAt).toBeUndefined();
      expect(user.updatedAt).toBeUndefined();
      expect(user.status).toBeUndefined();
    });

    it('deve criar instância quando apenas alguns campos são fornecidos', () => {
      const partialData = {
        email: 'partial@example.com',
        name: 'Partial User'
      };

      const user = new User(partialData);

      expect(user.email).toBe('partial@example.com');
      expect(user.name).toBe('Partial User');
      expect(user.id).toBeUndefined();
      expect(user.password).toBeUndefined();
      expect(user.role).toBeUndefined();
      expect(user.createdAt).toBeUndefined();
      expect(user.updatedAt).toBeUndefined();
      expect(user.status).toBeUndefined();
    });

    it('deve criar instância com valores padrão quando parâmetro vazio é passado', () => {
      const user = new User({});

      expect(user.id).toBeUndefined();
      expect(user.email).toBeUndefined();
      expect(user.name).toBeUndefined();
      expect(user.password).toBeUndefined();
      expect(user.role).toBeUndefined();
      expect(user.createdAt).toBeUndefined();
      expect(user.updatedAt).toBeUndefined();
      expect(user.status).toBeUndefined();
    });
  });

  describe('isActive', () => {
    it('deve retornar true quando status é ACTIVE', () => {
      const user = new User({
        status: 'ACTIVE'
      });

      expect(user.isActive()).toBe(true);
    });

    it('deve retornar false quando status é INACTIVE', () => {
      const user = new User({
        status: 'INACTIVE'
      });

      expect(user.isActive()).toBe(false);
    });

    it('deve retornar false quando status é SUSPENDED', () => {
      const user = new User({
        status: 'SUSPENDED'
      });

      expect(user.isActive()).toBe(false);
    });

    it('deve retornar false quando status é undefined', () => {
      const user = new User({
        status: undefined
      });

      expect(user.isActive()).toBe(false);
    });

    it('deve retornar false quando status é null', () => {
      const user = new User({
        status: null
      });

      expect(user.isActive()).toBe(false);
    });

    it('deve retornar false quando status é string vazia', () => {
      const user = new User({
        status: ''
      });

      expect(user.isActive()).toBe(false);
    });

    it('deve retornar false quando status é PENDING', () => {
      const user = new User({
        status: 'PENDING'
      });

      expect(user.isActive()).toBe(false);
    });
  });

  describe('Valores Especiais', () => {
    it('deve lidar com email sendo string vazia', () => {
      const user = new User({
        email: '',
        name: ''
      });

      expect(user.email).toBe('');
      expect(user.name).toBe('');
    });

    it('deve lidar com role sendo null', () => {
      const user = new User({
        role: null
      });

      expect(user.role).toBeNull();
    });

    it('deve lidar com password sendo undefined', () => {
      const user = new User({
        password: undefined
      });

      expect(user.password).toBeUndefined();
    });
  });

  describe('Múltiplas Instâncias', () => {
    it('deve criar múltiplas instâncias independentes', () => {
      const user1 = new User({
        id: '1',
        email: 'user1@example.com',
        status: 'ACTIVE'
      });

      const user2 = new User({
        id: '2',
        email: 'user2@example.com',
        status: 'INACTIVE'
      });

      expect(user1.id).toBe('1');
      expect(user1.email).toBe('user1@example.com');
      expect(user1.isActive()).toBe(true);

      expect(user2.id).toBe('2');
      expect(user2.email).toBe('user2@example.com');
      expect(user2.isActive()).toBe(false);

      expect(user1).not.toBe(user2);
    });
  });
});