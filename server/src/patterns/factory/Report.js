// Producto del Factory - interfaz comun para reportes
export class Report {
    /** @returns {{type:string, generatedAt:string, data:any, summary?:any}} */
    generate(_params) {
        throw new Error('Report.generate debe ser implementado por la subclase');
    }
}
