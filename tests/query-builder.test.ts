import { QueryBuilder } from '../src/query-builder.js';
import { StoreSQL } from '../src/store-sql.js';

interface TestUser {
  id?: string;
  name: string;
  age: number;
}

interface TestCollection {
  users: TestUser[];
}

describe('QueryBuilder', () => {
  let store: StoreSQL<TestCollection>;
  let qb: QueryBuilder<TestCollection>;

  beforeEach(() => {
    store = new StoreSQL<TestCollection>('test::', 'local', true);
    store.clearAll();
    store.create('users', [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 },
      { name: 'Carol', age: 30 }
    ]);
    qb = new QueryBuilder<TestCollection>(store);
  });

  describe('select', () => {
    it('should select all items', () => {
      const result = qb.from('users').exec();
      expect(result).toHaveLength(3);
    });

    it('should select specific fields', () => {
      const result = qb.from('users').select(['name']).exec();
      expect(result).toHaveLength(3);
      expect(result?.[0]).toEqual(expect.objectContaining({ name: 'Alice' }));
      expect(result?.[0].age).toBeUndefined();
    });

    it('should select with where condition', () => {
      const result = qb.from('users').where({ age: 30 }).exec();
      expect(result).toHaveLength(2);
      expect(result).toEqual(expect.arrayContaining([
        expect.objectContaining({ name: 'Alice', age: 30 }),
        expect.objectContaining({ name: 'Carol', age: 30 })
      ]));
    });

    it('should select with where function', () => {
      const result = qb.from('users').where(user => user.age > 25).exec();
      expect(result).toHaveLength(2);
      expect(result).toEqual(expect.arrayContaining([
        expect.objectContaining({ name: 'Alice', age: 30 }),
        expect.objectContaining({ name: 'Carol', age: 30 })
      ]));
    });
  });

  describe('update', () => {
    it('should update items matching where condition', () => {
      qb.from('users').where({ age: 30 }).update({ age: 31 });
      
      const result = store.select('users');
      expect(result).toEqual(expect.arrayContaining([
        expect.objectContaining({ name: 'Alice', age: 31 }),
        expect.objectContaining({ name: 'Bob', age: 25 }),
        expect.objectContaining({ name: 'Carol', age: 31 })
      ]));
    });

    it('should update items matching where function', () => {
      qb.from('users').where(user => user.age < 30).update({ age: 26 });
      
      const result = store.select('users');
      expect(result).toEqual(expect.arrayContaining([
        expect.objectContaining({ name: 'Alice', age: 30 }),
        expect.objectContaining({ name: 'Bob', age: 26 }),
        expect.objectContaining({ name: 'Carol', age: 30 })
      ]));
    });
  });

  describe('delete', () => {
    it('should delete items matching where condition', () => {
      qb.from('users').where({ age: 30 }).delete();
      
      const result = store.select('users');
      expect(result).toHaveLength(1);
      expect(result).toEqual([
        expect.objectContaining({ name: 'Bob', age: 25 })
      ]);
    });

    it('should delete items matching where function', () => {
      qb.from('users').where(user => user.age < 30).delete();
      
      const result = store.select('users');
      expect(result).toHaveLength(2);
      expect(result).toEqual(expect.arrayContaining([
        expect.objectContaining({ name: 'Alice', age: 30 }),
        expect.objectContaining({ name: 'Carol', age: 30 })
      ]));
    });
  });

  describe('save', () => {
    beforeEach(() => {
      store.clearAll();
      store.create('users', [
        { name: 'Alice', age: 30 },
        { name: 'Bob', age: 25 },
        { name: 'Carol', age: 30 }
      ]);
    });

    it('should insert new item', () => {
      qb.from('users').save({ name: 'Dave', age: 40 });
      
      const result = store.select('users');
      expect(result).toHaveLength(4);
      expect(result).toEqual(expect.arrayContaining([
        expect.objectContaining({ name: 'Alice', age: 30 }),
        expect.objectContaining({ name: 'Bob', age: 25 }),
        expect.objectContaining({ name: 'Carol', age: 30 }),
        expect.objectContaining({ name: 'Dave', age: 40 })
      ]));
    });

    it('should update existing item if matches where condition', () => {
      qb.from('users').where({ name: 'Bob' }).update({ age: 26 });
      
      const result = store.select('users');
      expect(result).toHaveLength(3);
      expect(result).toEqual(expect.arrayContaining([
        expect.objectContaining({ name: 'Alice', age: 30 }),
        expect.objectContaining({ name: 'Bob', age: 26 }),
        expect.objectContaining({ name: 'Carol', age: 30 })
      ]));
    });
  });
});
