// Strategy concreta - sistema frances (cuota fija, saldo decreciente)
// cuota = monto * (i / (1 - (1+i)^-n))
import { InterestStrategy, ratePerPeriod, addPeriods, round2 } from './InterestStrategy.js';

export class FrenchAmortizationStrategy extends InterestStrategy {
    get name() { return 'francesa'; }

    buildSchedule({ monto, tasaInteresMensual, plazoCuotas, frecuencia, fechaInicio }) {
        const i = ratePerPeriod(tasaInteresMensual, frecuencia);
        const n = plazoCuotas;
        const cuotaFija = i === 0
            ? monto / n
            : monto * (i / (1 - Math.pow(1 + i, -n)));

        const cuotas = [];
        let saldo = monto;

        for (let k = 1; k <= n; k++) {
            const interes = round2(saldo * i);
            let capital = round2(cuotaFija - interes);
            // Ajuste de la ultima cuota para que el saldo cierre exactamente en 0
            if (k === n) capital = round2(saldo);
            saldo = round2(saldo - capital);
            cuotas.push({
                numero: k,
                fecha_vencimiento: addPeriods(fechaInicio, k, frecuencia),
                capital,
                interes,
                total: round2(capital + interes)
            });
        }
        return cuotas;
    }
}
