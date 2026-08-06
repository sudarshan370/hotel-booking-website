import React, { useState } from 'react';
import { Database, AlertCircle, CheckCircle2, ChevronRight, Copy, Check } from 'lucide-react';
import { getSupabaseCredentialsStatus } from '../lib/supabase';

export const SupabaseConfigBanner: React.FC<{ onOpenSqlModal?: () => void }> = ({ onOpenSqlModal }) => {
  const status = getSupabaseCredentialsStatus();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className={`px-4 py-2.5 text-xs sm:text-sm font-medium border-b flex flex-wrap items-center justify-between gap-2 transition-all ${
      status.isConfigured 
        ? 'bg-emerald-50 text-emerald-900 border-emerald-200' 
        : 'bg-amber-50 text-amber-900 border-amber-200'
    }`}>
      <div className="flex items-center gap-2">
        {status.isConfigured ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
        ) : (
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
        )}
        <span>
          {status.isConfigured ? (
            <strong className="font-semibold text-emerald-800">Supabase Connected:</strong>
          ) : (
            <strong className="font-semibold text-amber-800">Supabase Notice:</strong>
          )}
          {' '}
          {status.isConfigured
            ? 'Connected to PostgreSQL database. All bookings & rooms persist in Supabase.'
            : 'VITE_SUPABASE_URL / ANON_KEY environment variables not set. App running in local database mode.'}
        </span>
      </div>

      <div className="flex items-center gap-3">
        {onOpenSqlModal && (
          <button
            onClick={onOpenSqlModal}
            className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 transition shadow-xs"
          >
            <Database className="w-3.5 h-3.5 text-blue-600" />
            <span>Supabase SQL Schema</span>
            <ChevronRight className="w-3 h-3 text-slate-400" />
          </button>
        )}
        <button
          onClick={() => setDismissed(true)}
          className="text-slate-400 hover:text-slate-600 font-bold px-1"
          title="Dismiss banner"
        >
          ×
        </button>
      </div>
    </div>
  );
};
