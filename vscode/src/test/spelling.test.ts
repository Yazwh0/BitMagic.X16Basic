import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { basicWords, cspellJson, wordList, wordListPath } from '../spelling';
import { writeProject } from '../template';
import { tokeniserKeywords } from '../keywordList';

// the tokeniser's keywords, read from its source, so a keyword added there can't be missed here
function csharpKeywords(): string[] {
    const source = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'src', 'BitMagic.X16Basic', 'KeywordTable.cs'), 'utf8');
    const table = source.substring(source.indexOf('public static KeywordTable Default'));
    return [...table.matchAll(/"([^"]+)"/g)].map(m => m[1]).filter(k => /[A-Z]/.test(k));
}

test('the keyword list is the tokeniser\'s, in the same order', () => {
    const keywords = csharpKeywords();
    assert.ok(keywords.length > 140, `only ${keywords.length} keywords found in KeywordTable.cs`);
    assert.deepEqual([...tokeniserKeywords], keywords);
});

test('every keyword is a word', () => {
    const words = new Set(basicWords);
    const missing = tokeniserKeywords.map(k => k.replace(/[$(#]/g, '')).filter(w => !words.has(w));
    assert.deepEqual(missing, []);
});

test('the words are what cspell can match: letters, sorted, no repeats', () => {
    for (const w of basicWords)
        assert.match(w, /^[A-Z][A-Z0-9]*$/, w);
    assert.deepEqual([...basicWords], [...new Set(basicWords)].sort());
});

test('a new project gets the cspell files, and cspell.json uses the word list', () => {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'x16basic-spelling-'));
    writeProject(folder);

    const config = JSON.parse(fs.readFileSync(path.join(folder, 'cspell.json'), 'utf8'));
    assert.deepEqual(config, JSON.parse(cspellJson));
    assert.deepEqual(config.dictionaries, ['x16basic']);
    assert.equal(path.normalize(path.join(folder, config.dictionaryDefinitions[0].path)), path.normalize(path.join(folder, wordListPath)));

    const lines = fs.readFileSync(path.join(folder, wordListPath), 'utf8').split('\n').filter(l => l && !l.startsWith('#'));
    assert.deepEqual(lines, [...basicWords]);
    assert.equal(fs.readFileSync(path.join(folder, wordListPath), 'utf8'), wordList);
});
