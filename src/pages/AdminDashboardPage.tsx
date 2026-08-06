import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, Table, BedDouble, Database, LogOut, RefreshCw, Plus, CheckCircle, AlertCircle
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { bookingService } from '../services/bookingService';
import { roomService } from '../services/roomService';
import { Booking, Room, DashboardStats } from '../types';
import { AdminStats } from '../components/admin/AdminStats';
import { AdminCharts } from '../components/admin/AdminCharts';
import { BookingsTable } from '../components/admin/BookingsTable';
import { BookingDetailsModal } from '../components/admin/BookingDetailsModal';
import { BookingEditModal } from '../components/admin/BookingEditModal';
import { RoomManagement } from '../components/admin/RoomManagement';
import { SQL_SCHEMA_SCRIPT } from '../components/SqlSetupModal';
import { isSupabaseConfigured } from '../lib/supabase';

export const AdminDashboardPage: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const { logout } = useAdminAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'rooms' | 'sql'>('overview');

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modals
  const [selectedBookingDetails, setSelectedBookingDetails] = useState<Booking | null>(null);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [fetchedBookings, fetchedRooms, fetchedStats] = await Promise.all([
        bookingService.getBookings(),
        roomService.getRooms(),
        bookingService.getDashboardStats(),
      ]);

      setBookings(fetchedBookings);
      setRooms(fetchedRooms);
      setStats(fetchedStats);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handlers for Booking Actions
  const handleViewBooking = (booking: Booking) => {
    setSelectedBookingDetails(booking);
  };

  const handleEditBooking = (booking: Booking) => {
    setEditingBooking(booking);
    setIsEditModalOpen(true);
  };

  const handleCancelBooking = async (booking: Booking) => {
    if (window.confirm(`Are you sure you want to cancel the booking for ${booking.guest_name}?`)) {
      try {
        await bookingService.cancelBooking(booking.id);
        await loadData();
      } catch (err: any) {
        alert(err.message || 'Failed to cancel booking');
      }
    }
  };

  const handleDeleteBooking = async (booking: Booking) => {
    if (window.confirm(`Are you sure you want to permanently delete the booking record for ${booking.guest_name}? This action cannot be undone.`)) {
      try {
        await bookingService.deleteBooking(booking.id);
        await loadData();
      } catch (err: any) {
        alert(err.message || 'Failed to delete booking');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* Top Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-slate-900 rounded-3xl border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-slate-950">
              Admin Console
            </span>
            {isSupabaseConfigured ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-800">
                <CheckCircle className="w-3 h-3" /> Supabase Active
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-800">
                <AlertCircle className="w-3 h-3" /> Local Mode
              </span>
            )}
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">
            Grand Horizon Operations Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition border border-slate-700"
            title="Refresh All Data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => { logout(); onLogout(); }}
            className="px-4 py-2.5 rounded-xl bg-rose-600/20 border border-rose-800/80 hover:bg-rose-600 text-rose-200 hover:text-white text-xs font-semibold transition flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Admin Nav Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-2">
        
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
            activeTab === 'overview'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Analytics & Statistics</span>
        </button>

        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
            activeTab === 'bookings'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Table className="w-4 h-4" />
          <span>Bookings Table ({bookings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('rooms')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
            activeTab === 'rooms'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <BedDouble className="w-4 h-4" />
          <span>Room Inventory ({rooms.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('sql')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
            activeTab === 'sql'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Supabase SQL DDL</span>
        </button>

      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {stats ? (
            <>
              <AdminStats stats={stats} />
              <AdminCharts stats={stats} />
            </>
          ) : (
            <div className="py-12 text-center text-slate-500">
              <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              Loading analytics dashboard...
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Bookings Table */}
      {activeTab === 'bookings' && (
        <BookingsTable
          bookings={bookings}
          isLoading={isLoading}
          onRefresh={loadData}
          onView={handleViewBooking}
          onEdit={handleEditBooking}
          onCancel={handleCancelBooking}
          onDelete={handleDeleteBooking}
        />
      )}

      {/* Tab 3: Rooms */}
      {activeTab === 'rooms' && (
        <RoomManagement
          rooms={rooms}
          isLoading={isLoading}
          onRefresh={loadData}
        />
      )}

      {/* Tab 4: SQL DDL */}
      {activeTab === 'sql' && (
        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="font-serif text-lg font-bold text-white">Supabase SQL Table Initialization Script</h3>
              <p className="text-xs text-slate-400">Copy and execute this script directly in the Supabase SQL Editor.</p>
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(SQL_SCHEMA_SCRIPT);
                alert('Copied Supabase SQL Script to clipboard!');
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition"
            >
              Copy Script
            </button>
          </div>
          <pre className="p-4 bg-slate-950 rounded-2xl text-emerald-400 text-xs overflow-x-auto font-mono leading-relaxed">
            {SQL_SCHEMA_SCRIPT}
          </pre>
        </div>
      )}

      {/* Booking Details Modal */}
      <BookingDetailsModal
        booking={selectedBookingDetails}
        onClose={() => setSelectedBookingDetails(null)}
        onEdit={handleEditBooking}
        onCancel={handleCancelBooking}
        onDelete={handleDeleteBooking}
      />

      {/* Booking Edit Modal */}
      <BookingEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        booking={editingBooking}
        rooms={rooms}
        onSaveSuccess={loadData}
      />

    </div>
  );
};
