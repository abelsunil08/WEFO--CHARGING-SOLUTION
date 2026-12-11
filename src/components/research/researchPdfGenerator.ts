import { jsPDF } from 'jspdf';
import { PAPER_META, PAPER_SECTIONS } from './researchContent';
import { VERIFIED_REFERENCES } from '../../data/researchReferences';

export function generateResearchPdf(): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const maxWidth = pageWidth - margin * 2;
  let y = 20;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 18) {
      doc.addPage();
      y = 20;
    }
  };

  const writeWrapped = (
    text: string,
    fontSize: number,
    style: 'normal' | 'bold' | 'italic' = 'normal',
    color: [number, number, number] = [30, 30, 30],
    lineHeight = 5.2
  ) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxWidth) as string[];
    lines.forEach((line) => {
      ensureSpace(lineHeight + 2);
      doc.text(line, margin, y);
      y += lineHeight;
    });
  };

  writeWrapped(PAPER_META.title, 14, 'bold', [23, 23, 23], 6.4);
  y += 2;
  writeWrapped(PAPER_META.subtitle, 10, 'italic', [70, 70, 70], 4.8);
  y += 3;
  writeWrapped(`Authors: ${PAPER_META.authors.join(', ')}`, 10, 'bold', [23, 23, 23], 5);
  writeWrapped(PAPER_META.affiliation, 9, 'normal', [57, 150, 75], 4.6);
  y += 2;
  writeWrapped(PAPER_META.statusNotice, 8.5, 'italic', [163, 28, 27], 4.4);
  y += 4;

  doc.setDrawColor(200, 200, 200);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  PAPER_SECTIONS.forEach((sec) => {
    ensureSpace(14);
    writeWrapped(`${sec.number}. ${sec.title.toUpperCase()}`, 11, 'bold', [23, 23, 23], 5.6);
    y += 1;

    sec.paragraphs.forEach((p) => {
      writeWrapped(p, 9.5, 'normal', [40, 40, 40], 4.7);
      y += 1.8;
    });

    if (sec.equations && sec.equations.length > 0) {
      sec.equations.forEach((eq) => {
        ensureSpace(7);
        doc.setFont('courier', 'bold');
        doc.setFontSize(8.8);
        doc.setTextColor(23, 23, 23);
        const eqLines = doc.splitTextToSize(`  ${eq}`, maxWidth) as string[];
        eqLines.forEach((line) => {
          ensureSpace(5);
          doc.text(line, margin, y);
          y += 4.5;
        });
      });
      y += 2;
    }

    if (sec.table) {
      ensureSpace(22);
      writeWrapped(sec.table.caption, 8.8, 'bold', [40, 40, 40], 4.4);
      y += 1;
      sec.table.rows.forEach((r) => {
        writeWrapped(`• ${r[0]} (${r[1]}): ${r[2]}`, 8.5, 'normal', [50, 50, 50], 4.3);
      });
      y += 2;
    }

    y += 2;
  });

  VERIFIED_REFERENCES.forEach((ref, idx) => {
    writeWrapped(
      `[${idx + 1}] ${ref.authorsOrOrg} (${ref.year}). "${ref.title}." ${ref.publication}. Available: ${ref.url}`,
      8.8,
      'normal',
      [35, 35, 35],
      4.4
    );
    y += 1.2;
  });

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(
      `BOARDCHARGE | CODE GAVA | WEFO 2026 — Page ${i} of ${totalPages}`,
      margin,
      pageHeight - 10
    );
  }

  doc.save('BOARDCHARGE-Technical-Paper-CODE-GAVA-WEFO2026.pdf');
}
