export const KM_PATTERN = /^\d{1,6}(\.\d{1,2})?$/;

/** 1 km = 0.621371 miles, kept as an integer so that no step uses floating point. */
const MILLIONTHS_OF_A_MILE_PER_KM = 621_371n;
const MILLION = 1_000_000n;

/**
 * Converts a kilometre value that matches KM_PATTERN to miles, rounded half up to 2 decimals.
 * Exact integer arithmetic: 5000 km is 3106.855 miles, a true half that floats would round down.
 */
export function kmToMiles(km: string): string {
  if (!KM_PATTERN.test(km)) {
    throw new RangeError('km must match KM_PATTERN');
  }
  const [whole = '', fraction = ''] = km.split('.');
  const hundredthsOfKm = BigInt(whole + fraction.padEnd(2, '0'));
  const hundredthsOfMile = (hundredthsOfKm * MILLIONTHS_OF_A_MILE_PER_KM + MILLION / 2n) / MILLION;
  const digits = hundredthsOfMile.toString().padStart(3, '0');
  return `${digits.slice(0, -2)}.${digits.slice(-2)}`;
}
