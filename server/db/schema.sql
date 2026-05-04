-- CrediPlus - Esquema SQLite

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS usuarios (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre          TEXT NOT NULL,
    apellido        TEXT NOT NULL,
    email           TEXT NOT NULL UNIQUE,
    password_hash   TEXT NOT NULL,
    rol             TEXT NOT NULL CHECK (rol IN ('prestamista','cobrador')),
    telefono        TEXT,
    direccion       TEXT,
    ciudad          TEXT,
    pais            TEXT DEFAULT 'Colombia',
    codigo_postal   TEXT,
    identificacion  TEXT UNIQUE,
    activo          INTEGER NOT NULL DEFAULT 1,
    creado_por      INTEGER REFERENCES usuarios(id),
    created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS clientes (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre             TEXT NOT NULL,
    apellido           TEXT NOT NULL,
    identificacion     TEXT NOT NULL UNIQUE,
    direccion          TEXT,
    telefono           TEXT,
    email              TEXT,
    estado_civil       TEXT,
    ocupacion          TEXT,
    ingresos_mensuales REAL DEFAULT 0,
    registrado_por     INTEGER NOT NULL REFERENCES usuarios(id),
    created_at         TEXT NOT NULL DEFAULT (datetime('now'))
);

-- RN02, RN03 enforced via NOT NULL en cliente_id, monto, tasa, plazo y validacion en Facade
CREATE TABLE IF NOT EXISTS creditos (
    id                    INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id            INTEGER NOT NULL REFERENCES clientes(id),
    usuario_id            INTEGER NOT NULL REFERENCES usuarios(id),
    monto                 REAL NOT NULL CHECK (monto > 0),
    tasa_interes_mensual  REAL NOT NULL CHECK (tasa_interes_mensual >= 0),
    plazo_cuotas          INTEGER NOT NULL CHECK (plazo_cuotas > 0),
    frecuencia            TEXT NOT NULL CHECK (frecuencia IN ('diaria','semanal','quincenal','mensual')),
    fecha_inicio          TEXT NOT NULL,
    estrategia            TEXT NOT NULL CHECK (estrategia IN ('plana','francesa')),
    saldo_capital         REAL NOT NULL,
    estado                TEXT NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo','cancelado','vencido')),
    created_at            TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS cuotas (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    credito_id        INTEGER NOT NULL REFERENCES creditos(id) ON DELETE CASCADE,
    numero            INTEGER NOT NULL,
    fecha_vencimiento TEXT NOT NULL,
    capital           REAL NOT NULL,
    interes           REAL NOT NULL,
    total             REAL NOT NULL,
    pagada            INTEGER NOT NULL DEFAULT 0,
    fecha_pago        TEXT,
    UNIQUE (credito_id, numero)
);

-- RN13: registros de pago no se eliminan (no implementamos endpoint DELETE)
CREATE TABLE IF NOT EXISTS pagos (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    credito_id      INTEGER NOT NULL REFERENCES creditos(id),
    fecha_pago      TEXT NOT NULL,
    monto_pagado    REAL NOT NULL CHECK (monto_pagado > 0),
    abono_capital   REAL NOT NULL DEFAULT 0,
    abono_interes   REAL NOT NULL DEFAULT 0,
    metodo_pago     TEXT NOT NULL CHECK (metodo_pago IN ('efectivo','transferencia','consignacion')),
    registrado_por  INTEGER NOT NULL REFERENCES usuarios(id),
    created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Tabla escrita por el Observer (AuditLogListener)
CREATE TABLE IF NOT EXISTS audit_log (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    evento       TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_creditos_cliente ON creditos(cliente_id);
CREATE INDEX IF NOT EXISTS idx_cuotas_credito ON cuotas(credito_id);
CREATE INDEX IF NOT EXISTS idx_pagos_credito ON pagos(credito_id);
CREATE INDEX IF NOT EXISTS idx_pagos_fecha ON pagos(fecha_pago);
