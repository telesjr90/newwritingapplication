"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DataExportManager = void 0;
const crypto_1 = require("crypto");
const errors_1 = require("../errors");
class DataExportManager {
    constructor() {
        this.processors = new Map();
        this.registerDefaultProcessors();
    }
    async exportData(data, options, userId) {
        try {
            // Validate options
            this.validateOptions(options);
            // Get appropriate processor
            const processor = this.getProcessor(options.format);
            // Apply pre-export transformations
            const transformedData = await this.applyTransformations(data, options.transformations || []);
            // Apply security measures
            const securedData = await this.applySecurity(transformedData, options.security);
            // Execute export
            const exportedData = await this.executeExport(processor, securedData, options);
            // Generate metadata
            const metadata = await this.generateMetadata(exportedData, options, userId);
            return {
                data: exportedData,
                metadata,
                format: options.format,
                filename: this.generateFilename(options)
            };
        }
        catch (error) {
            throw this.wrapError(error, options);
        }
    }
    async executeExport(processor, data, options) {
        // Filter fields if specified
        const filteredData = options.fields
            ? this.filterFields(data, options.fields)
            : data;
        // Execute the export
        return processor.process(filteredData, options);
    }
    async applyTransformations(data, transformations) {
        let transformed = data;
        for (const transformation of transformations) {
            transformed = await this.applyTransformation(transformed, transformation);
        }
        return transformed;
    }
    async applyTransformation(data, transformation) {
        switch (transformation.type) {
            case 'filter':
                return this.filterData(data, transformation.config);
            case 'sort':
                return this.sortData(data, transformation.config);
            case 'aggregate':
                return this.aggregateData(data, transformation.config);
            case 'transform':
                return this.transformData(data, transformation.config);
            default:
                throw new errors_1.ExportError(`Unknown transformation type: ${transformation.type}`);
        }
    }
    async applySecurity(data, security) {
        if (!security)
            return data;
        let securedData = data;
        if (security.removePersonalData) {
            securedData = this.removePersonalData(securedData);
        }
        if (security.watermark) {
            securedData = await this.addWatermark(securedData, security.watermark);
        }
        if (security.encryptionKey) {
            securedData = await this.encryptData(securedData, security.encryptionKey);
        }
        return securedData;
    }
    async generateMetadata(data, options, userId) {
        return {
            timestamp: new Date(),
            format: options.format,
            recordCount: this.countRecords(data),
            fileSize: data.length,
            checksum: this.calculateChecksum(data),
            exportedBy: userId
        };
    }
    registerDefaultProcessors() {
        this.processors.set('json', new JsonExportProcessor());
        this.processors.set('csv', new CsvExportProcessor());
        this.processors.set('excel', new ExcelExportProcessor());
        this.processors.set('pdf', new PdfExportProcessor());
    }
    getProcessor(format) {
        const processor = this.processors.get(format);
        if (!processor) {
            throw new errors_1.ExportError(`No processor registered for format: ${format}`);
        }
        return processor;
    }
    validateOptions(options) {
        if (!options.format) {
            throw new errors_1.ExportError('Export format is required');
        }
        if (options.fields && !Array.isArray(options.fields)) {
            throw new errors_1.ExportError('Fields must be an array');
        }
        if (options.security?.encryptionKey && options.format === 'pdf') {
            throw new errors_1.ExportError('Encryption is not supported for PDF exports');
        }
    }
    generateFilename(options) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const base = options.filename || 'export';
        return `${base}-${timestamp}.${options.format}`;
    }
    calculateChecksum(data) {
        return (0, crypto_1.createHash)('sha256').update(data).digest('hex');
    }
    countRecords(data) {
        // Implement record counting logic based on format
        return 0; // Placeholder
    }
    wrapError(error, options) {
        if (error instanceof errors_1.ExportError) {
            return error;
        }
        return new errors_1.ExportError(`Export failed for format ${options.format}`, {
            cause: error,
            options
        });
    }
}
exports.DataExportManager = DataExportManager;
