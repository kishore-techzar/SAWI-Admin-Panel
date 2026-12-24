import { ShieldX } from 'lucide-react';
import { Button } from './Button';

export const AccessDenied = ({
  title = 'Access denied',
  description = 'You do not have permission to access this module. Contact a Super Admin if you need access.',
  permission = '',
  onGoBack,
}) => {
  return (
    <div className="w-full rounded-[14px] border border-white/[0.1] bg-black/40 backdrop-blur-md px-6 py-16 flex flex-col items-center text-center">
      <div className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-400 mb-4">
        <ShieldX className="w-8 h-8" />
      </div>
      <h2 className="text-[22px] font-medium text-white font-['Outfit']">{title}</h2>
      <p className="text-[13px] text-[#8E8E93] font-['Jost'] mt-2 max-w-[440px] leading-relaxed">
        {description}
      </p>
      {permission && (
        <span className="mt-4 inline-flex items-center px-3 py-1 rounded-full border border-white/[0.12] bg-white/[0.03] text-[11px] text-stone-400 font-['Jost']">
          Required permission: <span className="text-stone-200 ml-1">{permission}</span>
        </span>
      )}
      {onGoBack && (
        <div className="w-[180px] mt-6">
          <Button type="button" variant="secondary" onClick={onGoBack}>
            Back to Dashboard
          </Button>
        </div>
      )}
    </div>
  );
};
