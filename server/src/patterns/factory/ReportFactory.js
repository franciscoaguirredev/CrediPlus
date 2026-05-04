// Patron Factory Method - punto unico de creacion de reportes
import { FinancialSummaryReport } from './FinancialSummaryReport.js';
import { OverduePortfolioReport } from './OverduePortfolioReport.js';
import { RecentPaymentsReport } from './RecentPaymentsReport.js';

const REPORTS = {
    'financial-summary':  () => new FinancialSummaryReport(),
    'overdue-portfolio':  () => new OverduePortfolioReport(),
    'recent-payments':    () => new RecentPaymentsReport()
};

export class ReportFactory {
    static create(type) {
        const factory = REPORTS[type];
        if (!factory) {
            throw new Error(`Tipo de reporte desconocido: ${type}`);
        }
        return factory();
    }

    static availableTypes() {
        return Object.keys(REPORTS);
    }
}
