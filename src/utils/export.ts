import { jsPDF } from 'jspdf';

export const exportToPDF = (narrativeText: string) => {
    const doc = new jsPDF();
    doc.text(narrativeText, 10, 10);
    doc.save('story-outline.pdf');
};

export const exportToWord = (narrativeText: string) => {
    const blob = new Blob([narrativeText], { type: 'application/msword' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'story-outline.doc';
    link.click();
};

export const exportToPlainText = (narrativeText: string) => {
    const blob = new Blob([narrativeText], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'story-outline.txt';
    link.click();
}; 