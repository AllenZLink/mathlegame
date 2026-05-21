import { useEffect, useMemo, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { PageHead, SiteFooter } from '../components/SiteLayout';
import StaticSeoContent from '../components/StaticSeoContent';
import homeContent from '../content/home.json';

const Keys = {
  ZERO: 0,
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5,
  SIX: 6,
  SEVEN: 7,
  EIGHT: 8,
  NINE: 9,
  PLUS: 10,
  MINUS: 11
};

const Colors = {
  GREEN: 'green',
  BROWN: 'brown',
  GRAY: 'gray',
  WHITE: 'white'
};

const GAME_ID = 1577;
const FIELD_NAMES = [
  'firstNumber0',
  'firstNumber1',
  'sign',
  'secondNumber0',
  'secondNumber1',
  'result0',
  'result1',
  'result2'
];

const solution = {
  rowNumber: 0,
  firstNumber0: Keys.SIX,
  firstNumber1: Keys.ZERO,
  sign: Keys.TWO,
  secondNumber0: Keys.MINUS,
  secondNumber1: Keys.ZERO,
  result0: Keys.SIX,
  result1: Keys.ZERO,
  result2: Keys.TWO
};

function emptyRow(rowNumber) {
  return {
    firstNumber0: null,
    firstNumber1: null,
    result0: null,
    result1: null,
    result2: null,
    secondNumber0: null,
    secondNumber1: null,
    sign: null,
    rowNumber
  };
}

function createInitialGame() {
  return {
    gameId: GAME_ID,
    rows: [emptyRow(0), emptyRow(1), emptyRow(2), emptyRow(3), emptyRow(4)],
    guessed: false,
    numberOfGuesses: 2,
    activeRow: 0,
    activeCell: 0
  };
}

function keyLabel(value) {
  if (value === Keys.PLUS) return '+';
  if (value === Keys.MINUS) return '-';
  return value == null ? '' : String(value);
}

function equationLabel(row) {
  return `${keyLabel(row.firstNumber0)}${keyLabel(row.firstNumber1)}${keyLabel(row.sign)}${keyLabel(row.secondNumber0)}${keyLabel(row.secondNumber1)} = ${keyLabel(row.result0)}${keyLabel(row.result1)}${keyLabel(row.result2)}`;
}

function isSign(value) {
  return value === Keys.PLUS || value === Keys.MINUS;
}

function rowValues(row) {
  return FIELD_NAMES.map((name) => row[name]);
}

function enteredValues(row) {
  return rowValues(row).filter((value) => value != null);
}

function isSameRow(a, b) {
  return FIELD_NAMES.every((name) => a[name] === b?.[name]);
}

function setCell(row, cell, value) {
  row[FIELD_NAMES[cell]] = value;
}

function cellValue(row, cell) {
  return row[FIELD_NAMES[cell]];
}

function scoreRow(row, target) {
  const guess = rowValues(row);
  const answer = rowValues(target);
  const remaining = [...answer];
  const score = new Array(8);

  for (let index = 0; index < guess.length; index += 1) {
    if (guess[index] != null && guess[index] === answer[index]) {
      delete remaining[index];
    }
  }

  for (let index = 0; index < guess.length; index += 1) {
    if (guess[index] == null) continue;
    if (guess[index] === answer[index]) {
      score[index] = Colors.GREEN;
    } else if (remaining.includes(guess[index])) {
      score[index] = Colors.BROWN;
      delete remaining[remaining.lastIndexOf(guess[index])];
    } else {
      score[index] = Colors.GRAY;
    }
  }

  return score;
}

function colorClass(color, colorBlind) {
  if (colorBlind) {
    if (color === Colors.GREEN) return 'bg-custom-yellow';
    if (color === Colors.BROWN) return 'bg-custom-blue';
    if (color === Colors.GRAY) return 'bg-gray-400';
    return '';
  }

  if (color === Colors.GREEN) return 'bg-green-300';
  if (color === Colors.BROWN) return 'bg-amber-400';
  if (color === Colors.GRAY) return 'bg-gray-400';
  return '';
}

function shareSquare(color, colorBlind) {
  if (colorBlind) {
    if (color === Colors.GREEN) return '🟧';
    if (color === Colors.BROWN) return '🟦';
    if (color === Colors.GRAY) return '⬜';
    return '';
  }

  if (color === Colors.GREEN) return '🟩';
  if (color === Colors.BROWN) return '🟨';
  if (color === Colors.GRAY) return '⬜';
  return '';
}

function shareLine(row, target, colorBlind) {
  return scoreRow(row, target).map((color) => shareSquare(color, colorBlind)).join('');
}

function isValidEquation(row) {
  const complete = FIELD_NAMES.every((name) => row[name] != null);
  const signPositionAllowed = !isSign(row.firstNumber0) && !isSign(row.secondNumber1);
  if (!complete || !signPositionAllowed) return false;

  let operator = null;
  let left = 0;
  let right = 0;

  if (isSign(row.firstNumber1)) {
    operator = row.firstNumber1;
    left = row.firstNumber0;
    right = row.secondNumber1 + 10 * row.secondNumber0 + 100 * row.sign;
  } else if (isSign(row.sign)) {
    operator = row.sign;
    left = 10 * row.firstNumber0 + row.firstNumber1;
    right = row.secondNumber1 + 10 * row.secondNumber0;
  } else if (isSign(row.secondNumber0)) {
    operator = row.secondNumber0;
    left = row.sign + 10 * row.firstNumber1 + 100 * row.firstNumber0;
    right = row.secondNumber1;
  } else {
    return false;
  }

  const result = row.result2 + 10 * row.result1 + 100 * row.result0;
  return operator === Keys.PLUS ? left + right === result : left - right === result;
}

function useStoredState(defaultValue, key) {
  const [value, setValue] = useState(defaultValue);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(key);
    if (saved != null) {
      setValue(JSON.parse(saved));
    }
    setReady(true);
  }, [key]);

  useEffect(() => {
    if (ready) {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  }, [key, ready, value]);

  return [value, setValue, ready];
}

function useEvent(eventName, handler) {
  useEffect(() => {
    window.addEventListener(eventName, handler);
    return () => window.removeEventListener(eventName, handler);
  }, [eventName, handler]);
}

function Cell({ settings, active, guessed, row, color, field }) {
  const base = `border flex justify-center items-center ${active ? ' border-blue-300 ' : ''}`;
  const value = keyLabel(row[field]);

  if (guessed) {
    return (
      <div className={`${base} ${colorClass(color, settings.enableColorBlind)} `} style={{ height: '40px' }}>
        {value}
      </div>
    );
  }

  return (
    <div className={base} style={{ height: '40px' }}>
      {value}
    </div>
  );
}

function Row({ activeRow, row, target, settings }) {
  const scores = scoreRow(row, target);
  const guessed = row.rowNumber < activeRow;
  const active = row.rowNumber === activeRow;

  return (
    <>
      {FIELD_NAMES.slice(0, 5).map((field, index) => (
        <Cell key={field} settings={settings} active={active} guessed={guessed} row={row} color={scores[index]} field={field} />
      ))}
      <div className="text-sm flex justify-center items-center">=</div>
      {FIELD_NAMES.slice(5).map((field, index) => (
        <Cell key={field} settings={settings} active={active} guessed={guessed} row={row} color={scores[index + 5]} field={field} />
      ))}
    </>
  );
}

function HelpIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function ExampleRow({ row, settings, highlight }) {
  const colors = FIELD_NAMES.map((field) => (field === highlight.field ? highlight.color : Colors.WHITE));
  return (
    <div className="grid grid-cols-9 mb-2">
      {FIELD_NAMES.slice(0, 5).map((field, index) => (
        <Cell key={field} settings={settings} active guessed row={row} color={colors[index]} field={field} />
      ))}
      <div className="text-sm flex justify-center items-center">=</div>
      {FIELD_NAMES.slice(5).map((field, index) => (
        <Cell key={field} settings={settings} active guessed row={row} color={colors[index + 5]} field={field} />
      ))}
    </div>
  );
}

function ModalShell({ children }) {
  return (
    <div className="fixed z-10 inset-0 overflow-y-auto" role="dialog" aria-modal="true">
      <div className="flex items-center justify-center min-h-screen p-4 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" />
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
          &#8203;
        </span>
        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md spd:w-full sm:p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

function HelpModal({ open, setOpen, settings }) {
  if (!open) return null;

  const first = {
    rowNumber: 0,
    firstNumber0: Keys.TWO,
    firstNumber1: Keys.EIGHT,
    sign: Keys.PLUS,
    secondNumber0: Keys.FOUR,
    secondNumber1: Keys.SEVEN,
    result0: Keys.ZERO,
    result1: Keys.SEVEN,
    result2: Keys.FIVE
  };
  const second = {
    rowNumber: 0,
    firstNumber0: Keys.SIX,
    firstNumber1: Keys.THREE,
    sign: Keys.MINUS,
    secondNumber0: Keys.ONE,
    secondNumber1: Keys.EIGHT,
    result0: Keys.ZERO,
    result1: Keys.FOUR,
    result2: Keys.FIVE
  };
  const third = {
    rowNumber: 0,
    firstNumber0: Keys.NINE,
    firstNumber1: Keys.TWO,
    sign: Keys.MINUS,
    secondNumber0: Keys.ONE,
    secondNumber1: Keys.FOUR,
    result0: Keys.ZERO,
    result1: Keys.SEVEN,
    result2: Keys.EIGHT
  };

  return (
    <ModalShell>
      <div>
        <div className="mt-3 text-left sm:mt-5">
          <h1 className="text-blue-800 text-xl pb-2">How to play?</h1>
          <div className="text-lg">
            Guess the exact addition or subtraction in five tries. The form of the equation is
            <p className="whitespace-nowrap">a + b = c or a - b = c, where c is positive</p>
          </div>
          <div className="font-light py-3 border-t border-blue-200 mt-4 pt-4">
            <h1 className="font-normal text-blue-800 text-xl pb-3 ">Examples</h1>
            <ExampleRow row={first} settings={settings} highlight={{ field: 'sign', color: Colors.GREEN }} />
            <span>
              The sign <span className="font-bold text-blue-900">+</span> is at the correct position.
            </span>
          </div>
          <div className="font-light py-3">
            <ExampleRow row={second} settings={settings} highlight={{ field: 'secondNumber0', color: Colors.BROWN }} />
            <span>
              The digit <span className="font-bold text-blue-900">1</span> is in the solution, but at the wrong spot.
            </span>
          </div>
          <div className="font-light py-3">
            <ExampleRow row={third} settings={settings} highlight={{ field: 'secondNumber1', color: Colors.GRAY }} />
            <span>
              The digit <span className="font-bold text-blue-900">4</span> does not appear in the equation.
            </span>
          </div>
          <div className="py-3 border-t border-blue-200 mt-4 pt-4">
            <h1 className="text-blue-800 text-xl pb-2 ">About</h1>
            <div className="font-light">
              <p>
                Hi, I am AllenZlink. If you have any questions, visit my GitHub at <a href="https://github.com/AllenZLink" target="_blank" rel="noreferrer" title="AllenZlink GitHub profile">github.com/AllenZLink</a>.
              </p>
              <span>
                This project is heavily inspired by <a href="https://www.powerlanguage.co.uk/wordle/" title="Wordle"> Wordle</a> and <a href="https://converged.yt/primel/" title="Primel">Primel</a>.
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-5 sm:mt-6">
        <button type="button" className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm" onClick={() => setOpen(false)}>
          Let&apos;s try!
        </button>
      </div>
    </ModalShell>
  );
}

function SettingsModal({ open, setOpen, settings, setSettings }) {
  if (!open) return null;

  return (
    <ModalShell>
      <div>
        <div className="mt-3 text-left sm:mt-5">
          <h1 className="text-blue-800 text-xl pb-2">Settings</h1>
          <div className="flex items-center justify-between gap-2 py-4">
            <div>
              <div className="text-gray-900 font-medium">Color Blind Mode</div>
              <div className="text-gray-500 text-sm">The default colors are not color blind friendly. Change them here.</div>
            </div>
            <button
              type="button"
              className={`${settings.enableColorBlind ? 'bg-teal-500' : 'bg-gray-200'} relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500`}
              onClick={() => setSettings({ ...settings, enableColorBlind: !settings.enableColorBlind })}
            >
              <span className={`${settings.enableColorBlind ? 'translate-x-5' : 'translate-x-0'} inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200`} />
            </button>
          </div>
        </div>
      </div>
      <div className="mt-5 sm:mt-6">
        <button type="button" className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm" onClick={() => setOpen(false)}>
          Close
        </button>
      </div>
    </ModalShell>
  );
}

function EndModal({ type, open, setOpen, gameState, settings }) {
  if (!open) return null;

  const success = type === 'success';
  const rows = success ? gameState.rows.slice(0, gameState.numberOfGuesses) : gameState.rows;
  const target = success ? gameState.rows[gameState.numberOfGuesses - 1] : solution;
  const score = rows.map((row) => shareLine(row, target, settings.enableColorBlind)).join('\n');
  const heading = success ? `Mathle ${GAME_ID} ${gameState.numberOfGuesses}/5` : `Mathle ${GAME_ID} 5/5`;
  const text = `${heading}\n${score}\n\nwww.mathlegame.net`;

  return (
    <ModalShell>
      <div>
        <div className="mt-3 text-left sm:mt-5">
          <h1 className={`${success ? 'text-green-800 text-xl' : 'text-red-800 text-2xl mb-2 border-b border-blue-200'} pb-2`}>
            {success ? 'Success! 💪' : 'Failure 😞'}
          </h1>
          <p className="py-1 text-gray-600">{success ? 'Good job! The next puzzle will be published tomorrow.' : 'Today was not your day. Try it again tomorrow! A new puzzle will be published every day.'}</p>
          {!success && (
            <p className="py-1 text-gray-600">
              The solution was: <b>{equationLabel(solution)}</b>
            </p>
          )}
          <p className="py-1 text-gray-600">{success ? 'Share your success with the world: ' : 'Share your result with the world anyways!'}</p>
          <div className="text-lg my-3 bg-blue-50 w-full p-5">
            <span className="mb-1 block font-mono text-sm">{heading}</span>
            <pre className="font-mono" style={{ lineHeight: 1 }}>
              {score}
              {'\n'}www.mathlegame.net
            </pre>
          </div>
        </div>
      </div>
      <div className="mt-5 sm:mt-6 flex gap-1">
        <button
          type="button"
          className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-500 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
          onClick={() => {
            navigator.clipboard.writeText(text);
            toast.success('Copied!');
          }}
        >
          Copy to share!
        </button>
        <a target="_blank" rel="noreferrer" title="Share Mathle result on X" className="no-underline inline-flex justify-center rounded-md border border-transparent shadow-sm py-2 bg-blue-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm" href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`}>
          <span className="w-5 h-5 mx-2 text-white">X</span>
        </a>
      </div>
      <button type="button" className="sr-only" onClick={() => setOpen(false)}>Close</button>
    </ModalShell>
  );
}

function NumberButton({ value, disabledNumbers, onClick, css }) {
  const disabled = disabledNumbers.has(value);
  if (disabled) {
    return <div className={`${css} bg-gray-300 text-black `}>{keyLabel(value)}</div>;
  }

  return (
    <div className={`${css} bg-blue-100  active:bg-blue-300 cursor-pointer `} onClick={() => onClick(value)}>
      {keyLabel(value)}
    </div>
  );
}

function Keyboard({ enableSign, enableEnter, enableDel, disabledNumbers, onNumber, onEnter, onDelete, onQuestionMark }) {
  const css = 'rounded p-2 flex items-center justify-center font-bold text-blue-900 ';

  function enterMinus() {
    if (enableSign && !disabledNumbers.has(Keys.MINUS)) onNumber(Keys.MINUS);
  }

  function enterPlus() {
    if (enableSign && !disabledNumbers.has(Keys.PLUS)) onNumber(Keys.PLUS);
  }

  useEvent('keydown', (event) => {
    const value = event.key;
    if (value === '-') enterMinus();
    else if (value === '+') enterPlus();
    else if ((value === 'Delete' || value === 'Backspace') && enableDel) onDelete();
    else if (value === 'Enter' && enableEnter) onEnter();
    else if (/^[0-9]$/.test(value)) {
      const number = Number(value);
      if (!disabledNumbers.has(number)) onNumber(number);
    }
  });

  return (
    <div className="grid grid-cols-3 text-xl px-4" style={{ width: '400px', gap: '8px' }}>
      {[Keys.ONE, Keys.TWO, Keys.THREE, Keys.FOUR, Keys.FIVE, Keys.SIX, Keys.SEVEN, Keys.EIGHT, Keys.NINE].map((value) => (
        <NumberButton key={value} css={css} value={value} disabledNumbers={disabledNumbers} onClick={onNumber} />
      ))}
      <div className={`${css}${!enableSign || disabledNumbers.has(Keys.MINUS) ? ' bg-gray-300 text-black ' : ' bg-blue-100  active:bg-blue-300 '}`} onClick={enterMinus}>
        -
      </div>
      <NumberButton css={css} value={Keys.ZERO} disabledNumbers={disabledNumbers} onClick={onNumber} />
      <div className={`${css}${!enableSign || disabledNumbers.has(Keys.PLUS) ? ' bg-gray-300 text-black ' : ' bg-blue-100  active:bg-blue-300 '}`} onClick={enterPlus}>
        +
      </div>
      <div className="rounded p-2 flex items-center justify-center font-bold text-blue-900 active:bg-blue-300 border border-blue-200 " onClick={onQuestionMark}>
        ?
      </div>
      <div className={`${css}${enableEnter ? ' bg-blue-100  active:bg-blue-300 ' : ' bg-gray-300 text-black '}`} onClick={() => enableEnter && onEnter()}>
        Enter
      </div>
      <div className={`${css}${enableDel ? ' bg-blue-100  active:bg-blue-300 ' : ' bg-gray-300 text-black '}`} onClick={() => enableDel && onDelete()}>
        DEL
      </div>
    </div>
  );
}

function MathleGame() {
  const [settings, setSettings, settingsReady] = useStoredState({ enableColorBlind: false, firstExplanation: true, language: null }, 'settings');
  const [gameState, setGameState] = useStoredState(createInitialGame(), `game-state-${GAME_ID}`);
  const [modal, setModal] = useState(null);
  const [signEntered, setSignEntered] = useState(false);

  const disabledNumbers = useMemo(() => {
    if (gameState.gameId !== GAME_ID) return new Set();
    if (gameState.guessed) return new Set([...Object.values(Keys)]);

    const disabled = new Set();
    for (let rowIndex = 0; rowIndex < gameState.activeRow; rowIndex += 1) {
      const row = gameState.rows[rowIndex];
      const score = scoreRow(row, solution);
      const guess = enteredValues(row);
      const answer = enteredValues(solution);
      guess.forEach((value, index) => {
        if (score[index] === Colors.GRAY && !answer.includes(value)) disabled.add(value);
      });
    }
    return disabled;
  }, [gameState]);

  useEffect(() => {
    if (gameState.gameId !== GAME_ID) {
      setGameState(createInitialGame());
      return;
    }

    if (gameState.guessed) {
      setModal(isSameRow(gameState.rows[gameState.numberOfGuesses - 1], solution) ? 'success' : 'failure');
    }
  }, [gameState, setGameState]);

  useEffect(() => {
    if (!settingsReady) return;

    if (settings.firstExplanation) {
      setModal('help');
      setSettings({ ...settings, firstExplanation: false });
    }
  }, [settingsReady]);

  function mutateActiveRow(mutator) {
    setGameState((current) => {
      const row = { ...current.rows[current.activeRow] };
      mutator(row, current);
      const rows = current.rows.map((item) => (item.rowNumber === row.rowNumber ? row : item));
      return { ...current, rows };
    });
  }

  function onNumber(value) {
    if (isSign(value)) setSignEntered(true);
    mutateActiveRow((row, current) => {
      setCell(row, current.activeCell, value);
    });
    setGameState((current) => ({ ...current, activeCell: Math.min(current.activeCell + 1, 8) }));
  }

  function onDelete() {
    mutateActiveRow((row, current) => {
      if (isSign(cellValue(row, current.activeCell - 1))) setSignEntered(false);
      setCell(row, current.activeCell - 1, null);
    });
    setGameState((current) => ({ ...current, activeCell: Math.max(current.activeCell - 1, 0) }));
  }

  function onEnter() {
    const row = gameState.rows[gameState.activeRow];
    if (!isValidEquation(row)) {
      toast.error('Equation is invalid');
      return;
    }

    if (isSameRow(row, solution)) {
      setGameState((current) => ({
        ...current,
        guessed: true,
        numberOfGuesses: current.activeRow + 1,
        activeRow: current.activeRow + 1,
        activeCell: 0
      }));
      setModal('success');
      setSignEntered(false);
      return;
    }

    if (gameState.activeRow >= 4) {
      setGameState((current) => ({ ...current, activeRow: 5, activeCell: 0, guessed: true, numberOfGuesses: 5 }));
      setModal('failure');
      setSignEntered(false);
      return;
    }

    setGameState((current) => ({ ...current, activeRow: Math.min(current.activeRow + 1, 5), activeCell: 0 }));
    setSignEntered(false);
  }

  return (
    <>
      <div className="flex flex-col items-center justify-center bg-white" style={{ minHeight: '100vh', maxHeight: '1000px' }}>
        <div className="border-b flex w-full" style={{ maxWidth: '400px' }}>
          <div className="w-1/3 flex items-center pl-2">
            <button type="button" aria-label="Help" className="text-gray-500 cursor-pointer hover:text-green-800 " onClick={() => setModal('help')}>
              <HelpIcon />
            </button>
          </div>
          <div className="w-1/3 text-center flex items-center justify-center">
            <h1 className="text-3xl font-semibold text-center ">MATHLE</h1>
          </div>
          <div className="w-1/3 flex items-center justify-end pr-2 ">
            <button type="button" aria-label="Settings" className="text-blue-800 hover:text-green-800 cursor-pointer" onClick={() => setModal('settings')}>
              <SettingsIcon />
            </button>
          </div>
        </div>

        <h2 className="px-4 pt-3 text-center text-sm font-normal text-gray-500" style={{ maxWidth: '400px', lineHeight: 1.45 }}>
          A math worlde game or a math game like wordle? that is this unwordle.
        </h2>

        <div className="grow flex flex-col items-center justify-center flex-1 text-center">
          <div className="grid grid-cols-9 font-mono px-4" style={{ width: '400px', gap: '5px' }}>
            {gameState.rows.map((row) => (
              <Row key={row.rowNumber} row={row} solutionRow={solution} target={solution} settings={settings} activeRow={gameState.activeRow} />
            ))}
          </div>
        </div>

        <div className="justify-self-end pb-2">
          <Keyboard
            enableSign={!signEntered}
            enableEnter={gameState.activeCell === 8}
            enableDel={gameState.activeCell > 0}
            disabledNumbers={disabledNumbers}
            onNumber={onNumber}
            onEnter={onEnter}
            onDelete={onDelete}
            onQuestionMark={() => setModal('help')}
          />
          <div>
            <Toaster />
          </div>
        </div>
      </div>

      <HelpModal open={modal === 'help'} setOpen={(open) => setModal(open ? 'help' : null)} settings={settings} />
      <SettingsModal open={modal === 'settings'} setOpen={(open) => setModal(open ? 'settings' : null)} settings={settings} setSettings={setSettings} />
      <EndModal type="success" open={modal === 'success'} setOpen={(open) => setModal(open ? 'success' : null)} gameState={gameState} settings={settings} />
      <EndModal type="failure" open={modal === 'failure'} setOpen={(open) => setModal(open ? 'failure' : null)} gameState={gameState} settings={settings} />
    </>
  );
}

export default function Home() {
  return (
    <>
      <PageHead meta={homeContent.meta} canonicalPath="/" />
      <MathleGame />
      <StaticSeoContent />
      <SiteFooter />
    </>
  );
}
