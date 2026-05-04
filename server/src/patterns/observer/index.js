// Bootstrap del Observer: registra todos los listeners en el bus
import { eventBus, Events } from './EventBus.js';
import { auditLogListener } from './AuditLogListener.js';
import { paymentAppliedListener } from './PaymentAppliedListener.js';

let registered = false;

export function registerListeners() {
    if (registered) return;
    registered = true;

    // Auditoria para ambos eventos
    eventBus.subscribe(Events.CREDIT_CREATED, auditLogListener(Events.CREDIT_CREATED));
    eventBus.subscribe(Events.PAYMENT_REGISTERED, auditLogListener(Events.PAYMENT_REGISTERED));

    // Aplicacion del pago (cuotas + saldo + estado)
    eventBus.subscribe(Events.PAYMENT_REGISTERED, paymentAppliedListener);
}

export { eventBus, Events };
