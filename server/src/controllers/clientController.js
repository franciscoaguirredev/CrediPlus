import { ClientRepository } from '../repositories/ClientRepository.js';

export function listClients(req, res) {
    const q = (req.query.q || '').trim();
    res.json(q ? ClientRepository.search(q) : ClientRepository.list());
}

export function getClient(req, res) {
    const c = ClientRepository.findById(Number(req.params.id));
    if (!c) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(c);
}

// HU04 - registrar cliente. RN03: datos personales requeridos
export function createClient(req, res) {
    const b = req.body || {};
    const required = ['nombre', 'apellido', 'identificacion'];
    for (const f of required) {
        if (!b[f]) return res.status(400).json({ error: `Campo requerido: ${f}` });
    }
    if (ClientRepository.findByIdentificacion(b.identificacion.trim())) {
        return res.status(409).json({ error: 'Ya existe un cliente con esa identificacion' });
    }

    const id = ClientRepository.create({
        nombre: b.nombre.trim(),
        apellido: b.apellido.trim(),
        identificacion: b.identificacion.trim(),
        direccion: b.direccion,
        telefono: b.telefono,
        email: b.email,
        estado_civil: b.estado_civil,
        ocupacion: b.ocupacion,
        ingresos_mensuales: Number(b.ingresos_mensuales) || 0,
        registrado_por: req.user.id
    });
    res.status(201).json({ id });
}
