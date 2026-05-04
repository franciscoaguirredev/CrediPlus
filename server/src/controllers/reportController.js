import { ReportFactory } from '../patterns/factory/ReportFactory.js';

export function getReport(req, res) {
    try {
        const report = ReportFactory.create(req.params.type);
        const params = { ...req.query };
        res.json(report.generate(params));
    } catch (e) {
        res.status(400).json({ error: e.message, available: ReportFactory.availableTypes() });
    }
}
