import React from 'react';
import { FileText, ArrowUpRight } from 'lucide-react';

export default function RecentDocumentsTable({ documents, searchQuery = '', onSelectDocument }) {
  const formatResultLabel = (result) => {
    const lower = (result || '').toLowerCase().trim();
    if (lower.includes('tamper')) return 'Potentially Tampered';
    if (lower.includes('authentic') || lower.includes('clean') || lower.includes('pass')) return 'Likely Authentic';
    if (lower.includes('suspicious')) return 'Suspicious';
    if (lower.includes('pending')) return 'Pending';
    if (lower.includes('failed')) return 'Failed';
    return 'Inconclusive';
  };

  const filteredDocs = (documents || []).filter(doc => {
    const name = (doc.name || '').toLowerCase();
    const type = (doc.type || '').toLowerCase();
    const result = (doc.result || '').toLowerCase();
    const q = (searchQuery || '').toLowerCase();
    return name.includes(q) || type.includes(q) || result.includes(q);
  });

  const getResultBadgeStyle = (label) => {
    switch (label) {
      case 'Potentially Tampered':
        return 'bg-[#D97757]/15 text-[#D97757] border border-[#D97757]/30';
      case 'Likely Authentic':
        return 'bg-[#788C72]/15 text-[#788C72] dark:text-[#8DA386] border border-[#788C72]/30';
      case 'Suspicious':
        return 'bg-[#D6A34A]/15 text-[#D6A34A] border border-[#D6A34A]/30';
      case 'Pending':
        return 'bg-[#247A68]/15 text-[#247A68] dark:text-[#2D937E] border border-[#247A68]/30';
      case 'Failed':
        return 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700';
      case 'Inconclusive':
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-[#68736E] dark:text-[#9AA7A3] border border-[#E5E1D8] dark:border-[#283735]';
    }
  };

  const getRiskBarStyle = (riskPercent, label) => {
    if (riskPercent === null || riskPercent === undefined) {
      return {
        barColor: 'bg-slate-300 dark:bg-slate-700',
        width: '0%',
        text: 'N/A',
        textColor: 'text-slate-400 dark:text-slate-500 font-mono'
      };
    }

    if (label === 'Likely Authentic') {
      return {
        barColor: 'bg-[#788C72]',
        width: `${Math.max(8, Math.min(100, riskPercent))}%`,
        text: `${riskPercent}%`,
        textColor: 'text-[#788C72] dark:text-[#8DA386] font-mono font-bold'
      };
    }
    if (label === 'Potentially Tampered' || riskPercent >= 55) {
      return {
        barColor: 'bg-[#D97757]',
        width: `${Math.max(10, Math.min(100, riskPercent))}%`,
        text: `${riskPercent}%`,
        textColor: 'text-[#D97757] font-mono font-bold'
      };
    }
    if (label === 'Suspicious' || riskPercent >= 35) {
      return {
        barColor: 'bg-[#D6A34A]',
        width: `${Math.max(10, Math.min(100, riskPercent))}%`,
        text: `${riskPercent}%`,
        textColor: 'text-[#D6A34A] font-mono font-bold'
      };
    }
    return {
      barColor: 'bg-slate-400',
      width: `${Math.max(5, Math.min(100, riskPercent))}%`,
      text: `${riskPercent}%`,
      textColor: 'text-[#68736E] dark:text-[#9AA7A3] font-mono'
    };
  };

  return (
    <div className="bg-white dark:bg-[#1B2423] border border-[#E5E1D8] dark:border-[#283735] rounded-2xl p-5 shadow-sm transition-all duration-200">
      {/* Table Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-[#E5E1D8] dark:border-[#283735]">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#202B2A] dark:text-[#F4F2ED]">
            Recent Documents
          </h2>
          <p className="text-xs text-[#68736E] dark:text-[#9AA7A3] mt-0.5">
            Real-time scan logs and verification pipelines (click row to inspect)
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-semibold px-2.5 py-1 bg-[#F4F2ED] dark:bg-[#121817] text-[#202B2A] dark:text-[#F4F2ED] rounded-lg border border-[#E5E1D8] dark:border-[#283735]">
            {filteredDocs.length} Logged
          </span>
        </div>
      </div>

      {/* Responsive Table Container with controlled horizontal scrolling */}
      <div className="overflow-x-auto -mx-2 sm:mx-0">
        <table className="w-full text-left border-collapse min-w-[580px]">
          <thead>
            <tr className="border-b border-[#E5E1D8] dark:border-[#283735] text-[11px] font-bold tracking-wider text-[#68736E] dark:text-[#9AA7A3] uppercase">
              <th className="py-3 px-3">DOCUMENT NAME</th>
              <th className="py-3 px-3">DOCUMENT TYPE</th>
              <th className="py-3 px-3">DATE</th>
              <th className="py-3 px-3">RESULT</th>
              <th className="py-3 px-3 text-right sm:text-left">RISK SCORE</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#283735] text-xs sm:text-sm">
            {filteredDocs.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-8 text-center text-[#68736E] dark:text-[#9AA7A3]">
                  No document logs matched your search.
                </td>
              </tr>
            ) : (
              filteredDocs.map((doc) => {
                const label = formatResultLabel(doc.result);
                const risk = getRiskBarStyle(doc.riskPercent, label);
                return (
                  <tr 
                    key={doc.id}
                    onClick={() => onSelectDocument(doc)}
                    className="hover:bg-[#F4F2ED] dark:hover:bg-[#121817] cursor-pointer transition-colors duration-150 group"
                    title="Click to inspect forensic details"
                  >
                    {/* Document Name */}
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#247A68]/15 text-[#247A68] dark:text-[#2D937E] flex items-center justify-center shrink-0 border border-[#247A68]/20">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-mono font-bold text-[#202B2A] dark:text-[#F4F2ED] group-hover:text-[#247A68] dark:group-hover:text-[#2D937E] transition-colors truncate">
                            {doc.name}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                        </div>
                      </div>
                    </td>

                    {/* Document Type */}
                    <td className="py-3.5 px-3 text-[#68736E] dark:text-[#9AA7A3] font-medium whitespace-nowrap">
                      {doc.type}
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-3 text-[#68736E] dark:text-[#9AA7A3] font-mono text-xs whitespace-nowrap">
                      {doc.date}
                    </td>

                    {/* Result Pill Badge */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${getResultBadgeStyle(label)}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        {label}
                      </span>
                    </td>

                    {/* Risk Score Progress Bar */}
                    <td className="py-3.5 px-3 min-w-[140px]">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-[#E5E1D8] dark:bg-[#283735] rounded-full overflow-hidden">
                          <div
                            className={`h-full ${risk.barColor} transition-all duration-300 rounded-full`}
                            style={{ width: risk.width }}
                          ></div>
                        </div>
                        <span className={`text-xs font-mono min-w-[36px] text-right ${risk.textColor}`}>
                          {risk.text}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
