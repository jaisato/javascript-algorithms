/**
 * Calculate fibonacci number at specific position using Dynamic Programming approach.
 *
 * @param n
 * @return {number}
 */
export default function fibonacciNth(n) {
  // The loop below counts n - 1 iterations down to 0, and from anything but a
  // whole number from 1 it never gets there: fibonacciNth(0) started at -1 and
  // never returned. F(0) is 0, where the sequence in the README starts; a
  // position that is negative or not whole has no number.
  if (!Number.isInteger(n) || n < 0) {
    throw new Error(`Can't handle position ${n}: it must be a whole number from 0`);
  }

  if (n === 0) {
    return 0;
  }

  let currentValue = 1;
  let previousValue = 0;

  if (n === 1) {
    return 1;
  }

  let iterationsCounter = n - 1;

  while (iterationsCounter) {
    currentValue += previousValue;
    previousValue = currentValue - previousValue;

    iterationsCounter -= 1;
  }

  return currentValue;
}
