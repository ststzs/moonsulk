// Inlines the scripts into index.html and writes one self-contained page: node prototype/build.js
const fs = require('node:fs'), path = require('node:path'), read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
fs.writeFileSync(path.join(__dirname, 'moonsulk.html'), read('index.html').replace(/\/\*(ENGINE|SCENE|LINES|ICONS|APP)\*\//g, (_, n) => read(n.toLowerCase() + '.js')));
