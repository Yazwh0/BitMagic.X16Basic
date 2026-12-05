// The X16 Reference (the BitMagic X16 Documentation extension), if it's installed: Ctrl+F1 on a keyword opens its
// entry, and keyword hovers link to it. Without it, nothing here does anything.

import * as vscode from 'vscode';
import { docsTarget, keywordAt } from './docLink';

const docsExtensionId = 'yazwh0.bitmagic-x16documentation';

/** The parts of the X16 Reference's API used here. */
export interface DocsApi {
    lookup(query: { name: string; kind: 'basic' }): Promise<{ signature?: string; summary: string }[]>;
    registerLookupProvider?(languageId: string,
        provider: (document: vscode.TextDocument, position: vscode.Position) => { name: string; kind: 'basic' } | undefined): vscode.Disposable;
}

let api: DocsApi | undefined;
let provider: vscode.Disposable | undefined;

/** The X16 Reference's API, once it's been found; undefined if it isn't installed. */
export function docsApi(): DocsApi | undefined {
    return api;
}

/** Looks for the X16 Reference now and whenever extensions change, and registers the Ctrl+F1 provider with it. */
export function registerDocs(context: vscode.ExtensionContext) {
    const connect = async () => {
        const ext = vscode.extensions.getExtension<DocsApi>(docsExtensionId);
        if (!ext) {
            api = undefined;
            provider?.dispose();
            provider = undefined;
            return;
        }
        if (api)
            return;
        try {
            api = await ext.activate();
            provider = api?.registerLookupProvider?.('x16basic', (document, position) => {
                const found = keywordAt(document.lineAt(position.line).text, position.character);
                return found ? docsTarget(found.keyword) : undefined;
            });
        } catch {
            api = undefined; // it failed to start: carry on without it
        }
    };

    context.subscriptions.push(
        vscode.extensions.onDidChange(connect),
        { dispose: () => provider?.dispose() },
    );
    connect();
}
