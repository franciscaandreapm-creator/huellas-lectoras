#!/usr/bin/env node
// Crea la «huella» (hash) de una nueva clave de creadora.
// Uso:  node tools/clave-creadora.mjs "mi clave nueva"
// Copia el resultado en js/config.js, en CREATOR_KEY_HASH.
import { createHash } from 'crypto';
const pw = process.argv[2];
if (!pw || pw.length < 10) { console.log('Escribe una clave de al menos 10 caracteres:  node tools/clave-creadora.mjs "mi clave nueva"'); process.exit(1); }
console.log(createHash('sha256').update('huellas-lectoras-creadora-v1:' + pw).digest('hex'));
