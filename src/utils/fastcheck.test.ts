import * as fc from 'fast-check';

describe('Fast-check Setup', () => {
  it('should run property-based tests correctly', () => {
    fc.assert(
      fc.property(fc.integer(), fc.integer(), (a, b) => {
        return a + b === b + a; // Commutative property of addition
      }),
      { numRuns: 100 }
    );
  });
});
