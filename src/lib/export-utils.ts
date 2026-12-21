import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDuration, formatIndonesianDateFromISO, formatIndonesianDateLong } from './validation.ts';
import type { SchoolConfig, VisitorRecord } from '../types.ts';

function visitorToRow(v: VisitorRecord, index: number) {
  return {
    No: index + 1,
    'No. Registrasi': v.regNumber,
    'Nama Pengunjung': v.fullName,
    'Jenis Kelamin': v.gender,
    'No. WhatsApp': v.phone,
    Instansi: v.institution || '-',
    Alamat: v.address || '-',
    Kategori: v.category,
    Keperluan: v.purpose,
    'Bertemu Dengan': v.meetingWith || '-',
    'Unit / Bagian': v.unit || '-',
    'Jumlah Orang': v.guestCount,
    Tanggal: v.visitDate,
    'Jam Masuk': v.checkInTimeText,
    'Jam Keluar': v.checkOutTimeText || '-',
    Durasi: formatDuration(v.durationMinutes),
    Status: v.status,
    Keterangan: v.notes || '-',
  };
}

export function exportVisitorsToExcel(
  visitors: VisitorRecord[],
  filenamePrefix: string,
  sheetTitle = 'Buku Tamu',
): void {
  const rows = visitors.map((v, i) => visitorToRow(v, i));
  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 5 },
    { wch: 20 },
    { wch: 26 },
    { wch: 13 },
    { wch: 18 },
    { wch: 24 },
    { wch: 28 },
    { wch: 22 },
    { wch: 26 },
    { wch: 22 },
    { wch: 22 },
    { wch: 12 },
    { wch: 12 },
    { wch: 10 },
    { wch: 10 },
    { wch: 12 },
    { wch: 12 },
    { wch: 28 },
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetTitle.slice(0, 31));
  XLSX.writeFile(workbook, `${filenamePrefix}.xlsx`);
}

export function exportVisitorsBackupJSON(
  visitors: VisitorRecord[],
  config: SchoolConfig,
): void {
  const backup = {
    exportedAt: new Date().toISOString(),
    application: config.appName,
    schoolName: config.schoolName,
    totalRecords: visitors.length,
    config: {
      ...config,
      updatedAt: undefined,
    },
    visitors: visitors.map((v) => ({
      ...v,
      checkInAt: v.checkInAt?.toDate ? v.checkInAt.toDate().toISOString() : null,
      checkOutAt: v.checkOutAt?.toDate ? v.checkOutAt.toDate().toISOString() : null,
      updatedAt: v.updatedAt?.toDate ? v.updatedAt.toDate().toISOString() : null,
    })),
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup-lqbs-guestbook-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportVisitorsToPDF(
  visitors: VisitorRecord[],
  config: SchoolConfig,
  reportTitle: string,
  periodSubtitle: string,
  filenamePrefix: string,
): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Official Letterhead (Kop Laporan Resmi)
  doc.setFillColor(6, 53, 96);
  doc.rect(14, 10, pageWidth - 28, 1.5, 'F');

  doc.setTextColor(6, 53, 96);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text("LAMPUNG QUR'ANIC BOARDING SCHOOL", pageWidth / 2, 18, { align: 'center' });

  doc.setTextColor(11, 123, 132);
  doc.setFontSize(11);
  doc.text('SMK IT LQBS', pageWidth / 2, 23.5, { align: 'center' });

  doc.setTextColor(201, 147, 28);
  doc.setFontSize(9.5);
  doc.text('BUKU TAMU DIGITAL', pageWidth / 2, 28.5, { align: 'center' });

  if (config.address) {
    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(
      `${config.address}${config.phone ? `  |  Telp: ${config.phone}` : ''}${config.email ? `  |  ${config.email}` : ''}`,
      pageWidth / 2,
      32.5,
      { align: 'center' },
    );
  }

  doc.setDrawColor(6, 53, 96);
  doc.setLineWidth(0.7);
  doc.line(14, 35, pageWidth - 14, 35);
  doc.setDrawColor(201, 147, 28);
  doc.setLineWidth(0.35);
  doc.line(14, 36.2, pageWidth - 14, 36.2);

  // Report meta
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(reportTitle, 14, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`${periodSubtitle}  •  Total Data: ${visitors.length} kunjungan  •  Total Tamu: ${visitors.reduce((acc, v) => acc + v.guestCount, 0)} orang`, 14, 46.8);

  const tableRows = visitors.map((v, i) => [
    String(i + 1),
    v.regNumber,
    v.fullName,
    v.institution || '-',
    v.phone,
    v.category,
    v.purpose,
    v.meetingWith || '-',
    formatIndonesianDateFromISO(v.visitDate),
    `${v.checkInTimeText}${v.checkOutTimeText ? ` - ${v.checkOutTimeText}` : ''}`,
    formatDuration(v.durationMinutes),
    v.status,
  ]);

  autoTable(doc, {
    startY: 50,
    head: [[
      'No',
      'No. Registrasi',
      'Nama',
      'Instansi',
      'WhatsApp',
      'Kategori',
      'Keperluan',
      'Bertemu',
      'Tanggal',
      'Masuk/Keluar',
      'Durasi',
      'Status',
    ]],
    body: tableRows.length > 0 ? tableRows : [['-', '-', 'Tidak ada data kunjungan pada periode ini', '', '', '', '', '', '', '', '', '']],
    theme: 'grid',
    styles: {
      fontSize: 7.2,
      cellPadding: 2,
      textColor: [15, 23, 42],
      lineColor: [203, 213, 225],
      lineWidth: 0.15,
    },
    headStyles: {
      fillColor: [6, 53, 96],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.2,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14 },
  });

  // Official Signature Block
  const finalY = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY || 120;
  let sigY = finalY + 12;
  const pageHeight = doc.internal.pageSize.getHeight();
  if (sigY + 34 > pageHeight) {
    doc.addPage();
    sigY = 24;
  }

  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'normal');
  doc.text(`Lampung, ${formatIndonesianDateLong(new Date())}`, pageWidth - 65, sigY, { align: 'center' });

  doc.text('Petugas Penerima Tamu,', 55, sigY + 6, { align: 'center' });
  doc.text(config.headmasterTitle || 'Kepala Sekolah,', pageWidth - 65, sigY + 6, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.text(config.defaultReceptionistName || 'Petugas Resepsionis', 55, sigY + 26, { align: 'center' });
  doc.text(config.headmasterName || 'Kepala Sekolah', pageWidth - 65, sigY + 26, { align: 'center' });

  doc.setLineWidth(0.3);
  doc.setDrawColor(100, 116, 139);
  doc.line(30, sigY + 27.5, 80, sigY + 27.5);
  doc.line(pageWidth - 90, sigY + 27.5, pageWidth - 40, sigY + 27.5);

  doc.save(`${filenamePrefix}.pdf`);
}
