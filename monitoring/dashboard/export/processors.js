"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PdfExportProcessor = exports.ExcelExportProcessor = exports.CsvExportProcessor = exports.JsonExportProcessor = void 0;
class JsonExportProcessor {
    async process(data, options) {
        const jsonString = JSON.stringify(data, null, 2);
        return Buffer.from(jsonString, 'utf-8');
    }
}
exports.JsonExportProcessor = JsonExportProcessor;
class CsvExportProcessor {
    async process(data, options) {
        if (!Array.isArray(data)) {
            throw new Error('CSV export requires array data');
        }
        const headers = this.extractHeaders(data);
        const rows = this.convertToRows(data, headers);
        const csv = this.generateCsv(headers, rows);
        return Buffer.from(csv, 'utf-8');
    }
    extractHeaders(data) {
        const headers = new Set();
        data.forEach(item => {
            Object.keys(item).forEach(key => headers.add(key));
        });
        return Array.from(headers);
    }
    convertToRows(data, headers) {
        return data.map(item => headers.map(header => this.formatCsvValue(item[header])));
    }
    formatCsvValue(value) {
        if (value === null || value === undefined)
            return '';
        if (typeof value === 'object')
            return JSON.stringify(value);
        return String(value);
    }
    generateCsv(headers, rows) {
        const headerRow = headers.join(',');
        const dataRows = rows.map(row => row.join(','));
        return [headerRow, ...dataRows].join('\n');
    }
}
exports.CsvExportProcessor = CsvExportProcessor;
class ExcelExportProcessor {
    async process(data, options) {
        // Implement Excel export
        throw new Error('Excel export not implemented');
    }
}
exports.ExcelExportProcessor = ExcelExportProcessor;
class PdfExportProcessor {
    async process(data, options) {
        // Implement PDF export
        throw new Error('PDF export not implemented');
    }
}
exports.PdfExportProcessor = PdfExportProcessor;
