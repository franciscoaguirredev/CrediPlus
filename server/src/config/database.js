// Patron Singleton - conexion unica a SQLite (better-sqlite3)
// Justificacion: la BD vive en un archivo y SQLite no tolera multiples
// escritores concurrentes; ademas todos los repositorios deben compartir
// la misma instancia para participar en transacciones comunes.

import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DB_DIR = path.resolve(__dirname, '..', '..', 'data');
const DB_PATH = path.join(DB_DIR, 'crediplus.db');

class DatabaseSingleton {
    constructor() {
        if (DatabaseSingleton._instance) return DatabaseSingleton._instance;

        if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

        this._db = new Database(DB_PATH);
        this._db.pragma('journal_mode = WAL');
        this._db.pragma('foreign_keys = ON');

        DatabaseSingleton._instance = this;
    }

    get connection() {
        return this._db;
    }

    transaction(fn) {
        return this._db.transaction(fn);
    }
}

const instance = new DatabaseSingleton();
export const db = instance.connection;
export default instance;
export const DB_FILE = DB_PATH;
