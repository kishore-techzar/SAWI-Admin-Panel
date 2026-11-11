import { useAuth } from '../context/AuthContext';
import { LogOut, ShieldCheck, UserCheck } from 'lucide-react';

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#0D0C0C] text-white p-8">
      {/* Top Bar */}
      <div className="max-w-6xl mx-auto flex items-center justify-between pb-6 border-b border-white/[0.08]">
        <div className="flex items-center gap-4">
          <img
            src="/Assets/Common_Images/Sawi_logo.svg"
            alt="SAWI Logo"
            className="h-10 w-auto object-contain"
          />
          <div className="h-6 w-[1px] bg-white/[0.1]"></div>
          <span className="text-xs uppercase tracking-widest text-[#ACAEAF] font-['Jost']">
            Admin Portal
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium font-['Outfit'] text-white">
              {user?.name || 'Administrator'}
            </p>
            <p className="text-xs text-emerald-400 font-['Jost'] flex items-center justify-end gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{user?.role?.name || 'Super Admin'}</span>
            </p>
          </div>

          <button
            onClick={logout}
            className="p-2.5 rounded-[8px] bg-white/[0.04] border border-white/[0.08] text-slate-300 hover:text-white hover:bg-rose-500/10 hover:border-rose-500/30 transition-all cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="max-w-6xl mx-auto mt-10">
        <div className="bg-[#141313] border border-white/[0.08] rounded-[16px] p-8">
          <div className="inline-flex p-3 rounded-[12px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mb-4">
            <UserCheck className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-medium font-['Outfit'] mb-2">
            Welcome to SAWI Admin Dashboard!
          </h2>
          <p className="text-[#ACAEAF] font-['Jost'] text-sm max-w-xl mb-6">
            You are successfully authenticated via Backend JWT. Role permissions and session tracking are active.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-white/[0.06]">
            <div className="p-4 rounded-[10px] bg-white/[0.02] border border-white/[0.04]">
              <span className="text-xs text-[#ACAEAF] font-['Jost'] uppercase tracking-wider">
                Logged-in Email
              </span>
              <p className="text-sm font-medium text-white mt-1 font-['Outfit']">
                {user?.email}
              </p>
            </div>
            <div className="p-4 rounded-[10px] bg-white/[0.02] border border-white/[0.04]">
              <span className="text-xs text-[#ACAEAF] font-['Jost'] uppercase tracking-wider">
                Role Assignment
              </span>
              <p className="text-sm font-medium text-white mt-1 font-['Outfit']">
                {user?.role?.name} ({user?.role?.slug})
              </p>
            </div>
            <div className="p-4 rounded-[10px] bg-white/[0.02] border border-white/[0.04]">
              <span className="text-xs text-[#ACAEAF] font-['Jost'] uppercase tracking-wider">
                Permissions Granted
              </span>
              <p className="text-sm font-medium text-emerald-400 mt-1 font-['Outfit']">
                {user?.permissions?.length || 0} Modules Active
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

