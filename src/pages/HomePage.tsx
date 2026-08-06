import React, { useState, useEffect } from 'react';
import { ShieldCheck, Sparkles, Award, MapPin, Star, BedDouble, Calendar, ArrowRight } from 'lucide-react';
import { RoomSearchFilter } from '../components/RoomSearchFilter';
import { RoomCard } from '../components/RoomCard';
import { BookingModal } from '../components/BookingModal';
import { BookingSuccessModal } from '../components/BookingSuccessModal';
import { roomService } from '../services/roomService';
import { Room, Booking } from '../types';

export const HomePage: React.FC<{ onNavigateToRooms: () => void }> = ({ onNavigateToRooms }) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [filteredRooms, setFilteredRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Search Filter State
  const [checkInDate, setCheckInDate] = useState<string>('');
  const [checkOutDate, setCheckOutDate] = useState<string>('');
  const [roomType, setRoomType] = useState<string>('All');
  const [numberOfGuests, setNumberOfGuests] = useState<number>(1);

  // Booking Modals
  const [selectedRoomForBooking, setSelectedRoomForBooking] = useState<Room | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState<boolean>(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const fetchRooms = async () => {
    setIsLoading(true);
    try {
      if (checkInDate && checkOutDate) {
        const available = await roomService.getAvailableRooms(
          checkInDate,
          checkOutDate,
          roomType,
          numberOfGuests
        );
        setFilteredRooms(available);
      } else {
        const allActive = await roomService.getActiveRooms();
        setRooms(allActive);
        setFilteredRooms(
          allActive.filter(r => {
            if (roomType !== 'All' && r.room_type !== roomType) return false;
            if (numberOfGuests > 0 && r.max_occupancy < numberOfGuests) return false;
            return true;
          })
        );
      }
    } catch (err) {
      console.error('Error fetching rooms:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [checkInDate, checkOutDate, roomType, numberOfGuests]);

  const handleBookNow = (room: Room) => {
    setSelectedRoomForBooking(room);
    setIsBookingModalOpen(true);
  };

  const handleBookingSuccess = (booking: Booking) => {
    setConfirmedBooking(booking);
    fetchRooms();
  };

  const handleResetFilters = () => {
    setCheckInDate('');
    setCheckOutDate('');
    setRoomType('All');
    setNumberOfGuests(1);
  };

  return (
    <div className="space-y-12 pb-16 bg-slate-50">
      
      {/* Hero Banner */}
      <section className="relative min-h-[520px] bg-slate-950 text-white overflow-hidden flex items-center justify-center py-16 px-4">
        
        {/* Background Image overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1920&q=80"
            alt="Grand Horizon Resort"
            className="w-full h-full object-cover opacity-25 scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/30" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-semibold uppercase tracking-widest backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Luxury Oceanfront Sanctuary • Supabase Powered</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-tight">
            An Unrivaled Escape to <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200">
              Coastal Elegance & Comfort
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-slate-300 text-sm sm:text-base leading-relaxed">
            Discover exquisite ocean suites, private terraces, and flawless personalized service. Book with instant date-overlap protection backed by Supabase PostgreSQL.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm font-semibold">
            <button
              onClick={onNavigateToRooms}
              className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition shadow-lg flex items-center gap-2"
            >
              <span>Explore All Suites</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </section>

      {/* Availability Search Bar Widget */}
      <div className="max-w-6xl mx-auto px-4 -mt-16 relative z-20">
        <RoomSearchFilter
          checkInDate={checkInDate}
          setCheckInDate={setCheckInDate}
          checkOutDate={checkOutDate}
          setCheckOutDate={setCheckOutDate}
          roomType={roomType}
          setRoomType={setRoomType}
          numberOfGuests={numberOfGuests}
          setNumberOfGuests={setNumberOfGuests}
          onSearch={fetchRooms}
          onReset={handleResetFilters}
          isLoading={isLoading}
        />
      </div>

      {/* Value Proposition Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-start gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-slate-900 text-base">Zero Double-Booking Guarantee</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Smart date-range validation prevents overlapping bookings for the same room.
              </p>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-start gap-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl shrink-0">
              <Star className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-slate-900 text-base">5-Star Luxury Amenities</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Enjoy high-speed Wi-Fi, ocean views, rainfall showers, and gourmet dining room service.
              </p>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-start gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-slate-900 text-base">Supabase Real-Time Backend</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                All room rates, guest reservations, and status records sync directly to PostgreSQL.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* Featured Rooms Display */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600 block mb-1">
              Select Your Accommodation
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
              {checkInDate && checkOutDate ? 'Available Rooms for Selected Dates' : 'Featured Luxury Rooms & Suites'}
            </h2>
          </div>

          <button
            onClick={onNavigateToRooms}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-slate-400">
            <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-medium">Checking room availability in database...</p>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-300 space-y-3">
            <BedDouble className="w-10 h-10 mx-auto text-amber-500" />
            <h3 className="font-serif text-lg font-bold text-slate-900">No Available Rooms Found</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              All rooms in this category are booked for the selected dates. Please try selecting different stay dates or another room category.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 bg-slate-900 text-white font-semibold text-xs rounded-xl hover:bg-slate-800 transition"
            >
              Reset Search Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                onBookNow={handleBookNow}
              />
            ))}
          </div>
        )}
      </section>

      {/* Booking Modal */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        room={selectedRoomForBooking}
        allRooms={rooms.length > 0 ? rooms : filteredRooms}
        initialCheckIn={checkInDate}
        initialCheckOut={checkOutDate}
        initialGuests={numberOfGuests}
        onBookingSuccess={handleBookingSuccess}
      />

      {/* Booking Success Summary Modal */}
      <BookingSuccessModal
        booking={confirmedBooking}
        onClose={() => setConfirmedBooking(null)}
      />

    </div>
  );
};
