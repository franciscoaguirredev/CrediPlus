// Seed - poblamos la BD con datos colombianos ficticios.
// Importante: usamos los mismos componentes (Facade, EventBus, Strategy)
// para que el estado quede idéntico al que produciría la app en uso real.

import bcrypt from 'bcryptjs';
import { db } from '../src/config/database.js';
import { UserRepository } from '../src/repositories/UserRepository.js';
import { ClientRepository } from '../src/repositories/ClientRepository.js';
import { PaymentRepository } from '../src/repositories/PaymentRepository.js';
import { creditFacade } from '../src/patterns/facade/CreditFacade.js';
import { registerListeners, eventBus, Events } from '../src/patterns/observer/index.js';

registerListeners();

// Limpieza idempotente (si init.js no se corrió antes)
db.exec(`
    DELETE FROM audit_log;
    DELETE FROM pagos;
    DELETE FROM cuotas;
    DELETE FROM creditos;
    DELETE FROM clientes;
    DELETE FROM usuarios;
    DELETE FROM sqlite_sequence;
`);

const hash = (p) => bcrypt.hashSync(p, 10);

// ---------------------------------------------------------------------------
// 1. USUARIOS
// ---------------------------------------------------------------------------
const prestamistaId = UserRepository.create({
    nombre: 'Andres', apellido: 'Restrepo Vélez',
    email: 'prestamista@crediplus.co',
    password_hash: hash('Admin123!'),
    rol: 'prestamista',
    telefono: '+57 300 555 0101',
    direccion: 'Carrera 43A # 1-50',
    ciudad: 'Medellin', pais: 'Colombia', codigo_postal: '050021',
    identificacion: '71632984'
});

const cobrador1Id = UserRepository.create({
    nombre: 'Luis Fernando', apellido: 'Gomez Henao',
    email: 'cobrador1@crediplus.co',
    password_hash: hash('Cobrador1!'),
    rol: 'cobrador',
    telefono: '+57 311 555 0202',
    direccion: 'Calle 50 # 65-30',
    ciudad: 'Bello', pais: 'Colombia', codigo_postal: '051050',
    identificacion: '1037612345',
    creado_por: prestamistaId
});

const cobrador2Id = UserRepository.create({
    nombre: 'Diana Carolina', apellido: 'Patiño Suarez',
    email: 'cobrador2@crediplus.co',
    password_hash: hash('Cobrador2!'),
    rol: 'cobrador',
    telefono: '+57 320 555 0303',
    direccion: 'Carrera 70 # 32-15',
    ciudad: 'Itagui', pais: 'Colombia', codigo_postal: '055412',
    identificacion: '43298761',
    creado_por: prestamistaId
});

console.log(`[seed] usuarios creados: 1 prestamista, 2 cobradores`);

// ---------------------------------------------------------------------------
// 2. CLIENTES (nombres y direcciones colombianos)
// ---------------------------------------------------------------------------
const clientesData = [
    { nombre: 'Sofia',     apellido: 'Rodriguez Ochoa',  identificacion: '1017234567', direccion: 'Cra 80 # 30-15, Belén',          telefono: '+57 301 234 5601', email: 'sofia.rodriguez@gmail.com',  estado_civil: 'soltera',  ocupacion: 'comerciante',     ingresos_mensuales: 1800000 },
    { nombre: 'Carlos',    apellido: 'Mendoza Tobon',    identificacion: '8002345671', direccion: 'Calle 10 # 45-20, Laureles',     telefono: '+57 302 345 6712', email: 'carlos.mendoza@hotmail.com', estado_civil: 'casado',   ocupacion: 'mecanico',        ingresos_mensuales: 1600000 },
    { nombre: 'Isabella',  apellido: 'Vargas Quintero',  identificacion: '1020345672', direccion: 'Cra 50 # 22-10, Estadio',        telefono: '+57 303 456 7823', email: 'isabella.vargas@gmail.com',  estado_civil: 'union libre', ocupacion: 'estilista',    ingresos_mensuales: 1400000 },
    { nombre: 'Alejandro', apellido: 'Ramirez Cardona',  identificacion: '7001456723', direccion: 'Calle 80 # 65-12, Robledo',      telefono: '+57 304 567 8934', email: 'alejandro.ramirez@gmail.com',estado_civil: 'soltero',  ocupacion: 'tendero',         ingresos_mensuales: 1500000 },
    { nombre: 'Valentina', apellido: 'Castro Lopez',     identificacion: '1024567834', direccion: 'Cra 65 # 48-30, Aranjuez',       telefono: '+57 305 678 9045', email: 'valentina.castro@gmail.com', estado_civil: 'soltera',  ocupacion: 'estudiante',      ingresos_mensuales: 900000 },
    { nombre: 'Mateo',     apellido: 'Hernandez Pérez',  identificacion: '1015678945', direccion: 'Cl 33 # 70-22, Floresta',        telefono: '+57 310 789 0156', email: 'mateo.hernandez@gmail.com',  estado_civil: 'casado',   ocupacion: 'taxista',         ingresos_mensuales: 2000000 },
    { nombre: 'Luciana',   apellido: 'Morales Arenas',   identificacion: '1018890123', direccion: 'Cl 7 Sur # 42-15, Poblado',      telefono: '+57 312 901 2367', email: 'luciana.morales@gmail.com',  estado_civil: 'soltera',  ocupacion: 'manicurista',     ingresos_mensuales: 1300000 },
    { nombre: 'Santiago',  apellido: 'Jimenez Salazar',  identificacion: '7102234561', direccion: 'Cra 76 # 80-23, Castilla',       telefono: '+57 313 012 3478', email: 'santiago.jimenez@gmail.com', estado_civil: 'casado',   ocupacion: 'albañil',         ingresos_mensuales: 1700000 },
    { nombre: 'Camila',    apellido: 'Restrepo Cano',    identificacion: '1023345672', direccion: 'Cl 67 # 52-19, Manrique',        telefono: '+57 314 123 4589', email: 'camila.restrepo@gmail.com',  estado_civil: 'union libre', ocupacion: 'panadera',     ingresos_mensuales: 1200000 },
    { nombre: 'Juan',      apellido: 'Pabón Marin',      identificacion: '7203456783', direccion: 'Cl 96 # 65-78, Niquía (Bello)',  telefono: '+57 315 234 5601', email: 'juan.pabon@gmail.com',       estado_civil: 'casado',   ocupacion: 'transportador',   ingresos_mensuales: 2100000 },
    { nombre: 'Manuela',   apellido: 'Acevedo Ríos',     identificacion: '1021456794', direccion: 'Cra 11 # 92-50, Chicó (Bogotá)', telefono: '+57 316 345 6712', email: 'manuela.acevedo@gmail.com',  estado_civil: 'soltera',  ocupacion: 'auxiliar contable',ingresos_mensuales: 1900000 },
    { nombre: 'Daniel',    apellido: 'Quiroz Bedoya',    identificacion: '7304567815', direccion: 'Cra 30 # 5-12, La Candelaria',   telefono: '+57 317 456 7823', email: 'daniel.quiroz@gmail.com',    estado_civil: 'soltero',  ocupacion: 'vendedor ambulante',ingresos_mensuales: 1100000 }
];

const clienteIds = clientesData.map((c, idx) => ClientRepository.create({
    ...c,
    registrado_por: idx % 2 === 0 ? cobrador1Id : cobrador2Id
}));

console.log(`[seed] clientes creados: ${clienteIds.length}`);

// ---------------------------------------------------------------------------
// 3. CRÉDITOS - usando el Facade (lo mismo que haría el endpoint real)
// ---------------------------------------------------------------------------
const today = new Date();
const isoDaysAgo = (n) => {
    const d = new Date(today);
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
};

const creditosInput = [
    { clienteIdx: 0,  monto:  500_000, tasa: 0.10, plazo: 4,  freq: 'semanal',   estrategia: 'plana',     diasAtras: 90, usuarioId: cobrador1Id },
    { clienteIdx: 1,  monto: 1_200_000, tasa: 0.05, plazo: 6,  freq: 'mensual',   estrategia: 'francesa',  diasAtras: 120, usuarioId: cobrador1Id },
    { clienteIdx: 2,  monto:  300_000, tasa: 0.20, plazo: 30, freq: 'diaria',    estrategia: 'plana',     diasAtras: 35, usuarioId: cobrador2Id },
    { clienteIdx: 3,  monto:  800_000, tasa: 0.08, plazo: 8,  freq: 'quincenal', estrategia: 'plana',     diasAtras: 80, usuarioId: cobrador2Id },
    { clienteIdx: 4,  monto:  200_000, tasa: 0.15, plazo: 4,  freq: 'semanal',   estrategia: 'plana',     diasAtras: 21, usuarioId: cobrador1Id },
    { clienteIdx: 5,  monto: 2_000_000, tasa: 0.04, plazo: 12, freq: 'mensual',   estrategia: 'francesa',  diasAtras: 180, usuarioId: cobrador1Id },
    { clienteIdx: 6,  monto:  600_000, tasa: 0.12, plazo: 6,  freq: 'semanal',   estrategia: 'plana',     diasAtras: 45, usuarioId: cobrador2Id },
    { clienteIdx: 7,  monto: 1_500_000, tasa: 0.06, plazo: 10, freq: 'mensual',   estrategia: 'francesa',  diasAtras: 200, usuarioId: cobrador1Id },
    { clienteIdx: 8,  monto:  400_000, tasa: 0.18, plazo: 4,  freq: 'quincenal', estrategia: 'plana',     diasAtras: 50, usuarioId: cobrador2Id },
    { clienteIdx: 9,  monto: 3_000_000, tasa: 0.03, plazo: 12, freq: 'mensual',   estrategia: 'francesa',  diasAtras: 60, usuarioId: cobrador1Id },
    { clienteIdx: 10, monto:  700_000, tasa: 0.10, plazo: 5,  freq: 'mensual',   estrategia: 'plana',     diasAtras: 70, usuarioId: cobrador2Id },
    { clienteIdx: 11, monto:  250_000, tasa: 0.20, plazo: 25, freq: 'diaria',    estrategia: 'plana',     diasAtras: 28, usuarioId: cobrador1Id }
];

const creditosCreados = [];
for (const c of creditosInput) {
    const credito = creditFacade.createCredit({
        clienteId: clienteIds[c.clienteIdx],
        usuarioId: c.usuarioId,
        monto: c.monto,
        tasaInteresMensual: c.tasa,
        plazoCuotas: c.plazo,
        frecuencia: c.freq,
        fechaInicio: isoDaysAgo(c.diasAtras),
        estrategia: c.estrategia
    });
    creditosCreados.push({ ...credito, _meta: c });
}

console.log(`[seed] creditos creados: ${creditosCreados.length}`);

// ---------------------------------------------------------------------------
// 4. PAGOS - generamos pagos parciales o totales sobre los creditos.
// Usamos el mismo flujo de la API: insertar pago + publicar evento.
// ---------------------------------------------------------------------------
const metodos = ['efectivo', 'transferencia', 'consignacion'];

let pagosTotales = 0;
for (const credito of creditosCreados) {
    // Cuántas cuotas pagar: entre 30% y 100% de las cuotas según azar
    const cuotas = credito.cronograma;
    const ratio = [0.3, 0.5, 0.7, 1.0][credito.id % 4];
    const numAPagar = Math.max(1, Math.round(cuotas.length * ratio));

    for (let i = 0; i < numAPagar; i++) {
        const cuota = cuotas[i];
        // Si la cuota aun no vence respecto a hoy, no la pagamos aun
        if (cuota.fecha_vencimiento > new Date().toISOString().slice(0, 10)) break;

        const monto = cuota.total;
        const fechaPago = cuota.fecha_vencimiento;
        const metodo = metodos[(credito.id + i) % metodos.length];

        const pagoId = PaymentRepository.create({
            credito_id: credito.id,
            fecha_pago: fechaPago,
            monto_pagado: monto,
            metodo_pago: metodo,
            registrado_por: credito.usuario_id
        });
        eventBus.publish(Events.PAYMENT_REGISTERED, {
            pagoId,
            creditoId: credito.id,
            monto,
            fechaPago
        });
        pagosTotales++;
    }
}

console.log(`[seed] pagos creados: ${pagosTotales}`);

// ---------------------------------------------------------------------------
// Resumen
// ---------------------------------------------------------------------------
const stats = {
    usuarios: db.prepare('SELECT COUNT(*) c FROM usuarios').get().c,
    clientes: db.prepare('SELECT COUNT(*) c FROM clientes').get().c,
    creditos: db.prepare('SELECT COUNT(*) c FROM creditos').get().c,
    cuotas: db.prepare('SELECT COUNT(*) c FROM cuotas').get().c,
    pagos: db.prepare('SELECT COUNT(*) c FROM pagos').get().c,
    creditos_cancelados: db.prepare("SELECT COUNT(*) c FROM creditos WHERE estado = 'cancelado'").get().c,
    audit_log: db.prepare('SELECT COUNT(*) c FROM audit_log').get().c
};

console.log('[seed] resumen:', stats);
console.log('[seed] credenciales:');
console.log('  prestamista@crediplus.co / Admin123!');
console.log('  cobrador1@crediplus.co   / Cobrador1!');
console.log('  cobrador2@crediplus.co   / Cobrador2!');
