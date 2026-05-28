import React, { useState, useEffect, useRef } from 'react';
import { GameState, ConsoleLogEntry } from '../types';
import { PREDEFINED_WORDS, ASCII_FRAMES, getRandomWord, getMaskedWord } from '../utils/gameLogic';
import { Terminal, RotateCcw, Code, Keyboard, History, AlertTriangle, Cpu, Command, Check, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function TerminalConsole() {
  const [theme, setTheme] = useState<'green' | 'amber' | 'cyan'>('green');
  const [inputVal, setInputVal] = useState<string>('');
  const [gameState, setGameState] = useState<GameState>({
    word: '',
    guessedLetters: [],
    incorrectGuesses: 0,
    maxGuesses: 6,
    status: 'playing',
  });
  const [logs, setLogs] = useState<ConsoleLogEntry[]>([]);
  const [showPredefined, setShowPredefined] = useState<boolean>(true);
  const [showCodeInsight, setShowCodeInsight] = useState<boolean>(true);

  const logsEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Colors based on terminal theme
  const themeColors = {
    green: {
      text: 'text-emerald-400',
      bg: 'bg-emerald-950/20',
      border: 'border-emerald-500/30',
      borderActive: 'border-emerald-400',
      button: 'bg-emerald-950/40 hover:bg-emerald-900/60 border-emerald-500/40 text-emerald-300',
      bgGlow: 'terminal-glow',
      accent: 'text-emerald-300',
      heading: 'text-emerald-400',
      caret: 'bg-emerald-400',
      badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    },
    amber: {
      text: 'text-amber-500',
      bg: 'bg-amber-950/20',
      border: 'border-amber-500/30',
      borderActive: 'border-amber-500',
      button: 'bg-amber-950/40 hover:bg-amber-900/60 border-amber-600/40 text-amber-500',
      bgGlow: 'terminal-amber-glow',
      accent: 'text-amber-400',
      heading: 'text-amber-500',
      caret: 'bg-amber-500',
      badge: 'bg-amber-500/10 text-amber-500 border-amber-500/30',
    },
    cyan: {
      text: 'text-cyan-400',
      bg: 'bg-cyan-950/20',
      border: 'border-cyan-500/30',
      borderActive: 'border-cyan-400',
      button: 'bg-cyan-950/40 hover:bg-cyan-900/60 border-cyan-500/40 text-cyan-300',
      bgGlow: 'shadow-[0_0_20px_rgba(34,211,238,0.15)]',
      accent: 'text-cyan-300',
      heading: 'text-cyan-400',
      caret: 'bg-cyan-400',
      badge: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    }
  };

  const activeColor = themeColors[theme];

  // Helper to append terminal logs
  const addLog = (type: 'system' | 'input' | 'success' | 'error' | 'info', text: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const id = `${Date.now()}-${Math.random()}`;
    setLogs(prev => [...prev, { id, type, text, timestamp }]);
  };

  // Start a new game and print welcome messages
  const startNewGame = () => {
    const freshWord = getRandomWord();
    const newGameState: GameState = {
      word: freshWord,
      guessedLetters: [],
      incorrectGuesses: 0,
      maxGuesses: 6,
      status: 'playing',
    };
    setGameState(newGameState);

    // Initial logs clear or append
    setLogs([]);
    addLog('system', 'Initializing Hangman Console environment...');
    addLog('system', `Predefined Wordlist: Loaded 5 active dictionary terms.`);
    addLog('info', `Random word selected successfully (Length: ${freshWord.length}).`);
    addLog('info', `Maximum allowance for incorrect attempts: 6.`);
    addLog('success', `Ready for player input. Enter a letter to begin.`);
    addLog('system', `Secret Word status: ${getMaskedWord(freshWord, [])}`);
    
    // Focus terminal input
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  // Run initial game setup once on mount
  useEffect(() => {
    startNewGame();
  }, []);

  // Auto scroll terminal logs
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Handle a guess action
  const processLetterGuess = (letter: string) => {
    if (gameState.status !== 'playing') {
      addLog('error', `Game is already over. Use standard RESET (/reset) or button to start a new game.`);
      return;
    }

    const cleanLetter = letter.trim().toUpperCase();

    // Check validity
    if (!cleanLetter || cleanLetter.length !== 1 || !/^[A-Z]$/.test(cleanLetter)) {
      addLog('error', `Invalid input: "${letter}". Provide exactly one letter (A-Z).`);
      return;
    }

    // Add guess log
    addLog('input', `user@hangman:~$ guess ${cleanLetter}`);

    // Check if already guessed
    if (gameState.guessedLetters.includes(cleanLetter)) {
      addLog('info', `State notice: "${cleanLetter}" has already been guessed. Guessed letters: [${gameState.guessedLetters.join(', ')}]`);
      return;
    }

    const newGuesses = [...gameState.guessedLetters, cleanLetter];
    const isCorrect = gameState.word.includes(cleanLetter);
    const newIncorrect = isCorrect ? gameState.incorrectGuesses : gameState.incorrectGuesses + 1;

    // Check win / lose condition
    let newStatus: 'playing' | 'won' | 'lost' = 'playing';
    
    // Check if entire word has been uncovered
    const allSecretLettersGuessed = gameState.word.split('').every(char => newGuesses.includes(char));

    if (allSecretLettersGuessed) {
      newStatus = 'won';
    } else if (newIncorrect >= gameState.maxGuesses) {
      newStatus = 'lost';
    }

    // Update state
    setGameState({
      ...gameState,
      guessedLetters: newGuesses,
      incorrectGuesses: newIncorrect,
      status: newStatus,
    });

    // Write appropriate feedback logs
    if (isCorrect) {
      addLog('success', `Verified hit! Letter "${cleanLetter}" is in the secret word.`);
    } else {
      addLog('error', `Miss! Letter "${cleanLetter}" is NOT in the secret word. (Remaining allowed misses: ${gameState.maxGuesses - newIncorrect})`);
    }

    const maskedResult = getMaskedWord(gameState.word, newGuesses);
    addLog('system', `Word state: ${maskedResult}`);

    if (newStatus === 'won') {
      addLog('success', `>>> SUCCESS! Congratulations, you successfully guessed the word "${gameState.word}"!`);
      addLog('system', `Result saved. Environment holds. Trigger reset to start anew.`);
    } else if (newStatus === 'lost') {
      addLog('error', `>>> FAILURE! Incorrect attempts limit reached. The hidden word was "${gameState.word}".`);
      addLog('system', `Reset is recommended.`);
    }
  };

  // Input Submission from Console Input field
  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = inputVal.trim();
    setInputVal('');

    if (!val) return;

    if (val.toLowerCase() === '/reset') {
      addLog('input', 'user@hangman:~$ /reset');
      startNewGame();
      return;
    }

    if (val.toLowerCase() === '/hint') {
      addLog('input', 'user@hangman:~$ /hint');
      revealHint();
      return;
    }

    // Input might be a single letter, let's process it
    processLetterGuess(val);
  };

  // Help command to reveal a letter that holds a valid spot that hasn't been guessed
  const revealHint = () => {
    if (gameState.status !== 'playing') {
      addLog('error', 'Hints are only available during active gameplay sessions.');
      return;
    }
    const unguessedLetters = gameState.word.split('').filter(char => !gameState.guessedLetters.includes(char));
    if (unguessedLetters.length > 0) {
      const randomHint = unguessedLetters[Math.floor(Math.random() * unguessedLetters.length)];
      addLog('info', `HINT SYSTEM: Try guessing the letter "${randomHint}"!`);
    } else {
      addLog('info', `HINT SYSTEM: All letters are already solved!`);
    }
  };

  // Keyboard container setup
  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6" id="hangman-app-container">
      {/* App Header Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6 pb-4 border-b border-gray-800" id="header-bar">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2" id="game-title">
            <Terminal className="text-emerald-400 w-8 h-8" />
            <span className="bg-gradient-to-r from-emerald-400 to-teal-200 bg-clip-text text-transparent">Hangman Console</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">A polished text-based retro terminal hangman emulator.</p>
        </div>

        {/* Console Controls */}
        <div className="flex flex-wrap items-center gap-3" id="controller-selectors">
          {/* Theme Selector */}
          <div className="flex items-center gap-2 bg-gray-900 border border-gray-800 rounded-lg p-1" id="theme-selector-group">
            <span className="text-xs font-mono text-gray-500 px-2">EMULATION COLOR:</span>
            {(['green', 'amber', 'cyan'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`px-3 py-1 font-mono text-xs capitalize rounded-md transition-all ${
                  theme === t
                    ? t === 'green'
                      ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/35'
                      : t === 'amber'
                      ? 'bg-amber-950/60 text-amber-500 border border-amber-500/35'
                      : 'bg-cyan-950/60 text-cyan-400 border border-cyan-500/35'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
                id={`theme-btn-${t}`}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            onClick={startNewGame}
            className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-100 hover:text-emerald-400 rounded-lg px-4 py-2 text-sm font-medium transition-all"
            id="reset-game-button"
            title="Starts a fresh new game and clears terminal log"
          >
            <RotateCcw className="w-4 h-4" />
            Restart Emulation
          </button>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="main-content-grid">
        
        {/* Left Side: Game Emulation (7 cols) */}
        <section className="lg:col-span-7 flex flex-col gap-6" id="game-emulation-section">
          
          {/* Terminal Box */}
          <div 
            className={`w-full bg-[#070b12] border border-gray-800 rounded-xl overflow-hidden shadow-2xl transition-all duration-300 ${activeColor.bgGlow}`}
            id="terminal-monitor-container"
          >
            {/* Terminal Top Window Bar */}
            <div className="bg-gray-950 border-b border-gray-800 px-4 py-3 flex justify-between items-center" id="terminal-bar-header">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-red-500/80 inline-block"></span>
                  <span className="w-3.5 h-3.5 rounded-full bg-yellow-500/80 inline-block"></span>
                  <span className="w-3.5 h-3.5 rounded-full bg-green-500/80 inline-block"></span>
                </div>
                <span className="text-gray-500 font-mono text-xs ml-3 flex items-center gap-1.5">
                  <Command className="w-3.5 h-3.5" />
                  pty/hangman-session (node.js emulator)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-mono capitalize tracking-wide ${activeColor.badge}`} id="terminal-status-badge">
                  <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${theme === 'green' ? 'bg-emerald-400' : theme === 'amber' ? 'bg-amber-500' : 'bg-cyan-400'}`}></span>
                  {gameState.status === 'playing' ? 'ONLINE' : `ENDED (${gameState.status})`}
                </span>
              </div>
            </div>

            {/* Terminal Body */}
            <div className="p-4 grid grid-cols-1 md:grid-cols-12 gap-4 h-[420px] md:h-[380px]" id="terminal-screen-grid">
              
              {/* Left inside terminal: ASCII Hangman Display */}
              <div className="md:col-span-5 flex flex-col items-center justify-center p-3 bg-black/40 border border-gray-900 rounded-lg text-center" id="ascii-visualizer">
                <div className="text-[10px] font-mono text-gray-600 mb-2 uppercase tracking-widest flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-gray-500" />
                  Console Render State
                </div>
                
                {/* ASCII State Art Frame */}
                <pre className={`font-mono text-xs whitespace-pre select-none bg-black/10 py-4 px-6 rounded border border-gray-900 leading-snug tracking-normal w-full text-center flex justify-center ${activeColor.text}`} id="ascii-frame-box">
                  {ASCII_FRAMES[gameState.incorrectGuesses]}
                </pre>

                {/* Score Status info */}
                <div className="mt-3 w-full border-t border-gray-900/60 pt-3 font-mono text-xs flex flex-col gap-1.5 text-left" id="game-live-counters">
                  <div className="flex justify-between">
                    <span className="text-gray-500">CORRECT GUESSED:</span>
                    <span className={`${activeColor.accent} font-bold`}>
                      {gameState.guessedLetters.filter(l => gameState.word.includes(l)).length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">INCORRECT ATTEMPTS:</span>
                    <span className="text-red-400 font-bold">{gameState.incorrectGuesses} / 6</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">STATUS STATE:</span>
                    <span className={`uppercase font-extrabold ${
                      gameState.status === 'playing' ? 'text-yellow-400' : gameState.status === 'won' ? 'text-emerald-400' : 'text-red-400'
                    }`}>
                      {gameState.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right inside terminal: Scrollable System Logs Output */}
              <div className="md:col-span-7 flex flex-col bg-black/40 border border-gray-900 rounded-lg overflow-hidden h-full" id="terminal-scroller-layout">
                <div className="bg-gray-950 px-3 py-1.5 border-b border-gray-900 flex justify-between items-center text-[10px] font-mono text-gray-500 uppercase tracking-wider" id="logs-header-bar">
                  <span className="flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-gray-500" />
                    Standard Out logs
                  </span>
                  <span className="text-[9px] text-gray-600">60Hz monitor</span>
                </div>
                
                {/* Scroll Box */}
                <div className="flex-1 p-3 overflow-y-auto no-scrollbar font-mono text-xs space-y-2 h-[260px]" id="logs-scroll-area">
                  {logs.map((log) => (
                    <div key={log.id} className="leading-5 flex items-start gap-1.5" id={`terminal-log-${log.id}`}>
                      {/* Timestamp indicator */}
                      <span className="text-[10px] text-gray-600 mt-0.5 select-none font-light">[{log.timestamp}]</span>
                      
                      {/* Text colored appropriately */}
                      <span className={`flex-1 break-all ${
                        log.type === 'input' 
                          ? 'text-gray-300 font-semibold' 
                          : log.type === 'success' 
                          ? 'text-emerald-400' 
                          : log.type === 'error' 
                          ? 'text-red-400 font-medium' 
                          : log.type === 'info' 
                          ? 'text-yellow-400' 
                          : activeColor.text
                      }`}>
                        {log.text}
                      </span>
                    </div>
                  ))}
                  <div ref={logsEndRef} />
                </div>

                {/* Console active input line */}
                <form 
                  onSubmit={handleInputSubmit} 
                  className="bg-gray-950/80 px-3 py-2 border-t border-gray-900 flex items-center gap-2"
                  id="console-interactive-form"
                >
                  <span className={`font-mono text-xs font-bold ${activeColor.text}`}>$</span>
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    placeholder={gameState.status === 'playing' ? "Type single letter, /hint or /reset..." : "Game ended. Click restart above!"}
                    disabled={gameState.status !== 'playing'}
                    className="flex-1 bg-transparent border-none outline-none ring-0 font-mono text-xs text-gray-200 placeholder-gray-600 focus:ring-0 focus:outline-none focus:border-none p-0"
                    maxLength={15}
                    id="console-actual-input-field"
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck="false"
                  />
                  {inputVal && (
                    <button
                      type="submit"
                      className={`text-[10px] font-mono border rounded px-1.5 py-0.5 font-semibold transition-all ${activeColor.button}`}
                      id="console-enter-button"
                    >
                      ENTER
                    </button>
                  )}
                </form>
              </div>

            </div>
          </div>

          {/* Graphical Key Deck (Clickable letters for easy play) */}
          <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4" id="alphabetical-keyboard-card">
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-800/60" id="alphabet-title-bar">
              <h3 className="text-sm font-medium text-gray-300 flex items-center gap-1.5">
                <Keyboard className="w-4 h-4 text-emerald-400" />
                Input Command Deck
              </h3>
              <span className="text-[10px] font-mono text-gray-500 uppercase">Click to invoke guess parameter</span>
            </div>

            <div className="grid grid-cols-7 sm:grid-cols-9 md:grid-cols-13 gap-1.5" id="keyboard-alphabet-grid">
              {ALPHABET.map((letter) => {
                const isGuessed = gameState.guessedLetters.includes(letter);
                const isCorrect = isGuessed && gameState.word.includes(letter);
                const isIncorrect = isGuessed && !gameState.word.includes(letter);

                return (
                  <button
                    key={letter}
                    onClick={() => processLetterGuess(letter)}
                    disabled={gameState.status !== 'playing' || isGuessed}
                    className={`h-10 rounded font-mono text-sm border font-semibold flex items-center justify-center transition-all ${
                      isCorrect
                        ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/50 line-through'
                        : isIncorrect
                        ? 'bg-red-950/20 text-red-400 border-red-900/40 line-through opacity-50'
                        : gameState.status !== 'playing'
                        ? 'bg-gray-950 border-gray-900 text-gray-700 cursor-not-allowed'
                        : `bg-[#0b0f19] text-gray-300 hover:text-white border-gray-800 cursor-pointer ${
                            theme === 'green'
                              ? 'hover:border-emerald-500/50 hover:bg-emerald-950/10'
                              : theme === 'amber'
                              ? 'hover:border-amber-500/50 hover:bg-amber-950/10'
                              : 'hover:border-cyan-500/50 hover:bg-cyan-950/10'
                          }`
                    }`}
                    id={`letter-key-${letter}`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>

            {/* Hint System Action Bar */}
            <div className="mt-4 pt-3 border-t border-gray-800/40 flex flex-col sm:flex-row gap-3 justify-between items-center" id="helper-actions-bar">
              <div className="flex items-center gap-2 text-xs text-gray-400 hover:text-gray-300">
                <HelpCircle className="w-4 h-4 text-yellow-500" />
                <span>Need some input help? Let the hint system fetch a valid index.</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={revealHint}
                  disabled={gameState.status !== 'playing'}
                  className="px-3.5 py-1.5 rounded bg-gray-900 hover:bg-gray-800 text-xs border border-gray-800 text-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all"
                  id="btn-use-hint"
                >
                  Apply Hint (/hint)
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Right Side: Key Concepts Panel (5 cols) */}
        <section className="lg:col-span-5 flex flex-col gap-6" id="concepts-inspector-section">
          
          {/* Active Predefined Words Inspector */}
          <div className="bg-gray-900/40 border border-gray-800 rounded-xl p-4 flex flex-col" id="predefined-words-card">
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-800/60">
              <h3 className="text-sm font-medium text-gray-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-emerald-400" />
                Inactive Cache Word list
              </h3>
              <button
                onClick={() => setShowPredefined(!showPredefined)}
                className="text-xs text-emerald-400 hover:underline"
                id="btn-toggle-predefined"
              >
                {showPredefined ? 'Secure Hide' : 'Decrypt Show'}
              </button>
            </div>

            {showPredefined ? (
              <div className="space-y-3" id="dictionary-explorer">
                <p className="text-xs text-gray-400 pb-1 leading-relaxed">
                  The strict constraints specify a localized dictionary of exactly 5 pre-saved game terms. One term is randomly picked at startup:
                </p>
                <div className="grid grid-cols-2 gap-2" id="predefined-words-grid">
                  {PREDEFINED_WORDS.map((w, index) => {
                    const isActive = gameState.word === w;
                    return (
                      <div
                        key={w}
                        className={`p-2.5 rounded border text-xs font-mono flex items-center justify-between transition-all ${
                          isActive
                            ? 'bg-emerald-950/20 text-emerald-400 border-emerald-500/35 font-bold shadow-sm'
                            : 'bg-black/30 text-gray-500 border-gray-900'
                        }`}
                        id={`word-indicator-${w}`}
                      >
                        <span className="flex items-center gap-1.5">
                          <span className="text-gray-600 text-[10px]">#{index + 1}</span>
                          <span>{w}</span>
                        </span>
                        {isActive && (
                          <span className="text-[9px] bg-emerald-500/20 px-1.5 py-0.5 rounded text-emerald-400 tracking-wider">
                            ACTIVE
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-gray-600 italic font-mono" id="dictionary-locked-notice">
                Predefined catalog is encrypted to keep game guesses entirely fair.
              </div>
            )}
          </div>

          {/* Concept Inspector Component - Code behind Console */}
          <div className="bg-gray-900/40 border border-gray-800 rounded-xl p-4 flex flex-col" id="code-inspector-card">
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-800/60">
              <h3 className="text-sm font-medium text-gray-300 flex items-center gap-1.5">
                <Code className="w-4 h-4 text-emerald-400" />
                Console key Concepts Applied
              </h3>
              <button
                onClick={() => setShowCodeInsight(!showCodeInsight)}
                className="text-xs text-emerald-400 hover:underline"
                id="btn-toggle-code"
              >
                {showCodeInsight ? 'Collapse inspector' : 'Expand inspector'}
              </button>
            </div>

            {showCodeInsight && (
              <div className="space-y-4" id="code-insights-body">
                <p className="text-xs text-gray-400 leading-relaxed">
                  Below is the equivalent low-level Python or shell logic of this game. It runs iteratively inside a loop condition, checking letter structures matching input vectors:
                </p>

                {/* Simulated Syntax Highlighter Box */}
                <div className="bg-[#04060b] border border-gray-950 rounded-lg p-3 overflow-x-auto text-xs font-mono leading-relaxed" id="pseudocode-highlight-box">
                  <div className="flex justify-between border-b border-gray-950 pb-2 mb-2 text-[10px] text-gray-500" id="vibe-label">
                    <span># HANGMAN_CORE.py</span>
                    <span>console algorithm</span>
                  </div>
                  
                  <div className="space-y-1.5 text-gray-300" id="code-lines">
                    <div>
                      <span className="text-purple-400">import</span> random
                    </div>
                    <div>
                      <span className="text-gray-500"># 1. Lists & predefined words</span>
                    </div>
                    <div>
                      words = [<span className="text-emerald-300">"REACT"</span>, <span className="text-emerald-300">"TAILWIND"</span>, <span className="text-emerald-300">...</span>]
                    </div>
                    <div>
                      word = random.choice(words)  <span className="text-gray-500"># Random choice</span>
                    </div>
                    <div>
                      guessed = set()
                    </div>
                    <div>
                      incorrect = <span className="text-amber-400">0</span>
                    </div>
                    <br />
                    <div>
                      <span className="text-gray-500"># 2. While loop standard game flow</span>
                    </div>
                    <div>
                      <span className="text-purple-400">while</span> incorrect &lt; <span className="text-amber-400">6</span>:
                    </div>
                    <div className="pl-4">
                      <span className="text-gray-500"># 3. String masking logic</span>
                    </div>
                    <div className="pl-4">
                      display = [c <span className="text-purple-400">if</span> c <span className="text-purple-400">in</span> guessed <span className="text-purple-400">else</span> <span className="text-emerald-300">"_"</span> <span className="text-purple-400">for</span> c <span className="text-purple-400">in</span> word]
                    </div>
                    <div className="pl-4">
                      print(<span className="text-emerald-300">"State: "</span> + <span className="text-emerald-300">" "</span>.join(display))
                    </div>
                    <br />
                    <div className="pl-4">
                      guess = input(<span className="text-emerald-300">"Enter letter: "</span>).upper()
                    </div>
                    <div className="pl-4">
                      <span className="text-gray-500"># 4. If-Else logic handles vectors</span>
                    </div>
                    <div className="pl-4">
                      <span className="text-purple-400">if</span> guess <span className="text-purple-400">in</span> word:
                    </div>
                    <div className="pl-8 text-emerald-400">
                      guessed.add(guess)
                    </div>
                    <div className="pl-4">
                      <span className="text-purple-400">else</span>:
                    </div>
                    <div className="pl-8 text-red-400">
                      incorrect += <span className="text-amber-400">1</span>
                    </div>
                  </div>
                </div>

                {/* Concept Mapping */}
                <div className="space-y-2 pointer-events-none" id="concept-mapping-list">
                  <div className="p-2.5 rounded bg-black/40 border border-gray-900 flex justify-between items-center text-xs">
                    <span className="text-gray-400 font-mono">1. Lists (Randomized Choice)</span>
                    <span className="font-mono text-[10px] bg-[#101726] text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">PREDEFINED LIST</span>
                  </div>
                  <div className="p-2.5 rounded bg-black/40 border border-gray-900 flex justify-between items-center text-xs">
                    <span className="text-gray-400 font-mono">2. Iterative loop simulation</span>
                    <span className="font-mono text-[10px] bg-[#101726] text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">REACTIVE LOOP</span>
                  </div>
                  <div className="p-2.5 rounded bg-black/40 border border-gray-900 flex justify-between items-center text-xs">
                    <span className="text-gray-400 font-mono">3. String parsing and masking</span>
                    <span className="font-mono text-[10px] bg-[#101726] text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">STRING SPLITS</span>
                  </div>
                  <div className="p-2.5 rounded bg-black/40 border border-gray-900 flex justify-between items-center text-xs">
                    <span className="text-gray-400 font-mono">4. Branching state routing</span>
                    <span className="font-mono text-[10px] bg-[#101726] text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">IF-ELSE CHECK</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

      </div>
    </div>
  );
}
