"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.exportToPlainText = exports.exportToWord = exports.exportToPDF = void 0;
const jspdf_1 = require("jspdf");
const exportToPDF = (narrativeText) => {
    const doc = new jspdf_1.jsPDF();
    doc.text(narrativeText, 10, 10);
    doc.save('story-outline.pdf');
};
exports.exportToPDF = exportToPDF;
const exportToWord = (narrativeText) => {
    const blob = new Blob([narrativeText], { type: 'application/msword' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'story-outline.doc';
    link.click();
};
exports.exportToWord = exportToWord;
const exportToPlainText = (narrativeText) => {
    const blob = new Blob([narrativeText], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'story-outline.txt';
    link.click();
};
exports.exportToPlainText = exportToPlainText;
