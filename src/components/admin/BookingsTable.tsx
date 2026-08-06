import React, { useState } from 'react';
import {
  Search, Filter, ArrowUpDown, ChevronLeft, ChevronRight, Eye, Edit2, XCircle, Trash2,
  FileSpreadsheet, FileText, Download, Calendar, RefreshCw
} from 'lucide-react';
import { Booking } from '../../types';
import { exportToCSV, exportToExcel, exportToPDF } from '../../utils/exportUtils';

interface BookingsTableProps {
  bookings: Booking[];
  isLoading: boolean;
  onRefresh: () => void;
  onView: (booking: Booking) => void;
  onEdit: (booking: Booking) => void;
  onCancel: (booking: Booking) => void;
  onDelete: (booking: Booking) => void;
}

export const BookingsTable: React.FC<BookingsTableProps> = ({
  bookings,
  isLoading,
  onRefresh,
  onView,
  onEdit,
  onCancel,
  onDelete,
}) => {
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [roomTypeFilter, setRoomTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Sort State
  const [sortBy, setSortBy] = useState<'created_at' | 'check_in_date' | 'guest_name' | 'total_amount'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filter Logic
  const filteredBookings = bookings.filter(b => {
    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = b.guest_name.toLowerCase().includes(q);
      const matchEmail = b.guest_email.toLowerCase().includes(q);
      const matchMobile = b.guest_mobile.toLowerCase().includes(q);
      const matchRoom = b.room_number.toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchMobile && !matchRoom) return false;
    }

    // Room Type
    if (roomTypeFilter !== 'All' && b.room_type !== roomTypeFilter) return false;

    // Status
    if (statusFilter !== 'All' && b.booking_status !== statusFilter) return false;

    // Date Range
    if (startDate && b.check_in_date < startDate) return false;
    if (endDate && b.check_out_date > endDate) return false;

    return true;
  });

  // Sort Logic
  const sortedBookings = [...filteredBookings].sort((a, b) => {
    let valA = a[sortBy] || '';
    let valB = b[sortBy] || '';

    if (sortBy === 'total_amount') {
      valA = Number(valA) as any;
      valB = Number(valB) as any;
    }

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  // Pagination Logic
  const totalItems = sortedBookings.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedBookings = sortedBookings.slice(startIndex, startIndex + pageSize);

  const toggleSort = (field: 'created_at' | 'check_in_date' | 'guest_name' | 'total_amount') => {
    if (sortBy === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setRoomTypeFilter('All');
    setStatusFilter('All');
    setStartDate('');
    setEndDate('');
    setCurrentPage(1);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">Confirmed</span>;
      case 'Checked-In':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800 border border-blue-200">Checked-In</span>;
      case 'Checked-Out':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-200 text-slate-700 border border-slate-300">Checked-Out</span>;
      case 'Cancelled':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-800 border border-rose-200">Cancelled</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">{status}</span>;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden space-y-4 p-5">
      
      {/* Header bar & Exports */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 className="font-serif text-lg font-bold text-slate-900">Bookings Management</h2>
          <p className="text-xs text-slate-500">
            Showing {filteredBookings.length} of {bookings.length} total records
          </p>
        </div>

        {/* Export Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onRefresh}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            title="Refresh Data Table"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => exportToExcel(filteredBookings)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-medium text-xs transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Excel (.xlsx)</span>
          </button>

          <button
            onClick={() => exportToCSV(filteredBookings)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 font-medium text-xs transition"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>CSV</span>
          </button>

          <button
            onClick={() => exportToPDF(filteredBookings)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-medium text-xs transition"
          >
            <FileText className="w-3.5 h-3.5 text-rose-600" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
        
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search name, email, mobile..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50"
          />
        </div>

        {/* Room Type */}
        <div>
          <select
            value={roomTypeFilter}
            onChange={(e) => setRoomTypeFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50 font-medium"
          >
            <option value="All">All Room Categories</option>
            <option value="Single">Single</option>
            <option value="Double">Double</option>
            <option value="Deluxe">Deluxe</option>
            <option value="Suite">Suite</option>
          </select>
        </div>

        {/* Status */}
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50 font-medium"
          >
            <option value="All">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Checked-In">Checked-In</option>
            <option value="Checked-Out">Checked-Out</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Date From */}
        <div>
          <input
            type="date"
            placeholder="From Date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50"
          />
        </div>

        {/* Date To */}
        <div className="flex items-center gap-2">
          <input
            type="date"
            placeholder="To Date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50"
          />
          <button
            onClick={resetFilters}
            className="px-2 py-2 text-slate-500 hover:text-slate-800 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 transition shrink-0"
            title="Reset Filters"
          >
            Reset
          </button>
        </div>

      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-900 text-slate-200 uppercase tracking-wider text-[10px]">
            <tr>
              <th className="py-3 px-4 font-semibold">
                <button
                  onClick={() => toggleSort('guest_name')}
                  className="flex items-center gap-1 hover:text-amber-400 transition"
                >
                  <span>Guest Info</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-3 px-4 font-semibold">Contact</th>
              <th className="py-3 px-4 font-semibold">Room & Type</th>
              <th className="py-3 px-4 font-semibold">
                <button
                  onClick={() => toggleSort('check_in_date')}
                  className="flex items-center gap-1 hover:text-amber-400 transition"
                >
                  <span>Stay Dates</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-3 px-4 font-semibold text-center">Guests</th>
              <th className="py-3 px-4 font-semibold text-right">
                <button
                  onClick={() => toggleSort('total_amount')}
                  className="inline-flex items-center gap-1 hover:text-amber-400 transition"
                >
                  <span>Total</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold">
                <button
                  onClick={() => toggleSort('created_at')}
                  className="flex items-center gap-1 hover:text-amber-400 transition"
                >
                  <span>Booked Date</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-slate-700">
            {isLoading ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-400">
                  <div className="inline-flex items-center gap-2 font-medium">
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <span>Loading bookings from Supabase...</span>
                  </div>
                </td>
              </tr>
            ) : paginatedBookings.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-400 space-y-2">
                  <Calendar className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="font-semibold text-slate-600">No bookings match your current search criteria.</p>
                  <p className="text-xs text-slate-400">Try clearing your filters or date range.</p>
                </td>
              </tr>
            ) : (
              paginatedBookings.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-4 font-semibold text-slate-900">
                    <div>{b.guest_name}</div>
                    <span className="text-[10px] text-slate-400 font-mono font-normal">ID: {b.id.substring(0, 8)}...</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-800">{b.guest_email}</div>
                    <div className="text-slate-500 text-[11px]">{b.guest_mobile}</div>
                  </td>
                  <td className="py-3 px-4 font-medium">
                    <span className="text-slate-900 font-bold">Room {b.room_number}</span>
                    <span className="text-slate-500 block text-[11px]">{b.room_type}</span>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800">
                    <div>In: {b.check_in_date}</div>
                    <div className="text-slate-500 text-[11px]">Out: {b.check_out_date}</div>
                  </td>
                  <td className="py-3 px-4 text-center font-semibold text-slate-800">
                    {b.number_of_guests}
                  </td>
                  <td className="py-3 px-4 text-right font-serif font-bold text-slate-900">
                    ${b.total_amount}
                  </td>
                  <td className="py-3 px-4">
                    {getStatusBadge(b.booking_status)}
                  </td>
                  <td className="py-3 px-4 text-slate-500 text-[11px]">
                    {b.created_at ? new Date(b.created_at).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                    <button
                      onClick={() => onView(b)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEdit(b)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition"
                      title="Edit Booking"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {b.booking_status !== 'Cancelled' && (
                      <button
                        onClick={() => onCancel(b)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                        title="Cancel Booking"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => onDelete(b)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-700 hover:bg-rose-100 transition"
                      title="Delete Record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 pt-2">
        <div className="flex items-center gap-2">
          <span>Rows per page:</span>
          <select
            value={pageSize}
            onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
            className="px-2 py-1 rounded-lg border border-slate-300 outline-none bg-slate-50"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span>
            Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};
