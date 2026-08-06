import React from 'react';
import { Calendar, DollarSign, BedDouble, Users, ArrowUpRight, TrendingUp, CheckCircle, Percent } from 'lucide-react';
import { DashboardStats } from '../../types';

export const AdminStats: React.FC<{ stats: DashboardStats }> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      
      {/* Total Bookings */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Total Bookings
          </span>
          <span className="text-2xl font-bold text-slate-900">{stats.totalBookings}</span>
          <span className="text-[11px] text-slate-500 block mt-1">Recorded in database</span>
        </div>
        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
          <Calendar className="w-6 h-6" />
        </div>
      </div>

      {/* Today Check-Ins */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Today's Check-Ins
          </span>
          <span className="text-2xl font-bold text-emerald-600">{stats.todaysCheckIns}</span>
          <span className="text-[11px] text-emerald-600 font-medium block mt-1">Arrivals expected</span>
        </div>
        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
          <ArrowUpRight className="w-6 h-6" />
        </div>
      </div>

      {/* Today Check-Outs */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Today's Check-Outs
          </span>
          <span className="text-2xl font-bold text-amber-600">{stats.todaysCheckOuts}</span>
          <span className="text-[11px] text-amber-600 font-medium block mt-1">Departures scheduled</span>
        </div>
        <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
          <CheckCircle className="w-6 h-6" />
        </div>
      </div>

      {/* Occupancy Rate */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Occupancy Rate
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-slate-900">{stats.occupancyRate}%</span>
          </div>
          <span className="text-[11px] text-slate-500 block mt-1">
            {stats.activeRoomsCount} active rooms total
          </span>
        </div>
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
          <Percent className="w-6 h-6" />
        </div>
      </div>

      {/* Total Revenue */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between sm:col-span-2 lg:col-span-1">
        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Total Revenue
          </span>
          <span className="text-2xl font-serif font-extrabold text-slate-900">${stats.totalRevenue}</span>
          <span className="text-[11px] text-slate-500 block mt-1">Confirmed & checked-in</span>
        </div>
        <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
          <TrendingUp className="w-6 h-6" />
        </div>
      </div>

    </div>
  );
};
