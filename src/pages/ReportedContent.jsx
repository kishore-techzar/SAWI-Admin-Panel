import { Flag, Wrench } from 'lucide-react';

export default function ReportedContent() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-white/[0.08] bg-white/[0.03] p-8 text-center space-y-4">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#46050D]/40 border border-[#8B1E2B]/40 flex items-center justify-center text-[#F2B8B5]">
          <Flag className="w-7 h-7" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-medium">
          <Wrench className="w-3.5 h-3.5" />
          Work in Progress
        </div>

        <h1 className="text-xl font-semibold text-white">
          Reported Content
        </h1>

        <p className="text-sm text-stone-400 leading-relaxed">
          This module is currently under development and will be available soon.
        </p>
      </div>
    </div>
  );
}
