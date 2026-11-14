import React, { useState, useMemo } from 'react';
import { 
  FolderKanban, 
  FileText, 
  Search, 
  Filter, 
  ArrowUpDown, 
  UploadCloud, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight
} from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function MyDocumentsView({ 
  documents = [], 
  onSelectDocument, 
  onDeleteDocument, 
  onNavigateToUpload 
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'AUTHENTIC' | 'SUSPICIOUS' | 'TAMPERED' | 'PENDING' | 'FAILED'
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'risk_desc' | 'risk_asc'
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const formatResultLabel = (result) => {
    const lower = (result || '').toLowerCase().trim();
    if (lower.includes('tamper')) return 'Potentially Tampered';
    if (lower.includes('authentic') || lower.includes('clean') || lower.includes('pass')) return 'Likely Authentic';
    if (lower.includes('suspicious')) return 'Suspicious';
    if (lower.includes('pending')) return 'Pending';
    if (lower.includes('failed')) return 'Failed';
    return 'Inconclusive';
  };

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

  // Filter and sort documents
  const filteredAndSortedDocs = useMemo(() => {
    return (documents || [])
      .filter((doc) => {
        const name = (doc.name || '').toLowerCase();
        const type = (doc.type || '').toLowerCase();
        const result = (doc.result || '').toLowerCase();
        const q = searchQuery.toLowerCase().trim();
        const matchesSearch = !q || name.includes(q) || type.includes(q) || result.includes(q);

        if (!matchesSearch) return false;

        const label = formatResultLabel(doc.result);
        if (statusFilter === 'AUTHENTIC') return label === 'Likely Authentic';
        if (statusFilter === 'SUSPICIOUS') return label === 'Suspicious';
        if (statusFilter === 'TAMPERED') return label === 'Potentially Tampered';
        if (statusFilter === 'PENDING') return label === 'Pending';
        if (statusFilter === 'FAILED') return label === 'Failed';
        return true;
      })
      .sort((a, b) => {
        const timeA = new Date(a.raw?.dateOfUpload || a.date || 0).getTime();
        const timeB = new Date(b.raw?.dateOfUpload || b.date || 0).getTime();
        const riskA = a.riskPercent ?? 0;
        const riskB = b.riskPercent ?? 0;

        if (sortBy === 'newest') return timeB - timeA;
        if (sortBy === 'oldest') return timeA - timeB;
        if (sortBy === 'risk_desc') return riskB - riskA;
        if (sortBy === 'risk_asc') return riskA - riskB;
        return 0;
      });
  }, [documents, searchQuery, statusFilter, sortBy]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredAndSortedDocs.length / itemsPerPage));
  const paginatedDocs = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedDocs.slice(start, start + itemsPerPage);
  }, [filteredAndSortedDocs, currentPage]);

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      
      {/* Top Banner & Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#202B2A] dark:text-[#F4F2ED] tracking-tight flex items-center gap-3">
            <FolderKanban className="w-8 h-8 text-[#247A68] dark:text-[#2D937E]" />
            <span>My Documents</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#68736E] dark:text-[#9AA7A3] mt-1">
            Manage your uploaded academic records, review forensic analyses, and download authenticity reports.
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateToUpload}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#247A68] hover:bg-[#1D6455] text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md shadow-[#247A68]/20 transition-all cursor-pointer self-start sm:self-auto"
        >
          <UploadCloud className="w-4 h-4 stroke-[2.5]" />
          <span>Upload Document</span>
        </button>
      </div>

      {/* Filter and Search Bar Card */}
      <div className="bg-white dark:bg-[#1B2423] border border-[#E5E1D8] dark:border-[#283735] rounded-2xl p-4 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#68736E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search documents by name, type, or verdict..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] rounded-xl text-xs sm:text-sm text-[#202B2A] dark:text-[#F4F2ED] placeholder-[#68736E]/60 focus:outline-none focus:border-[#247A68] transition-colors"
            />
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 shrink-0">
            <ArrowUpDown className="w-4 h-4 text-[#68736E]" />
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2.5 bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] rounded-xl text-xs font-semibold text-[#202B2A] dark:text-[#F4F2ED] focus:outline-none focus:border-[#247A68] cursor-pointer"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="risk_desc">Sort: Highest Risk</option>
              <option value="risk_asc">Sort: Lowest Risk</option>
            </select>
          </div>

        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-[#E5E1D8] dark:border-[#283735]">
          <span className="text-[11px] font-bold text-[#68736E] dark:text-[#9AA7A3] uppercase tracking-wider mr-2 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Filter:
          </span>

          {[
            { id: 'ALL', label: 'All Documents' },
            { id: 'AUTHENTIC', label: 'Likely Authentic' },
            { id: 'SUSPICIOUS', label: 'Suspicious' },
            { id: 'TAMPERED', label: 'Potentially Tampered' },
            { id: 'PENDING', label: 'Pending' }
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => {
                setStatusFilter(pill.id);
                setCurrentPage(1);
              }}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === pill.id
                  ? 'bg-[#247A68] text-white shadow-sm'
                  : 'bg-[#F4F2ED] dark:bg-[#121817] text-[#68736E] dark:text-[#9AA7A3] hover:text-[#202B2A] dark:hover:text-[#F4F2ED] border border-[#E5E1D8] dark:border-[#283735]'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Documents Table Card */}
      <div className="bg-white dark:bg-[#1B2423] border border-[#E5E1D8] dark:border-[#283735] rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8] dark:border-[#283735]">
          <h2 className="text-base sm:text-lg font-bold text-[#202B2A] dark:text-[#F4F2ED] flex items-center gap-2">
            <span>Uploaded Educational Documents</span>
            <span className="text-xs font-normal text-[#68736E] dark:text-[#9AA7A3]">
              ({filteredAndSortedDocs.length} total)
            </span>
          </h2>
          <span className="text-xs text-[#68736E] dark:text-[#9AA7A3] hidden sm:inline">
            Click any row to open forensic analysis
          </span>
        </div>

        {/* Responsive Table Container (Action column removed, row is clickable) */}
        <div className="overflow-x-auto -mx-2 sm:mx-0">
          <table className="w-full text-left border-collapse min-w-[620px]">
            <thead>
              <tr className="border-b border-[#E5E1D8] dark:border-[#283735] text-[11px] font-bold tracking-wider text-[#68736E] dark:text-[#9AA7A3] uppercase">
                <th className="py-3 px-3">DOCUMENT NAME</th>
                <th className="py-3 px-3">DOCUMENT TYPE</th>
                <th className="py-3 px-3">UPLOAD DATE</th>
                <th className="py-3 px-3">VERDICT</th>
                <th className="py-3 px-3 text-right sm:text-left">RISK SCORE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#283735] text-xs sm:text-sm">
              {paginatedDocs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-[#68736E] dark:text-[#9AA7A3]">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <FolderKanban className="w-10 h-10 text-slate-300 dark:text-slate-600 stroke-[1.5]" />
                      <p className="font-semibold text-slate-600 dark:text-slate-400">No documents found</p>
                      <p className="text-xs text-[#68736E] dark:text-[#9AA7A3]">Try adjusting your search criteria or upload a new educational document.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedDocs.map((doc) => {
                  const label = formatResultLabel(doc.result);
                  const risk = getRiskBarStyle(doc.riskPercent, label);

                  return (
                    <tr 
                      key={doc.id}
                      onClick={() => onSelectDocument(doc)}
                      className="hover:bg-[#F4F2ED] dark:hover:bg-[#121817] cursor-pointer transition-colors duration-150 group"
                      title="Click to view detailed forensic analysis"
                    >
                      {/* Document Name */}
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-[#247A68]/15 text-[#247A68] dark:text-[#2D937E] flex items-center justify-center shrink-0 border border-[#247A68]/20">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-[#202B2A] dark:text-[#F4F2ED] group-hover:text-[#247A68] dark:group-hover:text-[#2D937E] transition-colors truncate">
                                {doc.name}
                              </span>
                              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                            </div>
                            <span className="text-[10px] text-[#68736E] dark:text-[#9AA7A3] font-sans">
                              {doc.raw?.fileSize ? `${(doc.raw.fileSize / (1024 * 1024)).toFixed(2)} MB` : ''}
                            </span>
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

                      {/* Verdict Badge */}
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

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#E5E1D8] dark:border-[#283735] text-xs">
            <span className="text-[#68736E] dark:text-[#9AA7A3]">
              Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredAndSortedDocs.length)} of {filteredAndSortedDocs.length} documents
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-[#E5E1D8] dark:border-[#283735] text-[#202B2A] dark:text-[#F4F2ED] hover:bg-[#F4F2ED] dark:hover:bg-[#121817] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="px-3 py-1 font-semibold text-[#202B2A] dark:text-[#F4F2ED]">
                {currentPage} / {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-[#E5E1D8] dark:border-[#283735] text-[#202B2A] dark:text-[#F4F2ED] hover:bg-[#F4F2ED] dark:hover:bg-[#121817] disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
