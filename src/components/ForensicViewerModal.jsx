import React, { useState } from 'react';
import { X, ShieldAlert, FileText, CheckCircle2, Download, AlertTriangle, Cpu, Layers } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function ForensicViewerModal({ documentData, isOpen, onClose }) {
  if (!isOpen || !documentData) return null;

  const [activeTab, setActiveTab] = useState('tamperMap');
  const [isDownloading, setIsDownloading] = useState(false);

  const docName = documentData.name || documentData.filename || 'Document';
  const docType = documentData.type || documentData.fileType || 'Educational Record';
  const riskPercent = documentData.riskPercent ?? documentData.riskScore ?? 0;
  const confidence = documentData.confidence ?? 0;
  const result = documentData.result || 'pending';
  const suspiciousRegions = documentData.suspiciousRegions || documentData.raw?.suspiciousRegions || [];
  const metadata = documentData.metadata || documentData.raw?.metadata || {};
  const explanation = documentData.explanation || documentData.raw?.explanation || 'No forensic anomalies recorded.';
  const docId = documentData.id || documentData.raw?._id || documentData._id;

  const isHighRisk = riskPercent >= 60 || result.toLowerCase().includes('tampered');
  const isMediumRisk = riskPercent >= 35 && riskPercent < 60;

  const handleDownload = async () => {
    if (!docId) {
      alert('Document ID is not available.');
      return;
    }
    try {
      setIsDownloading(true);
      const token = localStorage.getItem('docguard_token');
      const res = await fetch(`${API_BASE_URL}/dashboard/document/${docId}/report`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        throw new Error(`Report generation failed (HTTP ${res.status})`);
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `DocuGuard_Forensic_Report_${docName.replace(/[^a-zA-Z0-9._-]/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Error downloading report: ' + err.message);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-[#1B2423] border border-[#E5E1D8] dark:border-[#283735] rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden transition-all duration-200">
        
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-[#E5E1D8] dark:border-[#283735] flex items-center justify-between gap-4 bg-[#F4F2ED] dark:bg-[#121817]">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-md ${
              isHighRisk ? 'bg-[#D97757] shadow-[#D97757]/20' : isMediumRisk ? 'bg-[#D6A34A] shadow-[#D6A34A]/20' : 'bg-[#788C72] shadow-[#788C72]/20'
            }`}>
              <ShieldAlert className="w-5 h-5" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-mono font-bold tracking-wider text-[#68736E] dark:text-[#9AA7A3]">
                  FORENSIC INSPECTION
                </span>
                <span className={`text-[10px] uppercase font-mono font-extrabold px-2 py-0.5 rounded-full ${
                  isHighRisk 
                    ? 'bg-[#D97757]/15 text-[#D97757] border border-[#D97757]/30' 
                    : isMediumRisk 
                    ? 'bg-[#D6A34A]/15 text-[#D6A34A] border border-[#D6A34A]/30'
                    : 'bg-[#788C72]/15 text-[#788C72] dark:text-[#8DA386] border border-[#788C72]/30'
                }`}>
                  {result} ({riskPercent}%)
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#202B2A] dark:text-[#F4F2ED] flex items-center gap-2">
                <span>{docName}</span>
                <span className="text-xs text-[#68736E] dark:text-[#9AA7A3] font-normal">({docType})</span>
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] text-[#68736E] hover:text-[#202B2A] dark:hover:text-[#F4F2ED] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="flex border-b border-[#E5E1D8] dark:border-[#283735] px-6 bg-white dark:bg-[#1B2423]">
          <button
            onClick={() => setActiveTab('tamperMap')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'tamperMap'
                ? 'border-[#247A68] text-[#247A68] dark:text-[#2D937E]'
                : 'border-transparent text-[#68736E] dark:text-[#9AA7A3] hover:text-[#202B2A] dark:hover:text-[#F4F2ED]'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Forensic Findings & Regions ({suspiciousRegions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('metadata')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'metadata'
                ? 'border-[#247A68] text-[#247A68] dark:text-[#2D937E]'
                : 'border-transparent text-[#68736E] dark:text-[#9AA7A3] hover:text-[#202B2A] dark:hover:text-[#F4F2ED]'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Structural & EXIF Metadata</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {activeTab === 'tamperMap' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Findings List */}
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between text-xs text-[#68736E] dark:text-[#9AA7A3] font-mono mb-1">
                  <span>DETECTED SUSPICIOUS REGIONS</span>
                  <span className={suspiciousRegions.length > 0 ? "text-[#D97757] font-bold" : "text-[#788C72] font-bold"}>
                    {suspiciousRegions.length} FLAGGED
                  </span>
                </div>

                {suspiciousRegions.length > 0 ? (
                  suspiciousRegions.map((reg, idx) => (
                    <div 
                      key={idx}
                      className="p-3.5 bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] rounded-2xl space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#202B2A] dark:text-[#F4F2ED]">
                          Finding 0{idx + 1}: {reg.label || `Region ${idx + 1}`}
                        </span>
                        <span className="text-[10px] font-mono font-bold bg-[#D97757]/15 text-[#D97757] border border-[#D97757]/30 px-2 py-0.5 rounded">
                          {reg.confidence}% intensity
                        </span>
                      </div>
                      <p className="text-[#68736E] dark:text-[#9AA7A3] leading-relaxed font-sans">
                        {reg.detail || reg.issue}
                      </p>
                      {reg.whyItMatters && (
                        <p className="text-[#202B2A] dark:text-[#F4F2ED] bg-[#D6A34A]/10 border border-[#D6A34A]/20 p-2 rounded-lg leading-relaxed font-sans text-[11px]">
                          <strong>Why it matters:</strong> {reg.whyItMatters}
                        </p>
                      )}
                      <div className="text-[10px] font-mono text-[#68736E] dark:text-[#9AA7A3] pt-1 border-t border-[#E5E1D8] dark:border-[#283735]">
                        📍 Bounding Box: [x: {reg.x}, y: {reg.y}, w: {reg.width}, h: {reg.height}]
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center space-y-2 bg-[#788C72]/10 border border-[#788C72]/30 rounded-2xl">
                    <CheckCircle2 className="w-8 h-8 text-[#788C72] mx-auto" />
                    <h4 className="font-bold text-[#202B2A] dark:text-[#F4F2ED] text-sm">No Irregularities Detected</h4>
                    <p className="text-xs text-[#68736E] dark:text-[#9AA7A3] font-sans">
                      All visual patterns and pixel edge distributions conform to baseline authenticity standards.
                    </p>
                  </div>
                )}
              </div>

              {/* Right Side Summary & Confidence */}
              <div className="lg:col-span-5 space-y-4">
                <h4 className="text-xs uppercase font-extrabold tracking-wider text-[#68736E] dark:text-[#9AA7A3]">
                  ASSESSMENT METRICS
                </h4>

                <div className="space-y-3">
                  <div className="bg-[#F4F2ED] dark:bg-[#121817] p-3 rounded-xl border border-[#E5E1D8] dark:border-[#283735]">
                    <div className="flex justify-between items-center text-xs font-bold mb-1">
                      <span className="text-[#202B2A] dark:text-[#F4F2ED]">Visual Anomaly Risk</span>
                      <span className={isHighRisk ? 'text-[#D97757] font-mono' : isMediumRisk ? 'text-[#D6A34A] font-mono' : 'text-[#788C72] font-mono'}>
                        {riskPercent}% / 100
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#E5E1D8] dark:bg-[#283735] rounded-full overflow-hidden">
                      <div className={`h-full ${isHighRisk ? 'bg-[#D97757]' : isMediumRisk ? 'bg-[#D6A34A]' : 'bg-[#788C72]'}`} style={{ width: `${Math.min(100, riskPercent)}%` }}></div>
                    </div>
                  </div>

                  <div className="bg-[#F4F2ED] dark:bg-[#121817] p-3 rounded-xl border border-[#E5E1D8] dark:border-[#283735]">
                    <div className="flex justify-between items-center text-xs font-bold mb-1">
                      <span className="text-[#202B2A] dark:text-[#F4F2ED]">Model Reliability Confidence</span>
                      <span className="text-[#247A68] dark:text-[#2D937E] font-mono">
                        {confidence}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#E5E1D8] dark:bg-[#283735] rounded-full overflow-hidden">
                      <div className="h-full bg-[#247A68]" style={{ width: `${Math.min(100, confidence)}%` }}></div>
                    </div>
                  </div>
                </div>

                {/* Explanation text */}
                <div className="p-3.5 bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] rounded-xl text-xs text-[#68736E] dark:text-[#9AA7A3] space-y-1">
                  <p className="font-bold text-[#202B2A] dark:text-[#F4F2ED]">Forensic Note:</p>
                  <p className="leading-relaxed font-sans">
                    {explanation}
                  </p>
                </div>
              </div>

            </div>
          ) : (
            <div className="space-y-3 font-mono text-xs text-[#202B2A] dark:text-[#F4F2ED]">
              <div className="bg-[#202B2A] text-white p-4 rounded-xl space-y-2.5">
                <p><span className="text-[#2D937E] font-bold">PDF Producer:</span> {metadata.pdfProducer || 'Not present in the file'}</p>
                <p><span className="text-[#2D937E] font-bold">Creation Date:</span> {metadata.creationDate || 'Not present in the file'}</p>
                <p><span className="text-[#2D937E] font-bold">Modification Date:</span> {metadata.modificationDate || 'Not present in the file'}</p>
                <p><span className="text-[#2D937E] font-bold">PDF Version:</span> {metadata.pdfVersion || 'N/A'}</p>
                <p><span className="text-[#2D937E] font-bold">Dimensions:</span> {metadata.dimensions || 'N/A'}</p>
                <p><span className="text-[#2D937E] font-bold">SHA-256 Hash:</span> <span className="break-all text-[11px] text-slate-300">{metadata.sha256 || 'N/A'}</span></p>
                <p><span className="text-[#2D937E] font-bold">Analysis Verdict:</span> {result} (Score: {riskPercent}/100)</p>
              </div>

              {metadata.observations && metadata.observations.length > 0 && (
                <div className="bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] p-4 rounded-xl space-y-1 font-sans">
                  <span className="font-bold text-[#202B2A] dark:text-[#F4F2ED] font-mono text-[11px] uppercase block mb-1">
                    Observations:
                  </span>
                  <ul className="list-disc list-inside space-y-1 text-[#68736E] dark:text-[#9AA7A3] text-xs">
                    {metadata.observations.map((obs, idx) => (
                      <li key={idx}>{obs}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-[#E5E1D8] dark:border-[#283735] bg-[#F4F2ED] dark:bg-[#121817] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-[#68736E] dark:text-[#9AA7A3] font-mono">
            Log ID: #{docId ? `FRNS-${docId.toString().slice(-8).toUpperCase()}` : 'FRNS-ACTIVE'}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2 bg-white dark:bg-[#1B2423] hover:bg-[#E5E1D8]/50 dark:hover:bg-[#283735] border border-[#E5E1D8] dark:border-[#283735] text-[#202B2A] dark:text-[#F4F2ED] font-semibold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#247A68] hover:bg-[#1D6455] text-white font-semibold text-xs rounded-xl shadow-md shadow-[#247A68]/20 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{isDownloading ? 'Generating Report...' : 'Export Verdict Report (.PDF)'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
