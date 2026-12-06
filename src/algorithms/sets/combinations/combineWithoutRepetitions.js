/**
 * @param {*[]} comboOptions
 * @param {number} comboLength
 * @return {*[]}
 */
export default function combineWithoutRepetitions(comboOptions, comboLength) {
  // The recursion counts the length down to 1: from 0 it went on below it
  // until the stack overflowed, and so does any length that is negative or
  // not whole, which no combination has.
  if (!Number.isInteger(comboLength) || comboLength < 0) {
    throw new Error(`Can't build combinations of length ${comboLength}`);
  }

  // Picking nothing is one combination, the empty one, as C(n, 0) = 1.
  if (comboLength === 0) {
    return [[]];
  }

  // If the length of the combination is 1 then each element of the original array
  // is a combination itself.
  if (comboLength === 1) {
    return comboOptions.map((comboOption) => [comboOption]);
  }

  // Init combinations array.
  const combos = [];

  // Extract characters one by one and concatenate them to combinations of smaller lengths.
  // We need to extract them because we don't want to have repetitions after concatenation.
  comboOptions.forEach((currentOption, optionIndex) => {
    // Generate combinations of smaller size.
    const smallerCombos = combineWithoutRepetitions(
      comboOptions.slice(optionIndex + 1),
      comboLength - 1,
    );

    // Concatenate currentOption with all combinations of smaller size.
    smallerCombos.forEach((smallerCombo) => {
      combos.push([currentOption].concat(smallerCombo));
    });
  });

  return combos;
}
