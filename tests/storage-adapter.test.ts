import { StorageAdapter } from '../src/storage-adapter.js';
import type { StorageType } from '../src/storage-type.js';

describe('StorageAdapter', () => {
  let adapter: StorageAdapter;
  
  beforeEach(() => {
    adapter = new StorageAdapter('local');
  });

  it('should initialize with localStorage', () => {
    expect(adapter['storage']).toBe(window.localStorage);
  });

  it('should initialize with sessionStorage', () => {
    adapter = new StorageAdapter('session');
    expect(adapter['storage']).toBe(window.sessionStorage);
  });

  it('should set and get items', () => {
    adapter.setItem('test', JSON.stringify({ value: 123 }));
    expect(adapter.getItem('test')).toBe(JSON.stringify({ value: 123 }));
  });

  it('should remove items', () => {
    adapter.setItem('test', 'value');
    adapter.removeItem('test');
    expect(adapter.getItem('test')).toBeNull();
  });

  it('should list keys', () => {
    adapter.setItem('test1', 'value1');
    adapter.setItem('test2', 'value2');
    const keys = adapter.keys('test');
    expect(keys).toEqual(['test1', 'test2']);
  });
});
