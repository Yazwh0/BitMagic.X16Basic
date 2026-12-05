// Copies the BASIC debug mode into debugmode/, where the extension tells X16D to load it from.
// Only our own assemblies: X16D provides BitMagic's.
const path = require('path');
const copyFiles = require('./copy-files');

const configuration = process.env.CONFIGURATION || 'Debug';
const from = path.join(__dirname, '..', '..', 'src', 'BitMagic.X16Basic.Debugger', 'bin', 'x64', configuration, 'net10.0');

copyFiles(from, path.join(__dirname, '..', 'debugmode'), /^BitMagic\.X16Basic(\.Debugger)?\.(dll|pdb)$/, `Build the debug mode first, nothing in ${from}`);
