import { storeSqlId } from '../src/id-generator';

describe('storeSqlId', () => {
  it('should generate a string id', () => {
    const id = storeSqlId();
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });
  it('should generate a string with 16 length id', () => {
    const id = storeSqlId();
    expect(id.length).toBeGreaterThanOrEqual(16);
  });
});
