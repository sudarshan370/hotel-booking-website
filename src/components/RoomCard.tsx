import React from 'react';
import { Users, DollarSign, CheckCircle, BedDouble, CalendarPlus, ShieldAlert } from 'lucide-react';
import { Room } from '../types';

interface RoomCardProps {
  room: Room;
  onBookNow: (room: Room) => void;
}

export const RoomCard: React.FC<RoomCardProps> = ({ room, onBookNow }) => {
  const amenitiesList = typeof room.amenities === 'string'
    ? room.amenities.split(',').map(a => a.trim()).filter(Boolean)
    : [];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
      
      {/* Image header */}
      <div className="relative h-52 bg-slate-100 overflow-hidden">
        {room.image_url ? (
          <img
            src={room.image_url}
            alt={`Room ${room.room_number}`}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-800 text-slate-400">
            <BedDouble className="w-12 h-12 text-slate-500" />
          </div>
        )}

        <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white font-semibold text-xs px-3 py-1 rounded-full border border-slate-700/50 flex items-center gap-1.5">
          <BedDouble className="w-3.5 h-3.5 text-amber-400" />
          <span>Room {room.room_number}</span>
        </div>

        <div className="absolute top-3 right-3">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shadow-xs ${
            room.is_active
              ? 'bg-emerald-500 text-white'
              : 'bg-rose-500 text-white'
          }`}>
            {room.is_active ? 'Available' : 'Inactive'}
          </span>
        </div>

        <div className="absolute bottom-3 right-3 bg-slate-950/90 text-white px-3 py-1.5 rounded-xl font-bold text-sm shadow-md flex items-center gap-1 border border-slate-700/80">
          <span className="text-amber-400 font-extrabold text-base">${room.price_per_night}</span>
          <span className="text-[11px] text-slate-300 font-normal">/ night</span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-bold text-slate-900 group-hover:text-blue-600 transition">
              {room.room_type} Room
            </h3>
            <div className="flex items-center gap-1 text-slate-600 text-xs font-medium bg-slate-100 px-2.5 py-1 rounded-md">
              <Users className="w-3.5 h-3.5 text-slate-500" />
              <span>Max {room.max_occupancy} {room.max_occupancy === 1 ? 'Guest' : 'Guests'}</span>
            </div>
          </div>

          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {room.description || `Luxurious ${room.room_type.toLowerCase()} room designed for maximum comfort and relaxation.`}
          </p>

          {/* Amenities tags */}
          <div className="pt-2 flex flex-wrap gap-1.5">
            {amenitiesList.slice(0, 4).map((amenity, idx) => (
              <span
                key={idx}
                className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md flex items-center gap-1"
              >
                <CheckCircle className="w-3 h-3 text-emerald-500" />
                {amenity}
              </span>
            ))}
            {amenitiesList.length > 4 && (
              <span className="text-[11px] font-medium bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md">
                +{amenitiesList.length - 4} more
              </span>
            )}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2 border-t border-slate-100">
          {room.is_active ? (
            <button
              onClick={() => onBookNow(room)}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-blue-600 text-white font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-xs group-hover:bg-blue-600"
            >
              <CalendarPlus className="w-4 h-4 text-amber-400 group-hover:text-white" />
              <span>Book Now</span>
            </button>
          ) : (
            <button
              disabled
              className="w-full py-2.5 px-4 rounded-xl bg-slate-100 text-slate-400 font-medium text-xs sm:text-sm cursor-not-allowed flex items-center justify-center gap-2"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Currently Unavailable</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
