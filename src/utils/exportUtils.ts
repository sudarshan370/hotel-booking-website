import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Booking } from '../types';

export function exportToCSV(bookings: Booking[], filename = 'hotel_bookings.csv') {
  if (!bookings || bookings.length === 0) {
    alert('No booking records to export.');
    return;
  }

  const headers = [
    'Booking ID',
    'Guest Name',
    'Guest Email',
    'Guest Mobile',
    'Room Number',
    'Room Type',
    'Check-in Date',
    'Check-out Date',
    'Guests',
    'Total Amount ($)',
    'Status',
    'Special Requests',
    'Booking Date',
  ];

  const rows = bookings.map(b => [
    `"${b.id}"`,
    `"${b.guest_name.replace(/"/g, '""')}"`,
    `"${b.guest_email.replace(/"/g, '""')}"`,
    `"${b.guest_mobile.replace(/"/g, '""')}"`,
    `"${b.room_number}"`,
    `"${b.room_type}"`,
    `"${b.check_in_date}"`,
    `"${b.check_out_date}"`,
    b.number_of_guests,
    b.total_amount,
    `"${b.booking_status}"`,
    `"${(b.special_requests || '').replace(/"/g, '""')}"`,
    `"${b.created_at ? new Date(b.created_at).toLocaleDateString() : ''}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToExcel(bookings: Booking[], filename = 'hotel_bookings.xlsx') {
  if (!bookings || bookings.length === 0) {
    alert('No booking records to export.');
    return;
  }

  const data = bookings.map(b => ({
    'Booking ID': b.id,
    'Guest Name': b.guest_name,
    'Guest Email': b.guest_email,
    'Guest Mobile': b.guest_mobile,
    'Room Number': b.room_number,
    'Room Type': b.room_type,
    'Check-in Date': b.check_in_date,
    'Check-out Date': b.check_out_date,
    'Guests': b.number_of_guests,
    'Total Amount ($)': b.total_amount,
    'Status': b.booking_status,
    'Special Requests': b.special_requests || '',
    'Booking Date': b.created_at ? new Date(b.created_at).toLocaleDateString() : '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Bookings');
  XLSX.writeFile(workbook, filename);
}

export function exportToPDF(bookings: Booking[], filename = 'hotel_bookings.pdf') {
  if (!bookings || bookings.length === 0) {
    alert('No booking records to export.');
    return;
  }

  const doc = new jsPDF('landscape');

  // Title & Header
  doc.setFontSize(18);
  doc.setTextColor(30, 41, 59);
  doc.text('Grand Horizon Hotel - Bookings Report', 14, 20);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated on: ${new Date().toLocaleString()} | Total Records: ${bookings.length}`, 14, 27);

  const tableColumn = [
    'Guest Name',
    'Email',
    'Mobile',
    'Room',
    'Type',
    'Check-In',
    'Check-Out',
    'Guests',
    'Amount',
    'Status',
  ];

  const tableRows = bookings.map(b => [
    b.guest_name,
    b.guest_email,
    b.guest_mobile,
    b.room_number,
    b.room_type,
    b.check_in_date,
    b.check_out_date,
    b.number_of_guests,
    `$${b.total_amount}`,
    b.booking_status,
  ]);

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 32,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 58, 138], // Indigo dark
      textColor: 255,
      fontSize: 9,
      fontStyle: 'bold',
    },
    styles: {
      fontSize: 8,
      cellPadding: 2,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  doc.save(filename);
}
