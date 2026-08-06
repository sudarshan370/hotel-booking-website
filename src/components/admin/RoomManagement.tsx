import React, { useState } from 'react';
import { BedDouble, Plus, Edit2, Trash2, CheckCircle, XCircle, Search, RefreshCw } from 'lucide-react';
import { Room } from '../../types';
import { roomService } from '../../services/roomService';
import { RoomModal } from './RoomModal';

interface RoomManagementProps {
  rooms: Room[];
  isLoading: boolean;
  onRefresh: () => void;
}

export const RoomManagement: React.FC<RoomManagementProps> = ({
  rooms,
  isLoading,
  onRefresh,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleOpenAdd = () => {
    setEditingRoom(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (room: Room) => {
    setEditingRoom(room);
    setIsModalOpen(true);
  };

  const handleDelete = async (room: Room) => {
    if (window.confirm(`Are you sure you want to delete or deactivate Room ${room.room_number}?`)) {
      try {
        await roomService.deleteRoom(room.id);
        onRefresh();
      } catch (err: any) {
        alert(err.message || 'Failed to delete room');
      }
    }
  };

  const filteredRooms = rooms.filter(r =>
    r.room_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.room_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (r.amenities && r.amenities.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-5">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 className="font-serif text-lg font-bold text-slate-900">Rooms & Capacity Management</h2>
          <p className="text-xs text-slate-500">
            Configure room inventory, pricing per night, maximum occupancy, and amenities
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onRefresh}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            title="Refresh Rooms"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm transition flex items-center gap-2 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Room</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          placeholder="Filter rooms by number or type..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50"
        />
      </div>

      {/* Grid of rooms */}
      {isLoading ? (
        <div className="py-12 text-center text-slate-400">
          <div className="inline-flex items-center gap-2 font-medium text-xs">
            <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span>Loading room inventory...</span>
          </div>
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="py-12 text-center text-slate-400 space-y-2 border border-dashed border-slate-200 rounded-2xl">
          <BedDouble className="w-8 h-8 mx-auto text-slate-300" />
          <p className="font-semibold text-slate-600 text-xs">No rooms found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRooms.map((room) => (
            <div
              key={room.id}
              className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300 hover:shadow-md transition space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-slate-900 text-amber-400 rounded-xl font-bold text-xs">
                    #{room.room_number}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{room.room_type} Room</h3>
                    <span className="text-[11px] text-slate-500">Max {room.max_occupancy} guests</span>
                  </div>
                </div>

                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  room.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}>
                  {room.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Rate / Night:</span>
                <span className="font-serif font-extrabold text-slate-900 text-sm">${room.price_per_night}</span>
              </div>

              {room.amenities && (
                <p className="text-[11px] text-slate-500 line-clamp-2">
                  <strong className="text-slate-700">Amenities:</strong> {room.amenities}
                </p>
              )}

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200/60">
                <button
                  onClick={() => handleOpenEdit(room)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition flex items-center gap-1"
                >
                  <Edit2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(room)}
                  className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>Delete</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Room Modal */}
      <RoomModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        room={editingRoom}
        onSaveSuccess={onRefresh}
      />

    </div>
  );
};
