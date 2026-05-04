import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { login, me } from '../controllers/authController.js';
import { listUsers, createUser } from '../controllers/userController.js';
import { listClients, getClient, createClient } from '../controllers/clientController.js';
import { listCredits, getCredit, createCredit, getCreditPayments } from '../controllers/creditController.js';
import { createPayment } from '../controllers/paymentController.js';
import { getReport } from '../controllers/reportController.js';

const router = Router();

// Auth
router.post('/auth/login', login);
router.get('/auth/me', authenticate, me);

// Usuarios (HU03 - solo prestamista crea cobradores)
router.get('/users', authenticate, requireRole('prestamista'), listUsers);
router.post('/users', authenticate, requireRole('prestamista'), createUser);

// Clientes (cobrador y prestamista)
router.get('/clients', authenticate, listClients);
router.get('/clients/:id', authenticate, getClient);
router.post('/clients', authenticate, createClient);

// Creditos
router.get('/credits', authenticate, listCredits);
router.get('/credits/:id', authenticate, getCredit);
router.get('/credits/:id/payments', authenticate, getCreditPayments);
router.post('/credits', authenticate, createCredit);

// Pagos
router.post('/payments', authenticate, createPayment);

// Reportes - el ReportFactory enruta por tipo
// RN14: el resumen financiero global y la cartera vencida son exclusivos del prestamista
router.get('/reports/:type', authenticate, (req, res, next) => {
    const restricted = ['financial-summary', 'overdue-portfolio'];
    if (restricted.includes(req.params.type) && req.user.rol !== 'prestamista') {
        return res.status(403).json({ error: 'Solo el prestamista puede consultar este reporte (RN14)' });
    }
    next();
}, getReport);

export default router;
