import React from 'react';
import { ShieldAlert, ShieldCheck, ArrowRight } from 'lucide-react';

export default function CriticalAlertBanner({ alertData, onOpenForensic }) {
  const hasAlert = alertData?.hasAlert;

  if (!hasAlert) {
    return (
      <div className="bg-[#788C72]/10 border border-[#788C72]/30 rounded-2xl p-4 sm:p-5 shadow-sm transition-all duration-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#788C72] text-white flex items-center justify-center shadow-md shadow-[#788C72]/20 shrink-0">
              <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-[#202B2A] dark:text-[#F4F2ED]">
                  No High-Risk Documents Detected
                </h3>
                <span className="bg-[#788C72] text-white text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-md">
                  AUTHENTIC
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#68736E] dark:text-[#9AA7A3] mt-0.5">
                All completed document analyses in your workspace conform to baseline authenticity standards.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filename = alertData.filename || 'Document.pdf';
  const riskScore = alertData.riskScore ?? 0;
  const issue = alertData.issue || alertData.detail || 'Localized visual pattern anomaly detected';

  return (
    <div className="bg-[#D97757]/10 border border-[#D97757]/30 rounded-2xl p-4 sm:p-5 shadow-sm transition-all duration-200">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left Info Group */}
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#D97757] text-white flex items-center justify-center shadow-md shadow-[#D97757]/20 shrink-0 mt-0.5">
            <ShieldAlert className="w-5 h-5" />
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-[#D97757]">
                Flagged Tampering Alert &mdash; High Risk ({riskScore}%)
              </h3>
              <span className="bg-[#D97757] text-white text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-md">
                CRITICAL
              </span>
            </div>
            
            <p className="text-xs sm:text-sm text-[#68736E] dark:text-[#9AA7A3]">
              Recent document <span className="font-mono font-bold text-[#202B2A] dark:text-[#F4F2ED] bg-[#D97757]/20 px-1.5 py-0.5 rounded">{filename}</span>: {issue}
            </p>
          </div>
        </div>

        {/* Right Action Button */}
        <button
          onClick={() => onOpenForensic && onOpenForensic(alertData.document || alertData)}
          className="inline-flex items-center justify-center gap-2 bg-[#D97757] hover:bg-[#C26647] text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-md shadow-[#D97757]/20 transition-all duration-150 shrink-0 group self-start md:self-center cursor-pointer"
        >
          <span>Open Forensic Viewer</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
        </button>
      </div>
    </div>
  );
}
