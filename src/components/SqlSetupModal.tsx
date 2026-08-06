import React, { useState } from 'react';
import { X, Copy, Check, Database, Terminal } from 'lucide-react';

export const SQL_SCHEMA_SCRIPT = `-- Supabase Database Schema Setup for Hotel Room Booking System

-- 1. Create rooms table
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_number TEXT UNIQUE NOT NULL,
  room_type TEXT NOT NULL,
  price_per_night NUMERIC NOT NULL,
  max_occupancy INTEGER NOT NULL,
  amenities TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create bookings table
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  guest_mobile TEXT NOT NULL,
  room_id UUID REFERENCES public.rooms(id) ON DELETE CASCADE,
  room_number TEXT NOT NULL,
  room_type TEXT NOT NULL,
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  number_of_guests INTEGER NOT NULL,
  total_amount NUMERIC NOT NULL,
  special_requests TEXT,
  booking_status TEXT DEFAULT 'Confirmed',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT check_dates_order CHECK (check_out_date > check_in_date)
);

-- 3. Enable Row Level Security (RLS) & Public Policies
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public rooms policy" ON public.rooms;
CREATE POLICY "Public rooms policy" ON public.rooms FOR ALL USING (true);

DROP POLICY IF EXISTS "Public bookings policy" ON public.bookings;
CREATE POLICY "Public bookings policy" ON public.bookings FOR ALL USING (true);

-- 4. Seed Initial Rooms (Optional)
INSERT INTO public.rooms (room_number, room_type, price_per_night, max_occupancy, amenities, is_active)
VALUES
  ('101', 'Single', 85.00, 1, 'Free Wi-Fi, Air Conditioning, Smart TV, Coffee Maker, Work Desk', true),
  ('102', 'Double', 140.00, 2, 'Free Wi-Fi, Queen Bed, Mini Bar, City View, Balcony, Safe Box', true),
  ('201', 'Deluxe', 220.00, 3, 'King Bed, Ocean View, Bathtub, Lounge Sofa, Room Service, High-Speed Wi-Fi', true),
  ('301', 'Suite', 350.00, 4, '2 Bedrooms, Private Terrace, Jacuzzi, Butler Service, Executive Lounge Access', true)
ON CONFLICT (room_number) DO NOTHING;
`;

export const SqlSetupModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(SQL_SCHEMA_SCRIPT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/30 rounded-lg text-blue-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-white">Supabase PostgreSQL Schema</h3>
              <p className="text-xs text-slate-300">Run this script in your Supabase SQL Editor</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 bg-slate-950 text-slate-200 font-mono text-xs">
          <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Terminal className="w-4 h-4 text-emerald-400" /> PostgreSQL DDL Script
            </span>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-sans text-xs font-medium transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied to Clipboard!' : 'Copy SQL Script'}
            </button>
          </div>

          <pre className="overflow-x-auto whitespace-pre p-2 text-emerald-400/90 leading-relaxed">
            {SQL_SCHEMA_SCRIPT}
          </pre>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs text-slate-600">
          <span>Ensure `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` are configured in `.env`</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 font-medium transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
