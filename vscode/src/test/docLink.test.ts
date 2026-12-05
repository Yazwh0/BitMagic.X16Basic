import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { docsTarget, formatAddsDetail, keywordAt, showLink, undocumented } from '../docLink';
import { tokeniserKeywords } from '../keywordList';

const at = (line: string, marker: string, offset = 0) => keywordAt(line, line.indexOf(marker) + offset)?.keyword;

test('finds the keyword under the cursor, with its $, # or (', () => {
    const line = '10 PRINT CHR$(65): PRINT#1,A$: X=TAB(5): GOSUB 100';
    assert.equal(at(line, 'PRINT'), 'PRINT');
    assert.equal(at(line, 'CHR$', 2), 'CHR$');
    assert.equal(at(line, 'PRINT#'), 'PRINT#');
    assert.equal(at(line, 'TAB'), 'TAB(');
    assert.equal(at(line, 'GOSUB', 4), 'GOSUB');
    assert.equal(at('20 go to 30', 'go'), 'GO');
    assert.equal(at('20 if a then 30', 'then'), 'THEN');
});

test('gives the range of the keyword', () => {
    const found = keywordAt('10 PRINT CHR$(65)', 10);
    assert.deepEqual(found, { keyword: 'CHR$', start: 9, end: 13 });
    assert.deepEqual(keywordAt('10 X=TAB(5)', 6), { keyword: 'TAB(', start: 5, end: 9 });
});

test('nothing for variables, line numbers, strings or REM text', () => {
    assert.equal(at('10 TOTAL=1', 'TOTAL'), undefined);
    assert.equal(at('10 A$="HI"', 'A$'), undefined);
    assert.equal(keywordAt('100 PRINT', 1), undefined);
    assert.equal(at('10 PRINT "GOSUB HERE"', 'GOSUB'), undefined);
    assert.equal(at('10 REM GOSUB LATER', 'GOSUB'), undefined);
    assert.equal(at('10 REM GOSUB LATER', 'REM'), 'REM');
});

test('what each keyword is in the X16 Reference', () => {
    assert.deepEqual(docsTarget('PRINT#'), { name: 'PRINT#', kind: 'basic' });
    assert.deepEqual(docsTarget('CHR$'), { name: 'CHR$', kind: 'basic' });
    assert.deepEqual(docsTarget('TAB('), { name: 'TAB', kind: 'basic' });
    assert.deepEqual(docsTarget('GO'), { name: 'GOTO', kind: 'basic' });
    for (const keyword of undocumented)
        assert.equal(docsTarget(keyword), undefined, keyword);
    assert.ok([...undocumented].every(k => tokeniserKeywords.includes(k)));
});

test('the FORMAT line shows only when it says more', () => {
    assert.equal(formatAddsDetail('POKE <address>, <value>', 'POKE address, value'), false);
    assert.equal(formatAddsDetail('LOAD <filename> [, <device>, <secondary_address> [, <load_address>]]', 'LOAD "name"[, device[, secondary[, address]]]'), true);
});

test('the link is a command link to x16docs.show with the target', () => {
    const link = showLink({ name: 'PRINT#', kind: 'basic' });
    assert.ok(link.startsWith('command:x16docs.show?'));
    assert.deepEqual(JSON.parse(decodeURIComponent(link.substring(link.indexOf('?') + 1))), [{ name: 'PRINT#', kind: 'basic' }]);
});
