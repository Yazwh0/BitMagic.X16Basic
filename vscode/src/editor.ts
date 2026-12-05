// Editor support for BASIC files: problems as you type, and hovers for keywords and line numbers.
import * as vscode from 'vscode';
import { analyse, lineReferences, parseLines } from './analysis';
import { docsTarget, formatAddsDetail, keywordAt, showLink } from './docLink';
import { docsApi } from './docs';
import { helpFor } from './keywords';

export function registerEditorSupport(context: vscode.ExtensionContext) {
    const diagnostics = vscode.languages.createDiagnosticCollection('x16basic');
    const pending = new Map<string, NodeJS.Timeout>();

    const check = (document: vscode.TextDocument) => {
        if (document.languageId !== 'x16basic')
            return;
        diagnostics.set(document.uri, analyse(document.getText()).map(p => {
            const d = new vscode.Diagnostic(new vscode.Range(p.line, p.start, p.line, p.end), p.message,
                p.error ? vscode.DiagnosticSeverity.Error : vscode.DiagnosticSeverity.Warning);
            d.source = 'X16 BASIC';
            return d;
        }));
    };

    // as you type, but not on every key
    const checkSoon = (document: vscode.TextDocument) => {
        const key = document.uri.toString();
        clearTimeout(pending.get(key));
        pending.set(key, setTimeout(() => { pending.delete(key); check(document); }, 300));
    };

    context.subscriptions.push(
        diagnostics,
        vscode.workspace.onDidOpenTextDocument(check),
        vscode.workspace.onDidChangeTextDocument(e => checkSoon(e.document)),
        vscode.workspace.onDidCloseTextDocument(d => diagnostics.delete(d.uri)),
        vscode.languages.registerHoverProvider('x16basic', { provideHover }),
        vscode.languages.registerDefinitionProvider('x16basic', { provideDefinition }),
    );

    vscode.workspace.textDocuments.forEach(check);
}

function findTarget(document: vscode.TextDocument, position: vscode.Position): { target: number; range: vscode.Range } | undefined {
    const text = document.lineAt(position.line).text;
    const lines = parseLines(document.getText(), []);
    const line = lines.find(l => l.line === position.line);
    if (!line)
        return undefined;

    const reference = lineReferences(line, text).find(r => position.character >= r.start && position.character <= r.end);
    return reference ? { target: reference.target, range: new vscode.Range(position.line, reference.start, position.line, reference.end) } : undefined;
}

async function provideHover(document: vscode.TextDocument, position: vscode.Position): Promise<vscode.Hover | undefined> {
    // GOTO 100: show line 100
    const reference = findTarget(document, position);
    if (reference) {
        const target = parseLines(document.getText(), []).find(l => l.number === reference.target);
        if (!target)
            return undefined;
        const md = new vscode.MarkdownString();
        md.appendCodeblock(document.lineAt(target.line).text.trim(), 'x16basic');
        return new vscode.Hover(md, reference.range);
    }

    const found = keywordAt(document.lineAt(position.line).text, position.character);
    if (!found)
        return undefined;
    const help = helpFor(found.keyword, '');
    if (!help)
        return undefined;

    const md = new vscode.MarkdownString();
    md.appendCodeblock(help.syntax, 'x16basic');
    md.appendMarkdown(help.help);
    await addReference(md, found.keyword, help.syntax);
    return new vscode.Hover(md, new vscode.Range(position.line, found.start, position.line, found.end));
}

/**
 * With the X16 Reference installed: a link to the keyword's entry, and its FORMAT line when that says more than the
 * syntax above. The link works before the reference has downloaded anything (it downloads when clicked); the FORMAT
 * line only shows once it has.
 */
async function addReference(md: vscode.MarkdownString, keyword: string, syntax: string) {
    const target = docsTarget(keyword);
    if (!target || !vscode.extensions.getExtension('yazwh0.bitmagic-x16documentation'))
        return;

    const api = docsApi();
    if (api) {
        try {
            const [entry] = await api.lookup(target);
            if (entry?.signature && formatAddsDetail(entry.signature, syntax)) {
                md.appendMarkdown('\n\n*In the X16 Reference:*');
                md.appendCodeblock(entry.signature, 'x16basic');
            }
        } catch {
            // the reference had a problem: just the link, then
        }
    }

    const key = process.platform === 'darwin' ? 'Cmd+F1' : 'Ctrl+F1';
    md.appendMarkdown(`\n\n[Open in the X16 Reference](${showLink(target)}) (${key})`);
    md.isTrusted = { enabledCommands: ['x16docs.show'] };
}

/** Go to definition on a GOTO or GOSUB's number goes to that line. */
function provideDefinition(document: vscode.TextDocument, position: vscode.Position): vscode.Location | undefined {
    const reference = findTarget(document, position);
    if (!reference)
        return undefined;
    const target = parseLines(document.getText(), []).find(l => l.number === reference.target);
    return target ? new vscode.Location(document.uri, new vscode.Position(target.line, target.numberStart)) : undefined;
}
