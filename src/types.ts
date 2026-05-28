export interface GameState {
  word: string;             // The secret word to guess, in uppercase
  guessedLetters: string[]; // Letters that have been guessed so far
  incorrectGuesses: number; // Number of incorrect guesses (0 to 6)
  maxGuesses: number;       // Max incorrect guesses allowed (always 6)
  status: 'playing' | 'won' | 'lost';
}

export interface ConsoleLogEntry {
  id: string;
  type: 'system' | 'input' | 'success' | 'error' | 'info';
  text: string;
  timestamp: string;
}
