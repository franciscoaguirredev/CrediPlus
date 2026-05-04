// Listener Observer - guarda eventos en audit_log (RN13, RN15)
import { db } from '../../config/database.js';

const insertAudit = db.prepare(`
    INSERT INTO audit_log (evento, payload_json) VALUES (?, ?)
`);

export function auditLogListener(event) {
    return (payload) => {
        insertAudit.run(event, JSON.stringify(payload));
    };
}
