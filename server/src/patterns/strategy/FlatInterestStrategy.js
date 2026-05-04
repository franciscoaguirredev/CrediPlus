// Strategy concreta - "interes plano" (modelo gota a gota colombiano)
// cuota_total  = (monto + monto * tasa * plazo) / plazo
// cuota_interes constante = monto * tasa
// cuota_capital constante = monto / plazo
import { InterestStrategy, ratePerPeriod, addPeriods, round2 } from './InterestStrategy.js';

export class FlatInterestStrategy extends InterestStrategy {
    get name() { return 'plana'; }

    buildSchedule({ monto, tasaInteresMensual, plazoCuotas, frecuencia, fechaInicio }) {
        const tasa = ratePerPeriod(tasaInteresMensual, frecuencia);
        const interesPorCuota = round2(monto * tasa);
        const capitalPorCuota = round2(monto / plazoCuotas);
        const cuotas = [];
        let acumuladoCapital = 0;

        for (let i = 1; i <= plazoCuotas; i++) {
            // La ultima cuota absorbe el residuo del redondeo del capital
            const capital = i === plazoCuotas
                ? round2(monto - acumuladoCapital)
                : capitalPorCuota;
            acumuladoCapital += capital;
            cuotas.push({
                numero: i,
                fecha_vencimiento: addPeriods(fechaInicio, i, frecuencia),
                capital,
                interes: interesPorCuota,
                total: round2(capital + interesPorCuota)
            });
        }
        return cuotas;
    }
}
