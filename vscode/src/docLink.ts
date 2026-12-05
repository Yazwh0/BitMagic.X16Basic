// Finding the keyword under the cursor, and what it is in the X16 Reference (the BitMagic X16 Documentation
// extension), for the hover's link and for Ctrl+F1. No vscode dependency, so it can be tested on its own.

import { codeRanges } from './analysis';
import { isKeyword } from './keywordList';

export interface KeywordAt {
    /** As the tokeniser has it: CHR$, PRINT#, TAB(. */
    keyword: string;
    start: number;
    end: number;
}

/** Keywords the X16 Reference has no entry for. */
export const undocumented: ReadonlySet<string> = new Set(['GEOS', 'TEST', 'CODEX', 'BANNER']);

/**
 * The keyword at a character of a line, if there is one: not in a string or after REM, and not a variable. Allows
 * for the $, # and ( some keywords end in.
 */
export function keywordAt(text: string, character: number): KeywordAt | undefined {
    if (!codeRanges(text).some(([s, e]) => character >= s && character <= e))
        return undefined;

    for (const m of text.matchAll(/[A-Za-z][A-Za-z0-9]*\$?/g)) {
        const start = m.index ?? 0;
        const end = start + m[0].length;
        if (character < start || character > end)
            continue;

        const word = m[0].toUpperCase();
        const next = text[end] ?? '';
        if ((next === '#' || next === '(') && isKeyword(word + next))
            return { keyword: word + next, start, end: end + 1 };
        if (isKeyword(word))
            return { keyword: word, start, end };
        return undefined;
    }
    return undefined;
}

/** What to look up in the X16 Reference for a keyword, or undefined if it has no entry. */
export function docsTarget(keyword: string): { name: string; kind: 'basic' } | undefined {
    if (undocumented.has(keyword))
        return undefined;
    if (keyword === 'GO')
        return { name: 'GOTO', kind: 'basic' };
    return { name: keyword.replace(/\($/, ''), kind: 'basic' };
}

/**
 * Whether the reference's FORMAT line says more than the hover's own syntax: words in it (bar punctuation and case)
 * that the syntax doesn't have. "POKE <address>, <value>" says nothing more than "POKE address, value".
 */
export function formatAddsDetail(format: string, syntax: string): boolean {
    const words = (s: string) => new Set(s.toUpperCase().split(/[^A-Z0-9$#]+/).filter(w => w));
    const known = words(syntax);
    return [...words(format)].some(w => !known.has(w));
}

/** The command link that opens a keyword in the reader. */
export function showLink(target: { name: string; kind: 'basic' }): string {
    return `command:x16docs.show?${encodeURIComponent(JSON.stringify([target]))}`;
}
