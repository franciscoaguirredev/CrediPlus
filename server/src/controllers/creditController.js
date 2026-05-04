import { creditFacade } from '../patterns/facade/CreditFacade.js';
import { CreditRepository } from '../repositories/CreditRepository.js';

export function listCredits(req, res) {
    const clienteId = req.query.cliente_id;
    if (clienteId) return res.json(CreditRepository.listByCliente(Number(clienteId)));
    res.json(CreditRepository.list());
}

export function getCredit(req, res) {
    const id = Number(req.params.id);
    const credito = CreditRepository.findById(id);
    if (!credito) return res.status(404).json({ error: 'Credito no encontrado' });
    credito.cronograma = CreditRepository.cuotas(id);
    res.json(credito);
}

export function getCreditPayments(req, res) {
    const id = Number(req.params.id);
    res.json(CreditRepository.pagos(id));
}

// HU06, HU07, HU08 - delegado al Facade
export function createCredit(req, res) {
    const b = req.body || {};
    try {
        const credito = creditFacade.createCredit({
            clienteId: Number(b.cliente_id),
            usuarioId: req.user.id,
            monto: Number(b.monto),
            tasaInteresMensual: Number(b.tasa_interes_mensual),
            plazoCuotas: Number(b.plazo_cuotas),
            frecuencia: b.frecuencia,
            fechaInicio: b.fecha_inicio,
            estrategia: b.estrategia || 'plana'
        });
        res.status(201).json(credito);
    } catch (e) {
        res.status(e.status || 500).json({ error: e.message });
    }
}
