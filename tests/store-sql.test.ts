import { StoreSQL } from '../src/store-sql.js';
import { StorageAdapter } from '../src/storage-adapter.js';

interface TestUser {
  id?: string;
  name: string;
  age: number;
}

interface TestCollection {
  users: TestUser[];
  admins: TestUser[];
}

describe('StoreSQL', () => {
  let store: StoreSQL<TestCollection>;

  beforeEach(() => {
    store = new StoreSQL<TestCollection>('test::', 'local', true);
    store.clearAll();
  });

  describe('create', () => {
    it('should create a new collection', () => {
      const users: TestUser[] = [
        { name: 'Alice', age: 30 },
        { name: 'Bob', age: 25 }
      ];

      store.create('users', users);
      const result = store.select('users');
      
      expect(result).toHaveLength(2);
      expect(result).toEqual(expect.arrayContaining([
        expect.objectContaining({ name: 'Alice', age: 30 }),
        expect.objectContaining({ name: 'Bob', age: 25 })
      ]));
      expect(result?.[0].id).toBeDefined();
      expect(result?.[1].id).toBeDefined();
    });
  });

  describe('select', () => {
    beforeEach(() => {
      store.create('users', [
        { name: 'Alice', age: 30 },
        { name: 'Bob', age: 25 },
        { name: 'Carol', age: 30 }
      ]);
    });

    it('should select all items', () => {
      const result = store.select('users');
      expect(result).toHaveLength(3);
    });

    it('should select specific fields', () => {
      const result = store.select('users', ['name']);
      expect(result).toHaveLength(3);
      expect(result?.[0]).toEqual(expect.objectContaining({ name: 'Alice' }));
      expect(result?.[0].age).toBeUndefined();
    });

    it('should select with where condition', () => {
      const result = store.select('users', undefined, { age: 30 });
      expect(result).toHaveLength(2);
      expect(result).toEqual(expect.arrayContaining([
        expect.objectContaining({ name: 'Alice', age: 30 }),
        expect.objectContaining({ name: 'Carol', age: 30 })
      ]));
    });

    it('should select with where function', () => {
      const result = store.select('users', undefined, (user) => user.age > 25);
      expect(result).toHaveLength(2);
      expect(result).toEqual(expect.arrayContaining([
        expect.objectContaining({ name: 'Alice', age: 30 }),
        expect.objectContaining({ name: 'Carol', age: 30 })
      ]));
    });
  });

  describe('insert', () => {
    beforeEach(() => {
      store.create('users', [{ name: 'Alice', age: 30 }]);
    });

    it('should insert new items', () => {
      store.insert('users', [{ name: 'Bob', age: 25 }]);
      const result = store.select('users');
      
      expect(result).toHaveLength(2);
      expect(result).toEqual(expect.arrayContaining([
        expect.objectContaining({ name: 'Alice', age: 30 }),
        expect.objectContaining({ name: 'Bob', age: 25 })
      ]));
    });

    it('should insert single item', () => {
      store.insert('users', { name: 'Carol', age: 28 });
      const result = store.select('users');
      
      expect(result).toHaveLength(2);
      expect(result).toEqual(expect.arrayContaining([
        expect.objectContaining({ name: 'Alice', age: 30 }),
        expect.objectContaining({ name: 'Carol', age: 28 })
      ]));
    });
  });

  describe('update', () => {
    beforeEach(() => {
      store.create('users', [
        { name: 'Alice', age: 30 },
        { name: 'Bob', age: 25 }
      ]);
    });

    it('should update items', () => {
      store.update('users', [
        { name: 'Alice', age: 31 },
        { name: 'Bob', age: 26 }
      ]);
      
      const result = store.select('users');
      expect(result).toEqual(expect.arrayContaining([
        expect.objectContaining({ name: 'Alice', age: 31 }),
        expect.objectContaining({ name: 'Bob', age: 26 })
      ]));
    });
  });

  describe('remove', () => {
    beforeEach(() => {
      store.create('users', [{ name: 'Alice', age: 30 }]);
    });

    it('should remove collection', () => {
      store.remove('users');
      const result = store.select('users');
      expect(result).toBeUndefined();
    });

    it('should remove multiple collections', () => {
      store.create('admins', [{ name: 'Admin', age: 35 }]);
      store.remove(['users', 'admins']);
      
      expect(store.select('users')).toBeUndefined();
      expect(store.select('admins')).toBeUndefined();
    });
  });

  describe('list', () => {
    it('should list all collections', () => {
      store.create('users', [{ name: 'Alice', age: 30 }]);
      store.create('admins', [{ name: 'Admin', age: 35 }]);
      
      const collections = store.list();
      expect(collections).toEqual(expect.arrayContaining(['users', 'admins']));
    });
  });

  describe('clearAll', () => {
    it('should clear all collections', () => {
      store.create('users', [{ name: 'Alice', age: 30 }]);
      store.create('admins', [{ name: 'Admin', age: 35 }]);
      
      store.clearAll();
      expect(store.list()).toHaveLength(0);
    });
  });
});
