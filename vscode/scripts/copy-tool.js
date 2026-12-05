// Copies x16basic, the command line tool (src/BitMagic.X16Basic.Tool), into tool/, where the extension runs it
// from to save and open .PRG files.
const path = require('path');
const copyFiles = require('./copy-files');

const configuration = process.env.CONFIGURATION || 'Debug';
const from = path.join(__dirname, '..', '..', 'src', 'BitMagic.X16Basic.Tool', 'bin', configuration, 'net10.0');

copyFiles(from, path.join(__dirname, '..', 'tool'), /^(x16basic\.(dll|runtimeconfig\.json|deps\.json)|BitMagic\.X16Basic\.dll)$/, `Build the tool first, nothing in ${from}`);
