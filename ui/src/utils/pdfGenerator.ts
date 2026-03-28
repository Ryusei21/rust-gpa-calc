import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { SubjectEntry } from '../types';

// NOTE: For full Japanese support in client-side PDF generation without heavy assets,
// we often need to provide a font file. 
// For this environment, we will try to use a standard font or just ensure encoding is correct.
// However, jsPDF + standard fonts often fail with Japanese. 
// I will implement the logic first.

// URL for a Japanese font (IPAexGothic) which is open source and widely used for PDF generation
// Using a reliable CDN or GitHub Raw link. 
// Note: This is about 4-5MB.
const FONT_URL = "/fonts/IPAexGothic.ttf";

export const generatePDF = async (subjects: SubjectEntry[], gpa: number, useGradePoint: boolean = false) => {
    const doc = new jsPDF();

    // Robust loading:
    // We will attempt to fetch and add the font.
    // If it fails, we fall back to Helvetica.
    let currentFont = "helvetica";

    try {
        // For now, let's fetch. Browsers cache headers should handle repeated requests to the same URL efficiently.
        const response = await fetch(FONT_URL);
        if (response.ok) {
            const buffer = await response.arrayBuffer();
            const base64Font = arrayBufferToBase64(buffer);

            doc.addFileToVFS('IPAexGothic.ttf', base64Font);
            doc.addFont('IPAexGothic.ttf', 'IPAexGothic', 'normal');
            doc.setFont('IPAexGothic');
            currentFont = "IPAexGothic";
        } else {
            console.warn("Font fetch response not ok");
        }
    } catch (e) {
        console.warn("Font load failed, using Helvetica.", e);
    }

    // Add Title
    doc.setFontSize(22);
    doc.setTextColor(40, 44, 52); // Dark grey
    doc.text('GPA Report', 14, 20);

    // Add Date
    doc.setFontSize(10);
    doc.setTextColor(100);
    const date = new Date().toLocaleDateString();
    doc.text(`Generated on: ${date}`, 14, 28);

    // Add GPA Score Highlight
    doc.setDrawColor(56, 189, 248); // Light blue accent
    doc.setLineWidth(1);
    doc.line(14, 32, 196, 32);

    doc.setFontSize(16);
    doc.setTextColor(0);
    doc.text(`Overall GPA: ${gpa.toFixed(2)}`, 14, 45);

    // Prepare Table Data
    const tableColumn = ["Subject", "Credits", "Grade"];
    const tableRows: (string | number)[][] = [];

    subjects.forEach(subject => {
        let gradeDisplay = "";

        if (useGradePoint) {
            gradeDisplay = subject.grade_point.toFixed(1);
        } else {
            // If score is available and we are NOT forcing grade points, show score?
            // User asked to toggle between "4.0" (Grade Point) and "Original" (Letter/Score).
            if (subject.score !== undefined) {
                gradeDisplay = `${subject.score} (Score)`;
            } else {
                gradeDisplay = getGradeLabel(subject.grade_point);
            }
        }

        const subjectData = [
            subject.name || "Untitled",
            subject.credit,
            gradeDisplay
        ];
        tableRows.push(subjectData);
    });

    // Generate Table
    autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 55,
        theme: 'grid',
        styles: {
            font: currentFont, // Use the custom font or fallback
            fontSize: 10,
            cellPadding: 3,
        },
        headStyles: {
            fillColor: [56, 189, 248], // Light blue
            textColor: [255, 255, 255],
            fontStyle: 'bold',
        },
        alternateRowStyles: {
            fillColor: [241, 245, 249],
        },
    });

    // Footer
    const pageCount = doc.internal.pages.length - 1;
    doc.setFontSize(8);
    doc.setTextColor(150);
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.text(`Page ${i} of ${pageCount} - Rust Wasm GPA Calculator`, doc.internal.pageSize.width / 2, doc.internal.pageSize.height - 10, { align: 'center' });
    }

    // Save the PDF
    doc.save(`gpa_report_${date.replace(/\//g, '-')}.pdf`);
};

const getGradeLabel = (point: number): string => {
    if (point >= 4.0) return 'S';
    if (point >= 3.0) return 'A';
    if (point >= 2.0) return 'B';
    if (point >= 1.0) return 'C';
    return 'F';
};

function arrayBufferToBase64(buffer: ArrayBuffer): string {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
}
