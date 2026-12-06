/**
 * @param {*[]} permutationOptions
 * @param {number} permutationLength
 * @return {*[]}
 */
export default function permutateWithRepetitions(
  permutationOptions,
  permutationLength = permutationOptions.length,
) {
  // The recursion counts the length down to 1: from 0 (an empty set of options
  // by default) it went on below it until the stack overflowed, and so does
  // any length that is negative or not whole.
  if (!Number.isInteger(permutationLength) || permutationLength < 0) {
    throw new Error(`Can't build permutations of length ${permutationLength}`);
  }

  // A permutation of no elements: one, the empty one, as n^0 = 1.
  if (permutationLength === 0) {
    return [[]];
  }

  if (permutationLength === 1) {
    return permutationOptions.map((permutationOption) => [permutationOption]);
  }

  // Init permutations array.
  const permutations = [];

  // Get smaller permutations.
  const smallerPermutations = permutateWithRepetitions(
    permutationOptions,
    permutationLength - 1,
  );

  // Go through all options and join it to the smaller permutations.
  permutationOptions.forEach((currentOption) => {
    smallerPermutations.forEach((smallerPermutation) => {
      permutations.push([currentOption].concat(smallerPermutation));
    });
  });

  return permutations;
}
