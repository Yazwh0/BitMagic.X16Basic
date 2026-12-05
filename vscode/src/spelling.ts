// The BASIC keywords as words for a spell checker, so Code Spell Checker (cspell) doesn't flag GOSUB, VPOKE and the
// rest. New projects get them in .vscode/x16basic-words.txt, used by their cspell.json. No vscode dependency.
//
// The words are the tokeniser's keywords (keywordList.ts) without the $, ( and # some end in. cspell splits words
// at digits, so I2CPOKE's letters after the digit are words too.

import { tokeniserKeywords } from './keywordList';

function words(): string[] {
    const found = new Set<string>();
    for (const keyword of tokeniserKeywords) {
        const word = keyword.replace(/[$(#]/g, '');
        found.add(word);
        for (const run of word.split(/[0-9]+/))
            if (run.length >= 4 && run !== word)
                found.add(run);
    }
    return [...found].sort();
}

export const basicWords: readonly string[] = words();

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
