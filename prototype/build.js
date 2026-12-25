// Inlines engine.js into index.html and writes one self-contained page: node prototype/build.js
const fs = require('node:fs'), path = require('node:path'), at = f => path.join(__dirname, f);
fs.writeFileSync(at('moonsulk.html'), fs.readFileSync(at('index.html'), 'utf8').replace('/*ENGINE*/', () => fs.readFileSync(at('engine.js'), 'utf8')));
