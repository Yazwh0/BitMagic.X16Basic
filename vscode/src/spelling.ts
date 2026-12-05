// The BASIC keywords as words for a spell checker, so Code Spell Checker (cspell) doesn't flag GOSUB, VPOKE and the
// rest. New projects get them in .vscode/x16basic-words.txt, used by their cspell.json. No vscode dependency.
//
// These are KeywordTable.Default's keywords (src/BitMagic.X16Basic/KeywordTable.cs), without the $, ( and # that
// some end in. cspell splits words at digits, so I2CPOKE's letters after the digit are here too. A test checks
// none are missing.

export const basicWords: readonly string[] = [
    'ABS', 'AND', 'ASC', 'ATN', 'BANK', 'BANNER', 'BASLOAD', 'BIN', 'BINPUT', 'BLOAD', 'BOOT', 'BSAVE', 'BVERIFY',
    'BVLOAD', 'CHAR', 'CHR', 'CLOSE', 'CLR', 'CLS', 'CMD', 'CODEX', 'COLOR', 'CONT', 'COS', 'CPEEK', 'CPOKE', 'DATA',
    'DEF', 'DIM', 'DOS', 'EDIT', 'END', 'EXEC', 'EXP', 'FMCHORD', 'FMDRUM', 'FMFREQ', 'FMINIT', 'FMINST', 'FMNOTE',
    'FMPAN', 'FMPLAY', 'FMPOKE', 'FMVIB', 'FMVOL', 'FN', 'FOR', 'FRAME', 'FRE', 'GEOS', 'GET', 'GO', 'GOSUB', 'GOTO',
    'HELP', 'HEX', 'I2CPEEK', 'I2CPOKE', 'IF', 'INPUT', 'INT', 'JOY', 'KEYMAP', 'LEFT', 'LEN', 'LET', 'LINE',
    'LINPUT', 'LIST', 'LOAD', 'LOCATE', 'LOG', 'MB', 'MENU', 'MID', 'MON', 'MOUSE', 'MOVSPR', 'MWHEEL', 'MX', 'MY',
    'NEW', 'NEXT', 'NOT', 'OLD', 'ON', 'OPEN', 'OR', 'OVAL', 'PEEK', 'POINTER', 'POKE', 'POS', 'POWEROFF', 'PRINT',
    'PSET', 'PSGCHORD', 'PSGFREQ', 'PSGINIT', 'PSGNOTE', 'PSGPAN', 'PSGPLAY', 'PSGVOL', 'PSGWAV', 'READ', 'REBOOT',
    'RECT', 'REM', 'REN', 'RESET', 'RESTORE', 'RETURN', 'RIGHT', 'RING', 'RND', 'RPT', 'RUN', 'SAVE', 'SCREEN', 'SGN',
    'SIN', 'SLEEP', 'SPC', 'SPRITE', 'SPRMEM', 'SQR', 'STEP', 'STOP', 'STR', 'STRPTR', 'SYS', 'TAB', 'TAN', 'TATTR',
    'TDATA', 'TEST', 'THEN', 'TILE', 'TO', 'USR', 'VAL', 'VERIFY', 'VLOAD', 'VPEEK', 'VPOKE', 'WAIT',
];

/** Where the word list goes in a project. */
export const wordListPath = '.vscode/x16basic-words.txt';

/** The word list file: a comment, then one word a line, as cspell reads it. */
export const wordList = [
    '# X16 BASIC keywords, so the spell checker doesn\'t flag them. Add your own words below.',
    ...basicWords,
].join('\n') + '\n';

/**
 * The project's cspell.json: the keywords as a dictionary for every file (so README and the like are covered
 * too), and the one the "add word" quick fix writes to.
 */
export const cspellJson = JSON.stringify({
    version: '0.2',
    dictionaryDefinitions: [
        { name: 'x16basic', path: `./${wordListPath}`, addWords: true },
    ],
    dictionaries: ['x16basic'],
}, null, 4) + '\n';
