// Crea (o recrea) el esquema de la base de datos a partir de schema.sql
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, DB_FILE } from '../src/config/database.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.join(__dirname, 'schema.sql');
const ddl = fs.readFileSync(schemaPath, 'utf8');

// Drop existente para reinicializar limpio (script idempotente)
db.exec(`
    DROP TABLE IF EXISTS audit_log;
    DROP TABLE IF EXISTS pagos;
    DROP TABLE IF EXISTS cuotas;
    DROP TABLE IF EXISTS creditos;
    DROP TABLE IF EXISTS clientes;
    DROP TABLE IF EXISTS usuarios;
`);

db.exec(ddl);

console.log(`[init] Esquema creado en ${DB_FILE}`);
