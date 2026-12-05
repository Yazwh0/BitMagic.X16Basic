// Every keyword the tokeniser knows, as KeywordTable.Default has them (src/BitMagic.X16Basic/KeywordTable.cs), with
// the $, ( and # they end in. A test checks this against the C# so the two can't drift. No vscode dependency.

export const tokeniserKeywords: readonly string[] = [
    // reslst: $80 to $CB
    'END', 'FOR', 'NEXT', 'DATA', 'INPUT#', 'INPUT', 'DIM', 'READ', 'LET', 'GOTO', 'RUN', 'IF', 'RESTORE',
    'GOSUB', 'RETURN', 'REM', 'STOP', 'ON', 'WAIT', 'LOAD', 'SAVE', 'VERIFY', 'DEF', 'POKE', 'PRINT#', 'PRINT',
    'CONT', 'LIST', 'CLR', 'CMD', 'SYS', 'OPEN', 'CLOSE', 'GET', 'NEW',
    'TAB(', 'TO', 'FN', 'SPC(', 'THEN', 'NOT', 'STEP', 'AND', 'OR',
    'SGN', 'INT', 'ABS', 'USR', 'FRE', 'POS', 'SQR', 'RND', 'LOG', 'EXP', 'COS', 'SIN', 'TAN', 'ATN', 'PEEK',
    'LEN', 'STR$', 'VAL', 'ASC', 'CHR$', 'LEFT$', 'RIGHT$', 'MID$', 'GO',
    // reslst2
    'MON', 'DOS', 'OLD', 'GEOS', 'VPOKE', 'VLOAD', 'SCREEN', 'PSET', 'LINE', 'FRAME', 'RECT', 'CHAR', 'MOUSE',
    'COLOR', 'TEST', 'RESET', 'CLS', 'CODEX', 'LOCATE', 'BOOT', 'KEYMAP', 'BLOAD', 'BVLOAD', 'BVERIFY', 'BANK',
    'FMINIT', 'FMNOTE', 'FMDRUM', 'FMINST', 'FMVIB', 'FMFREQ', 'FMVOL', 'FMPAN', 'FMPLAY', 'FMCHORD', 'FMPOKE',
    'PSGINIT', 'PSGNOTE', 'PSGVOL', 'PSGWAV', 'PSGFREQ', 'PSGPAN', 'PSGPLAY', 'PSGCHORD',
    // reslst3
    'REBOOT', 'POWEROFF', 'I2CPOKE', 'SLEEP', 'BSAVE', 'MENU', 'REN', 'LINPUT#', 'LINPUT', 'BINPUT#', 'HELP',
    'BANNER', 'EXEC', 'TILE', 'EDIT', 'SPRITE', 'SPRMEM', 'MOVSPR', 'BASLOAD', 'OVAL', 'RING',
    'VPEEK', 'MX', 'MY', 'MB', 'JOY', 'HEX$', 'BIN$', 'I2CPEEK', 'POINTER', 'STRPTR', 'RPT$', 'MWHEEL', 'TDATA', 'TATTR',
];

const keywordSet = new Set(tokeniserKeywords);

export function isKeyword(text: string): boolean {
    return keywordSet.has(text.toUpperCase());
}
