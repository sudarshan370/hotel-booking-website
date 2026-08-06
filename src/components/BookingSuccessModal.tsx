import React, { useState } from 'react';
import { CheckCircle2, Copy, Check, Printer, Calendar, User, Phone, Mail, BedDouble, FileText } from 'lucide-react';
import { Booking } from '../types';

interface BookingSuccessModalProps {
  booking: Booking | null;
  onClose: () => void;
}

export const BookingSuccessModal: React.FC<BookingSuccessModalProps> = ({ booking, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!booking) return null;

  const handleCopyId = () => {
    navigator.clipboard.writeText(booking.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 text-slate-800 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Banner */}
        <div className="bg-emerald-600 text-white p-6 text-center space-y-2">
          <div className="inline-flex p-3 bg-white/20 rounded-full mb-1">
            <CheckCircle2 className="w-10 h-10 text-white" />
          </div>
          <h2 className="font-serif text-2xl font-bold">Booking Confirmed!</h2>
          <p className="text-emerald-100 text-xs sm:text-sm font-medium">
            Your reservation has been recorded in Supabase.
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          
          {/* UUID card */}
          <div className="p-3.5 bg-slate-100 rounded-2xl border border-slate-200 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Generated Booking ID (UUID)
            </span>
            <div className="flex items-center justify-between gap-2">
              <code className="text-xs sm:text-sm font-mono font-bold text-slate-900 truncate">
                {booking.id}
              </code>
              <button
                onClick={handleCopyId}
                className="p-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition shrink-0"
                title="Copy Booking ID"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Details list */}
          <div className="space-y-3 text-xs sm:text-sm divide-y divide-slate-100">
            
            <div className="pt-2 flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1.5">
                <BedDouble className="w-4 h-4 text-amber-500" /> Room Selected:
              </span>
              <span className="font-bold text-slate-900">
                Room {booking.room_number} ({booking.room_type})
              </span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1.5">
                <User className="w-4 h-4 text-blue-500" /> Guest Name:
              </span>
              <span className="font-semibold text-slate-800">{booking.guest_name}</span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-blue-500" /> Guest Email:
              </span>
              <span className="font-medium text-slate-700">{booking.guest_email}</span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-blue-500" /> Stay Dates:
              </span>
              <span className="font-semibold text-slate-800">
                {booking.check_in_date} to {booking.check_out_date}
              </span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-emerald-600" /> Total Paid / Due:
              </span>
              <span className="font-serif text-lg font-bold text-emerald-600">
                ${booking.total_amount}
              </span>
            </div>

          </div>

          {/* Actions */}
          <div className="pt-3 flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs sm:text-sm hover:bg-slate-50 transition flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>Print Confirmation</span>
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl bg-slate-900 text-white font-semibold text-xs sm:text-sm hover:bg-slate-800 transition shadow-md"
            >
              Done
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
