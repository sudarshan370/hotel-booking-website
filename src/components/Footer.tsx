import React from 'react';
import { Hotel, Phone, Mail, MapPin, Database, Shield } from 'lucide-react';

export const Footer: React.FC<{ onOpenSqlModal?: () => void; onAdminClick?: () => void }> = ({
  onOpenSqlModal,
  onAdminClick,
}) => {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 text-xs sm:text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500 text-slate-950 rounded-xl">
                <Hotel className="w-5 h-5" />
              </div>
              <span className="font-serif text-lg font-bold text-white">Grand Horizon</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Experience world-class hospitality, sea-view suites, fine dining, and seamless instant booking backed by Supabase PostgreSQL.
            </p>
          </div>

          {/* Col 2 */}
          <div className="space-y-3">
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-xs">Hotel Contact</h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-slate-400">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
                <span>100 Ocean Promenade, Suite 400</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <Phone className="w-4 h-4 text-amber-500 shrink-0" />
                <span>+1 (800) 555-0199</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <Mail className="w-4 h-4 text-amber-500 shrink-0" />
                <span>concierge@grandhorizonhotel.com</span>
              </div>
            </div>
          </div>

          {/* Col 3 */}
          <div className="space-y-3">
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-xs">Amenities & Perks</h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>• Complimentary High-Speed Wi-Fi</li>
              <li>• Heated Infinity Pool & Spa</li>
              <li>• 24/7 Room Service & Valet</li>
              <li>• Airport Luxury Shuttle Service</li>
            </ul>
          </div>

          {/* Col 4 */}
          <div className="space-y-3">
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-xs">Backend & Admin</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Engineered exclusively with Supabase PostgreSQL database with double-booking overlap protection.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              {onOpenSqlModal && (
                <button
                  onClick={onOpenSqlModal}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 hover:text-white transition text-xs font-medium w-fit"
                >
                  <Database className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Supabase Schema DDL</span>
                </button>
              )}
              {onAdminClick && (
                <button
                  onClick={onAdminClick}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 hover:text-white transition text-xs font-medium w-fit"
                >
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                  <span>Admin Portal</span>
                </button>
              )}
            </div>
          </div>

        </div>

        <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <span>© {new Date().getFullYear()} Grand Horizon Hotel. Powered by Supabase.</span>
          <span>Admin Login: username <code className="text-amber-400 bg-slate-900 px-1 py-0.5 rounded">admin</code> | password <code className="text-amber-400 bg-slate-900 px-1 py-0.5 rounded">admin123</code></span>
        </div>
      </div>
    </footer>
  );
};
