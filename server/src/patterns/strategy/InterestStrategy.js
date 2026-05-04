// Patron Strategy - interfaz comun para calculo de cronograma
// Cada estrategia concreta debe implementar buildSchedule(input) y devolver
// una lista de { numero, fecha_vencimiento, capital, interes, total }

export class InterestStrategy {
    /**
     * @param {{monto:number, tasaInteresMensual:number, plazoCuotas:number,
     *          frecuencia:'diaria'|'semanal'|'quincenal'|'mensual',
     *          fechaInicio:string}} input
     * @returns {Array<{numero:number, fecha_vencimiento:string,
     *                  capital:number, interes:number, total:number}>}
     */
    buildSchedule(input) {
        throw new Error('InterestStrategy.buildSchedule debe ser implementado por la subclase');
    }

    get name() {
        throw new Error('InterestStrategy.name debe ser definido por la subclase');
    }
}

// Util compartida: ajusta una tasa mensual a la frecuencia real de la cuota
export function ratePerPeriod(tasaMensual, frecuencia) {
    switch (frecuencia) {
        case 'diaria':    return tasaMensual / 30;
        case 'semanal':   return tasaMensual / 4;
        case 'quincenal': return tasaMensual / 2;
        case 'mensual':   return tasaMensual;
        default: throw new Error(`Frecuencia desconocida: ${frecuencia}`);
    }
}

export function addPeriods(isoDate, periods, frecuencia) {
    const d = new Date(isoDate + 'T00:00:00');
    switch (frecuencia) {
        case 'diaria':    d.setDate(d.getDate() + periods); break;
        case 'semanal':   d.setDate(d.getDate() + 7 * periods); break;
        case 'quincenal': d.setDate(d.getDate() + 15 * periods); break;
        case 'mensual':   d.setMonth(d.getMonth() + periods); break;
        default: throw new Error(`Frecuencia desconocida: ${frecuencia}`);
    }
    return d.toISOString().slice(0, 10);
}

export function round2(n) {
    return Math.round(n * 100) / 100;
}
