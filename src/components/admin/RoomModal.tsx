import React, { useState, useEffect } from 'react';
import { X, Save, BedDouble, DollarSign, Users, CheckCircle, AlertTriangle } from 'lucide-react';
import { Room } from '../../types';
import { roomService } from '../../services/roomService';

interface RoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room | null; // null for add, object for edit
  onSaveSuccess: () => void;
}

export const RoomModal: React.FC<RoomModalProps> = ({
  isOpen,
  onClose,
  room,
  onSaveSuccess,
}) => {
  const [roomNumber, setRoomNumber] = useState('');
  const [roomType, setRoomType] = useState('Double');
  const [pricePerNight, setPricePerNight] = useState<number>(120);
  const [maxOccupancy, setMaxOccupancy] = useState<number>(2);
  const [amenities, setAmenities] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      if (room) {
        setRoomNumber(room.room_number);
        setRoomType(room.room_type);
        setPricePerNight(room.price_per_night);
        setMaxOccupancy(room.max_occupancy);
        setAmenities(room.amenities || '');
        setIsActive(room.is_active);
      } else {
        setRoomNumber('');
        setRoomType('Double');
        setPricePerNight(150);
        setMaxOccupancy(2);
        setAmenities('Free Wi-Fi, Air Conditioning, Smart TV, Coffee Maker');
        setIsActive(true);
      }
    }
  }, [isOpen, room]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!roomNumber.trim()) {
      setErrorMsg('Room number is required.');
      return;
    }

    if (pricePerNight <= 0) {
      setErrorMsg('Price per night must be greater than 0.');
      return;
    }

    if (maxOccupancy <= 0) {
      setErrorMsg('Max occupancy must be at least 1.');
      return;
    }

    setIsSaving(true);

    try {
      if (room) {
        // Edit
        await roomService.updateRoom(room.id, {
          room_number: roomNumber.trim(),
          room_type: roomType,
          price_per_night: Number(pricePerNight),
          max_occupancy: Number(maxOccupancy),
          amenities: amenities.trim(),
          is_active: isActive,
        });
      } else {
        // Add
        await roomService.addRoom({
          room_number: roomNumber.trim(),
          room_type: roomType,
          price_per_night: Number(pricePerNight),
          max_occupancy: Number(maxOccupancy),
          amenities: amenities.trim(),
          is_active: isActive,
        });
      }

      onSaveSuccess();
      onClose();
    } catch (err: any) {
      console.error('Save room error:', err);
      setErrorMsg(err.message || 'Failed to save room details.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 text-slate-800">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500 text-slate-950 rounded-xl font-bold">
              <BedDouble className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-xl font-bold">
              {room ? `Edit Room ${room.room_number}` : 'Add New Room'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-4 bg-rose-50 border-b border-rose-200 text-rose-800 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs sm:text-sm">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Room Number */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Room Number *</label>
              <input
                type="text"
                placeholder="e.g. 101"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Room Type */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Category *</label>
              <select
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500 font-medium bg-white"
              >
                <option value="Single">Single</option>
                <option value="Double">Double</option>
                <option value="Deluxe">Deluxe</option>
                <option value="Suite">Suite</option>
              </select>
            </div>

            {/* Price Per Night */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Price / Night ($) *</label>
              <input
                type="number"
                min={1}
                value={pricePerNight}
                onChange={(e) => setPricePerNight(Number(e.target.value))}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Max Occupancy */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Max Capacity (Guests) *</label>
              <input
                type="number"
                min={1}
                max={10}
                value={maxOccupancy}
                onChange={(e) => setMaxOccupancy(Number(e.target.value))}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

          </div>

          {/* Amenities */}
          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Amenities (comma-separated)</label>
            <input
              type="text"
              placeholder="e.g. Free Wi-Fi, King Bed, Mini Bar, Ocean View"
              value={amenities}
              onChange={(e) => setAmenities(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Active status toggle */}
          <div className="pt-2 flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
              />
              <span>Room is Active & Available for Booking</span>
            </label>
          </div>

          {/* Buttons */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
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
              className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-blue-600 text-white font-semibold transition flex items-center gap-2 shadow-xs"
            >
              {isSaving ? (
                <span>Saving Room...</span>
              ) : (
                <>
                  <Save className="w-4 h-4 text-amber-400" />
                  <span>{room ? 'Update Room' : 'Add Room'}</span>
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
