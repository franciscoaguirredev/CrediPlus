import { useEffect, useState } from 'react';
import { api, fmtCOP, fmtDate } from '../api/client.js';

export default function Reports() {
    const [summary, setSummary] = useState(null);
    const [overdue, setOverdue] = useState(null);
    const [err, setErr] = useState(null);

    useEffect(() => {
        Promise.all([
            api.get('/api/reports/financial-summary'),
            api.get('/api/reports/overdue-portfolio')
        ])
            .then(([s, o]) => { setSummary(s); setOverdue(o); })
            .catch((e) => setErr(e.message));
    }, []);

    if (err) return <div className="alert alert-error">{err}</div>;
    if (!summary || !overdue) return <p>Cargando informes...</p>;

    const { creditos, pagos, cartera_vencida } = summary.data;

    return (
        <>
            <h1>Informes</h1>
            <p className="subtitle">Visualizacion de datos clave del sistema de creditos.</p>

            <h2>Resumen Financiero</h2>
            <div className="kpi-grid">
                <div className="kpi">
                    <h3>Capital prestado</h3>
                    <div className="value">{fmtCOP(summary.summary.capital_prestado)}</div>
                    <div className="sub">{creditos.total} creditos</div>
                </div>
                <div className="kpi">
                    <h3>Intereses ganados</h3>
                    <div className="value">{fmtCOP(summary.summary.intereses_ganados)}</div>
                    <div className="sub">{pagos.total_pagos} pagos</div>
                </div>
                <div className="kpi">
                    <h3>Saldo pendiente</h3>
                    <div className="value">{fmtCOP(summary.summary.saldo_pendiente)}</div>
                    <div className="sub">{creditos.activos} activos / {creditos.cancelados} cancelados</div>
                </div>
                <div className="kpi">
                    <h3>Cuotas en mora</h3>
                    <div className="value">{fmtCOP(summary.summary.en_mora)}</div>
                    <div className="sub">{cartera_vencida.cuotas_vencidas} cuotas</div>
                </div>
            </div>

            <h2 style={{ marginTop: 36 }}>Cartera Vencida</h2>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="table">
                    <thead>
                        <tr>
                            <th>Credito</th>
                            <th>Cliente</th>
                            <th>Identificacion</th>
                            <th>Saldo</th>
                            <th>Cuotas vencidas</th>
                            <th>Valor vencido</th>
                            <th>Primera cuota vencida</th>
                            <th>Telefono</th>
                        </tr>
                    </thead>
                    <tbody>
                        {overdue.data.length === 0 && (
                            <tr><td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-soft)' }}>
                                Sin cartera vencida. Excelente.
                            </td></tr>
                        )}
                        {overdue.data.map((r) => (
                            <tr key={r.credito_id}>
                                <td>#{r.credito_id}</td>
                                <td>{r.cliente}</td>
                                <td>{r.identificacion}</td>
                                <td className="amount">{fmtCOP(r.saldo_capital)}</td>
                                <td>{r.cuotas_vencidas}</td>
                                <td className="amount">{fmtCOP(r.valor_vencido)}</td>
                                <td>{fmtDate(r.primera_cuota_vencida)}</td>
                                <td>{r.telefono}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="subtitle" style={{ marginTop: 16, fontSize: 12 }}>
                Reportes generados por <code>ReportFactory</code> (patron Factory Method) -
                generado: {fmtDate(summary.generatedAt)}
            </p>
        </>
    );
}
