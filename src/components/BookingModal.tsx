import React, { useState, useEffect } from 'react';
import { X, Calendar, User, Mail, Phone, Users, FileText, CheckCircle, AlertTriangle, CreditCard, BedDouble } from 'lucide-react';
import { Room, Booking } from '../types';
import { bookingService } from '../services/bookingService';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room | null;
  allRooms: Room[];
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
  onBookingSuccess: (booking: Booking) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  room,
  allRooms,
  initialCheckIn = '',
  initialCheckOut = '',
  initialGuests = 1,
  onBookingSuccess,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [guestName, setGuestName] = useState<string>('');
  const [guestEmail, setGuestEmail] = useState<string>('');
  const [guestMobile, setGuestMobile] = useState<string>('');
  const [checkInDate, setCheckInDate] = useState<string>('');
  const [checkOutDate, setCheckOutDate] = useState<string>('');
  const [numberOfGuests, setNumberOfGuests] = useState<number>(1);
  const [specialRequests, setSpecialRequests] = useState<string>('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Sync state when modal opens or room changes
  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      if (room) {
        setSelectedRoomId(room.id);
      } else if (allRooms.length > 0) {
        setSelectedRoomId(allRooms[0].id);
      }

      // Default check-in date (today or initial)
      const defaultCheckIn = initialCheckIn || todayStr;
      setCheckInDate(defaultCheckIn);

      // Default check-out date (tomorrow or initial)
      if (initialCheckOut && initialCheckOut > defaultCheckIn) {
        setCheckOutDate(initialCheckOut);
      } else {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setCheckOutDate(tomorrow.toISOString().split('T')[0]);
      }

      setNumberOfGuests(initialGuests || 1);
      setGuestName('');
      setGuestEmail('');
      setGuestMobile('');
      setSpecialRequests('');
    }
  }, [isOpen, room, allRooms, initialCheckIn, initialCheckOut, initialGuests]);

  if (!isOpen) return null;

  const currentRoom = allRooms.find(r => r.id === selectedRoomId) || room;

  // Calculate nights and total price
  let nights = 0;
  if (checkInDate && checkOutDate) {
    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    if (end > start) {
      const diff = Math.abs(end.getTime() - start.getTime());
      nights = Math.ceil(diff / (1000 * 60 * 60 * 24));
    }
  }

  const pricePerNight = currentRoom?.price_per_night || 0;
  const totalAmount = nights * pricePerNight;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!currentRoom) {
      setErrorMsg('Please select a room.');
      return;
    }

    // Client side pre-validations
    if (!guestName.trim()) {
      setErrorMsg('Guest Full Name is required.');
      return;
    }

    if (!guestEmail.trim() || !bookingService.isValidEmail(guestEmail)) {
      setErrorMsg('Please enter a valid guest email address.');
      return;
    }

    if (!guestMobile.trim() || !bookingService.isValidMobile(guestMobile)) {
      setErrorMsg('Please enter a valid mobile number (at least 10 digits).');
      return;
    }

    if (!checkInDate || !checkOutDate) {
      setErrorMsg('Check-in and Check-out dates are required.');
      return;
    }

    if (new Date(checkOutDate) <= new Date(checkInDate)) {
      setErrorMsg('Check-out date must be strictly after check-in date.');
      return;
    }

    if (numberOfGuests > currentRoom.max_occupancy) {
      setErrorMsg(`Number of guests (${numberOfGuests}) exceeds room max occupancy (${currentRoom.max_occupancy}).`);
      return;
    }

    setIsSubmitting(true);

    try {
      const newBooking = await bookingService.createBooking({
        guest_name: guestName,
        guest_email: guestEmail,
        guest_mobile: guestMobile,
        room_id: currentRoom.id,
        check_in_date: checkInDate,
        check_out_date: checkOutDate,
        number_of_guests: numberOfGuests,
        special_requests: specialRequests,
      });

      onBookingSuccess(newBooking);
      onClose();
    } catch (err: any) {
      console.error('Booking Error:', err);
      setErrorMsg(err.message || 'An error occurred while confirming your booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full my-8 overflow-hidden border border-slate-200 text-slate-800">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500 text-slate-950 rounded-xl font-bold">
              <BedDouble className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold">Reserve Room {currentRoom?.room_number}</h2>
              <p className="text-xs text-amber-400 font-medium">
                {currentRoom?.room_type} Room • ${currentRoom?.price_per_night} / night
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-4 bg-rose-50 border-b border-rose-200 text-rose-800 text-xs sm:text-sm font-medium flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <strong className="block font-semibold">Booking Request Error</strong>
              <span>{errorMsg}</span>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {/* Room Selector if multiple active rooms exist */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <BedDouble className="w-3.5 h-3.5 text-blue-600" />
              <span>Select Room</span>
            </label>
            <select
              value={selectedRoomId}
              onChange={(e) => setSelectedRoomId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50"
            >
              {allRooms.filter(r => r.is_active).map(r => (
                <option key={r.id} value={r.id}>
                  Room {r.room_number} ({r.room_type}) — ${r.price_per_night}/night (Max {r.max_occupancy} guests)
                </option>
              ))}
            </select>
          </div>

          {/* Guest Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Full Name */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-blue-600" />
                <span>Guest Full Name *</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Johnathan Doe"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-blue-600" />
                <span>Email Address *</span>
              </label>
              <input
                type="email"
                placeholder="john.doe@example.com"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {/* Mobile */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-blue-600" />
                <span>Mobile Number *</span>
              </label>
              <input
                type="tel"
                placeholder="+1 555-019-2834"
                value={guestMobile}
                onChange={(e) => setGuestMobile(e.target.value)}
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

          </div>

          {/* Dates & Guest Count */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                <span>Check-In *</span>
              </label>
              <input
                type="date"
                min={todayStr}
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                <span>Check-Out *</span>
              </label>
              <input
                type="date"
                min={checkInDate || todayStr}
                value={checkOutDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-blue-600" />
                <span>Number of Guests *</span>
              </label>
              <select
                value={numberOfGuests}
                onChange={(e) => setNumberOfGuests(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {Array.from({ length: currentRoom?.max_occupancy || 4 }, (_, i) => i + 1).map(num => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'Guest' : 'Guests'}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* Special Requests */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              <span>Special Requests (Optional)</span>
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Early check-in, quiet room away from elevator, extra bed..."
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
            />
          </div>

          {/* Pricing Summary Card */}
          <div className="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between shadow-inner">
            <div>
              <span className="text-xs text-slate-300 block">Total Booking Amount ({nights} {nights === 1 ? 'night' : 'nights'})</span>
              <span className="text-2xl font-serif font-extrabold text-amber-400">${totalAmount}</span>
              <span className="text-[11px] text-slate-400 block">Includes all taxes & resort fees</span>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 bg-emerald-950/80 border border-emerald-800 px-2.5 py-1 rounded-full">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Overlap Checked</span>
              </span>
            </div>
          </div>

          {/* Form Controls */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || nights <= 0}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition flex items-center gap-2 shadow-md disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Checking Availability...</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 text-amber-400" />
                  <span>Confirm Booking</span>
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
