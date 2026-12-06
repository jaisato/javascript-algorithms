import PolynomialHash from '../../cryptography/polynomial-hash/PolynomialHash';

/**
 * @param {string} text - Text that may contain the searchable word.
 * @param {string} word - Word that is being searched in text.
 * @return {number} - Position of the word in text, in UTF-16 code units (as
 *   String.prototype.indexOf gives it).
 */
export default function rabinKarp(text, word) {
  const hasher = new PolynomialHash();

  // The frames move by code points, the characters PolynomialHash reads. By
  // UTF-16 code units, a frame could start or end halfway through a character
  // outside the BMP (an emoji) and the rolling hash stopped matching the
  // frame's own: 'ab😀' did not contain '😀'.
  const textChars = Array.from(text);
  const wordLength = Array.from(word).length;

  // Calculate word hash that we will use for comparison with other substring hashes.
  const wordHash = hasher.hash(word);

  let prevFrame = null;
  let currentFrameHash = null;

  // Where the current frame starts in the text, in UTF-16 code units.
  let frameStart = 0;

  // Go through all substring of the text that may match.
  for (let charIndex = 0; charIndex <= (textChars.length - wordLength); charIndex += 1) {
    const currentFrame = textChars.slice(charIndex, charIndex + wordLength).join('');

    // Calculate the hash of current substring.
    if (currentFrameHash === null) {
      currentFrameHash = hasher.hash(currentFrame);
    } else {
      currentFrameHash = hasher.roll(currentFrameHash, prevFrame, currentFrame);
    }

    prevFrame = currentFrame;

    // Compare the hash of current substring and seeking string.
    // In case if hashes match let's make sure that substrings are equal.
    // In case of hash collision the strings may not be equal.
    if (wordHash === currentFrameHash && currentFrame === word) {
      return frameStart;
    }

    frameStart += textChars[charIndex].length;
  }

  return -1;
}
