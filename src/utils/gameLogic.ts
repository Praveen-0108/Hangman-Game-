export const PREDEFINED_WORDS = [
  'REACT',
  'TYPESCRIPT',
  'TAILWIND',
  'DEVELOPER',
  'HANGMAN'
];

export const ASCII_FRAMES = [
  // 0 incorrect guesses
  `  +---+
  |   |
      |
      |
      |
      |
=========`,

  // 1 incorrect guess
  `  +---+
  |   |
  O   |
      |
      |
      |
=========`,

  // 2 incorrect guesses
  `  +---+
  |   |
  O   |
  |   |
      |
      |
=========`,

  // 3 incorrect guesses
  `  +---+
  |   |
  O   |
 /|   |
      |
      |
=========`,

  // 4 incorrect guesses
  `  +---+
  |   |
  O   |
 /|\\  |
      |
      |
=========`,

  // 5 incorrect guesses
  `  +---+
  |   |
  O   |
 /|\\  |
 /    |
      |
=========`,

  // 6 incorrect guesses
  `  +---+
  |   |
  O   |
 /|\\  |
 / \\  |
      |
=========`
];

export function getRandomWord(): string {
  const index = Math.floor(Math.random() * PREDEFINED_WORDS.length);
  return PREDEFINED_WORDS[index];
}

export function getMaskedWord(word: string, guessedLetters: string[]): string {
  return word
    .split('')
    .map(letter => (guessedLetters.includes(letter) ? letter : '_'))
    .join(' ');
}
