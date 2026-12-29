import { describe, expect, it } from 'vitest';
import { KM_PATTERN, kmToMiles } from './km-to-miles.js';

describe('kmToMiles', () => {
  it.each([
    ['12.5', '7.77'],
    ['12.50', '7.77'],
    ['1', '0.62'],
    ['100', '62.14'],
    ['0', '0.00'],
    ['0.01', '0.01'],
    ['007', '4.35'],
    ['999999.99', '621370.99'],
  ])('converts %s km to %s miles', (km, miles) => {
    expect(kmToMiles(km)).toBe(miles);
  });

  it.each([
    ['5000', '3106.86'], // exactly 3106.855
    ['15000', '9320.57'], // exactly 9320.565
  ])('rounds an exact half up: %s km is %s miles', (km, miles) => {
    expect(kmToMiles(km)).toBe(miles);
  });

  it('refuses a value outside the accepted format', () => {
    expect(() => kmToMiles('-1')).toThrow(RangeError);
  });
});

describe('KM_PATTERN', () => {
  it.each(['', ' ', '1234567', '1.234', '1.', '.5', '-1', '+1', '1e3', '1,5', ' 1', '1\n', '١'])(
    'rejects %j',
    (value) => {
      expect(KM_PATTERN.test(value)).toBe(false);
    },
  );
});
