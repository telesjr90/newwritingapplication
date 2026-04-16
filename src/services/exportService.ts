import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import { AnalysisResult, AnalysisType } from '@/services/types/analysis';

interface ExportOptions {
  includeMetadata?: boolean;
  formatVersion?: string;
  customStyles?: Record<string, any>;
}

export class ExportService {
  private static formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  private static sanitizeFilename(name: string): string {
    return name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  }

  private static async generatePDF(
    data: AnalysisResult,
    type: AnalysisType,
    options: ExportOptions = {}
  ): Promise<Blob> {
    const doc = new jsPDF();
    const { includeMetadata = true } = options;

    // Add title
    doc.setFontSize(20);
    doc.text(`${type} Analysis Report`, 20, 20);

    // Add metadata if requested
    if (includeMetadata) {
      doc.setFontSize(12);
      doc.text(`Generated: ${this.formatDate(new Date())}`, 20, 35);
      doc.text(`Analysis Type: ${type}`, 20, 45);
    }

    // Add content based on analysis type
    doc.setFontSize(14);
    const yPosition = 60;

    switch (type) {
      case 'character':
        this.addCharacterAnalysis(doc, data, yPosition);
        break;
      case 'theme':
        this.addThemeAnalysis(doc, data, yPosition);
        break;
      case 'plot':
        this.addPlotAnalysis(doc, data, yPosition);
        break;
      default:
        this.addGenericAnalysis(doc, data, yPosition);
    }

    return doc.output('blob');
  }

  private static addCharacterAnalysis(doc: jsPDF, data: any, startY: number): void {
    let y = startY;
    const characters = data.characters || [];

    characters.forEach((char: any) => {
      doc.text(`Character: ${char.name}`, 20, y);
      y += 10;
      doc.setFontSize(12);
      doc.text(`Mentions: ${char.mentions}`, 30, y);
      y += 10;
      doc.text(`Relationships: ${char.relationships.length}`, 30, y);
      y += 20;
      doc.setFontSize(14);
    });
  }

  private static addThemeAnalysis(doc: jsPDF, data: any, startY: number): void {
    let y = startY;
    const themes = data.themes || [];

    themes.forEach((theme: any) => {
      doc.text(`Theme: ${theme.name}`, 20, y);
      y += 10;
      doc.setFontSize(12);
      doc.text(`Strength: ${theme.strength}`, 30, y);
      y += 10;
      doc.text(`Occurrences: ${theme.occurrences}`, 30, y);
      y += 20;
      doc.setFontSize(14);
    });
  }

  private static addPlotAnalysis(doc: jsPDF, data: any, startY: number): void {
    let y = startY;
    const plotPoints = data.plotPoints || [];

    plotPoints.forEach((point: any) => {
      doc.text(`Event: ${point.event}`, 20, y);
      y += 10;
      doc.setFontSize(12);
      doc.text(`Position: ${point.position}`, 30, y);
      y += 10;
      doc.text(`Impact: ${point.impact}`, 30, y);
      y += 20;
      doc.setFontSize(14);
    });
  }

  private static addGenericAnalysis(doc: jsPDF, data: any, startY: number): void {
    let y = startY;
    Object.entries(data).forEach(([key, value]) => {
      doc.text(`${key}: ${JSON.stringify(value)}`, 20, y);
      y += 15;
    });
  }

  private static async generateCSV(
    data: AnalysisResult,
    type: AnalysisType
  ): Promise<Blob> {
    const rows: string[] = [];

    // Add headers
    const headers = Object.keys(data);
    rows.push(headers.join(','));

    // Add data
    const values = headers.map(header => {
      const value = data[header];
      return typeof value === 'object' ? JSON.stringify(value) : value;
    });
    rows.push(values.join(','));

    return new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
  }

  private static async generateJSON(
    data: AnalysisResult,
    options: ExportOptions = {}
  ): Promise<Blob> {
    const { includeMetadata = true } = options;

    const exportData = {
      ...(includeMetadata ? {
        metadata: {
          generatedAt: new Date().toISOString(),
          formatVersion: options.formatVersion || '1.0',
        },
      } : {}),
      data,
    };

    return new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
  }

  static async exportAnalysis(
    data: AnalysisResult,
    type: AnalysisType,
    format: 'pdf' | 'csv' | 'json',
    options: ExportOptions = {}
  ): Promise<void> {
    let blob: Blob;
    const timestamp = this.formatDate(new Date());
    const sanitizedType = this.sanitizeFilename(type);

    try {
      switch (format) {
        case 'pdf':
          blob = await this.generatePDF(data, type, options);
          saveAs(blob, `analysis_${sanitizedType}_${timestamp}.pdf`);
          break;

        case 'csv':
          blob = await this.generateCSV(data, type);
          saveAs(blob, `analysis_${sanitizedType}_${timestamp}.csv`);
          break;

        case 'json':
          blob = await this.generateJSON(data, options);
          saveAs(blob, `analysis_${sanitizedType}_${timestamp}.json`);
          break;

        default:
          throw new Error(`Unsupported export format: ${format}`);
      }
    } catch (error) {
      console.error('Export failed:', error);
      throw new Error(`Failed to export analysis: ${error.message}`);
    }
  }
}
