/**
 * Return a fibonacci sequence as an array.
 *
 * @param n
 * @return {number[]}
 */
export default function fibonacci(n) {
  // The loop below counts n - 1 iterations down to 0, and from anything but a
  // whole number from 1 it never gets there: fibonacci(0) started at -1, never
  // returned, and kept pushing numbers until the process ran out of memory.
  // Zero numbers is an empty sequence; a count that is negative or not whole
  // is not one.
  if (!Number.isInteger(n) || n < 0) {
    throw new Error(`Can't build a fibonacci sequence of ${n} numbers`);
  }

  if (n === 0) {
    return [];
  }

  const fibSequence = [1];

  let currentValue = 1;
  let previousValue = 0;

  if (n === 1) {
    return fibSequence;
  }

  let iterationsCounter = n - 1;

  while (iterationsCounter) {
    currentValue += previousValue;
    previousValue = currentValue - previousValue;

    fibSequence.push(currentValue);

    iterationsCounter -= 1;
  }

  return fibSequence;
}
