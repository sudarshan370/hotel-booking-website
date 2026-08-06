import React from 'react';
import { X, Calendar, User, Mail, Phone, BedDouble, DollarSign, Tag, Clock, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { Booking } from '../../types';

interface BookingDetailsModalProps {
  booking: Booking | null;
  onClose: () => void;
  onEdit: (booking: Booking) => void;
  onCancel: (booking: Booking) => void;
  onDelete: (booking: Booking) => void;
}

export const BookingDetailsModal: React.FC<BookingDetailsModalProps> = ({
  booking,
  onClose,
  onEdit,
  onCancel,
  onDelete,
}) => {
  if (!booking) return null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">Confirmed</span>;
      case 'Checked-In':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">Checked-In</span>;
      case 'Checked-Out':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-200 text-slate-800">Checked-Out</span>;
      case 'Cancelled':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">Cancelled</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">{status}</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 text-slate-800">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex items-center justify-between border-b border-slate-800">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-amber-400 font-semibold block">
              Booking Detail View
            </span>
            <h2 className="font-serif text-xl font-bold">Room {booking.room_number} ({booking.room_type})</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div>
              <span className="text-[11px] text-slate-500 font-medium block">Status</span>
              <div className="mt-1">{getStatusBadge(booking.booking_status)}</div>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-slate-500 font-medium block">Total Amount</span>
              <span className="text-2xl font-serif font-extrabold text-slate-900">${booking.total_amount}</span>
            </div>
          </div>

          {/* Grid info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            
            <div className="space-y-1">
              <span className="text-slate-500 flex items-center gap-1.5 font-medium">
                <User className="w-4 h-4 text-blue-600" /> Guest Name:
              </span>
              <p className="font-semibold text-slate-900">{booking.guest_name}</p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 flex items-center gap-1.5 font-medium">
                <Mail className="w-4 h-4 text-blue-600" /> Email Address:
              </span>
              <p className="font-medium text-slate-800 truncate">{booking.guest_email}</p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 flex items-center gap-1.5 font-medium">
                <Phone className="w-4 h-4 text-blue-600" /> Mobile Number:
              </span>
              <p className="font-medium text-slate-800">{booking.guest_mobile}</p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 flex items-center gap-1.5 font-medium">
                <Tag className="w-4 h-4 text-blue-600" /> Number of Guests:
              </span>
              <p className="font-medium text-slate-800">{booking.number_of_guests} {booking.number_of_guests === 1 ? 'Guest' : 'Guests'}</p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 flex items-center gap-1.5 font-medium">
                <Calendar className="w-4 h-4 text-blue-600" /> Check-In Date:
              </span>
              <p className="font-semibold text-slate-900">{booking.check_in_date}</p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 flex items-center gap-1.5 font-medium">
                <Calendar className="w-4 h-4 text-blue-600" /> Check-Out Date:
              </span>
              <p className="font-semibold text-slate-900">{booking.check_out_date}</p>
            </div>

          </div>

          {/* Booking UUID & Timestamp */}
          <div className="p-3 bg-slate-100 rounded-xl text-xs space-y-1 text-slate-600 font-mono">
            <div><strong className="font-sans text-slate-700">Booking ID:</strong> {booking.id}</div>
            {booking.created_at && (
              <div><strong className="font-sans text-slate-700">Created At:</strong> {new Date(booking.created_at).toLocaleString()}</div>
            )}
          </div>

          {/* Special Requests */}
          {booking.special_requests && (
            <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 space-y-1">
              <span className="font-semibold flex items-center gap-1 text-amber-800">
                <FileText className="w-3.5 h-3.5" /> Special Requests:
              </span>
              <p className="leading-relaxed">{booking.special_requests}</p>
            </div>
          )}

          {/* Actions */}
          <div className="pt-2 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100">
            <button
              onClick={() => { onClose(); onEdit(booking); }}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition"
            >
              Edit Booking
            </button>
            {booking.booking_status !== 'Cancelled' && (
              <button
                onClick={() => { onClose(); onCancel(booking); }}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs transition"
              >
                Cancel Booking
              </button>
            )}
            <button
              onClick={() => { onClose(); onDelete(booking); }}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition"
            >
              Delete Record
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
