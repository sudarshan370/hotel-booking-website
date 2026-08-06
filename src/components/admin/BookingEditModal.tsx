import React, { useState, useEffect } from 'react';
import { X, Calendar, User, Mail, Phone, Users, FileText, AlertTriangle, Save, BedDouble } from 'lucide-react';
import { Booking, Room, BookingStatus } from '../../types';
import { bookingService } from '../../services/bookingService';

interface BookingEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
  rooms: Room[];
  onSaveSuccess: () => void;
}

export const BookingEditModal: React.FC<BookingEditModalProps> = ({
  isOpen,
  onClose,
  booking,
  rooms,
  onSaveSuccess,
}) => {
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [guestName, setGuestName] = useState<string>('');
  const [guestEmail, setGuestEmail] = useState<string>('');
  const [guestMobile, setGuestMobile] = useState<string>('');
  const [checkInDate, setCheckInDate] = useState<string>('');
  const [checkOutDate, setCheckOutDate] = useState<string>('');
  const [numberOfGuests, setNumberOfGuests] = useState<number>(1);
  const [specialRequests, setSpecialRequests] = useState<string>('');
  const [bookingStatus, setBookingStatus] = useState<BookingStatus>('Confirmed');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    if (booking && isOpen) {
      setErrorMsg(null);
      setSelectedRoomId(booking.room_id);
      setGuestName(booking.guest_name);
      setGuestEmail(booking.guest_email);
      setGuestMobile(booking.guest_mobile);
      setCheckInDate(booking.check_in_date);
      setCheckOutDate(booking.check_out_date);
      setNumberOfGuests(booking.number_of_guests);
      setSpecialRequests(booking.special_requests || '');
      setBookingStatus(booking.booking_status);
    }
  }, [booking, isOpen]);

  if (!isOpen || !booking) return null;

  const currentRoom = rooms.find(r => r.id === selectedRoomId) || {
    id: booking.room_id,
    room_number: booking.room_number,
    room_type: booking.room_type,
    price_per_night: 100,
    max_occupancy: 4,
    amenities: '',
    is_active: true,
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!guestName.trim()) {
      setErrorMsg('Guest name is required.');
      return;
    }
    if (!guestEmail.trim() || !bookingService.isValidEmail(guestEmail)) {
      setErrorMsg('Valid guest email is required.');
      return;
    }
    if (!guestMobile.trim() || !bookingService.isValidMobile(guestMobile)) {
      setErrorMsg('Valid mobile number is required.');
      return;
    }
    if (new Date(checkOutDate) <= new Date(checkInDate)) {
      setErrorMsg('Check-out date must be strictly after check-in date.');
      return;
    }

    setIsSaving(true);

    try {
      await bookingService.updateBooking(booking.id, {
        guest_name: guestName.trim(),
        guest_email: guestEmail.trim().toLowerCase(),
        guest_mobile: guestMobile.trim(),
        room_id: currentRoom.id,
        room_number: currentRoom.room_number,
        room_type: currentRoom.room_type,
        check_in_date: checkInDate,
        check_out_date: checkOutDate,
        number_of_guests: numberOfGuests,
        special_requests: specialRequests.trim(),
        booking_status: bookingStatus,
      });

      onSaveSuccess();
      onClose();
    } catch (err: any) {
      console.error('Save booking error:', err);
      setErrorMsg(err.message || 'Failed to update booking.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 text-slate-800">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex items-center justify-between border-b border-slate-800">
          <div>
            <h2 className="font-serif text-xl font-bold">Edit Booking Record</h2>
            <p className="text-xs text-slate-300">ID: {booking.id.substring(0, 18)}...</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-4 bg-rose-50 border-b border-rose-200 text-rose-800 text-xs sm:text-sm flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSave} className="p-6 space-y-4 text-xs sm:text-sm">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Room */}
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-slate-700">Room Selection</label>
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 outline-none"
              >
                {rooms.map(r => (
                  <option key={r.id} value={r.id}>
                    Room {r.room_number} ({r.room_type}) — ${r.price_per_night}/night
                  </option>
                ))}
              </select>
            </div>

            {/* Guest Name */}
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-slate-700">Guest Name *</label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none"
              />
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Email *</label>
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none"
              />
            </div>

            {/* Mobile */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Mobile *</label>
              <input
                type="tel"
                value={guestMobile}
                onChange={(e) => setGuestMobile(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none"
              />
            </div>

            {/* Check-In */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Check-In *</label>
              <input
                type="date"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none"
              />
            </div>

            {/* Check-Out */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Check-Out *</label>
              <input
                type="date"
                value={checkOutDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none"
              />
            </div>

            {/* Guests */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Guests</label>
              <input
                type="number"
                min={1}
                max={10}
                value={numberOfGuests}
                onChange={(e) => setNumberOfGuests(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none"
              />
            </div>

            {/* Status */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Booking Status</label>
              <select
                value={bookingStatus}
                onChange={(e) => setBookingStatus(e.target.value as BookingStatus)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none bg-white font-medium"
              >
                <option value="Confirmed">Confirmed</option>
                <option value="Checked-In">Checked-In</option>
                <option value="Checked-Out">Checked-Out</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

          </div>

          {/* Special requests */}
          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Special Requests</label>
            <textarea
              rows={2}
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none resize-none"
            />
          </div>

          {/* Actions */}
          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition flex items-center gap-2 shadow-xs"
            >
              {isSaving ? (
                <span>Saving...</span>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
