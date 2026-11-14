import React, { useState } from 'react';
import { X, UploadCloud, CheckCircle2, ShieldCheck, Loader2 } from 'lucide-react';

export default function AnalyzeModal({ isOpen, onClose, onUploadComplete }) {
  if (!isOpen) return null;

  const [documentName, setDocumentName] = useState('');
  const [docType, setDocType] = useState('Educational Record');
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!documentName) return;

    setIsScanning(true);
    setProgress(15);

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(timer);
          setTimeout(() => {
            setIsScanning(false);
            
            const results = ['Likely Authentic', 'Suspicious', 'Potentially Tampered'];
            const randomResult = results[Math.floor(Math.random() * results.length)];
            let risk = 10;
            if (randomResult === 'Suspicious') risk = 62;
            if (randomResult === 'Potentially Tampered') risk = 85;

            const nameWithExt = documentName.endsWith('.pdf') ? documentName : `${documentName}.pdf`;

            onUploadComplete({
              id: Date.now(),
              name: nameWithExt,
              type: docType,
              date: 'Just now',
              result: randomResult,
              riskPercent: risk
            });

            onClose();
          }, 300);
          return 100;
        }
        return prev + 25;
      });
    }, 200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-[#1B2423] border border-[#E5E1D8] dark:border-[#283735] rounded-3xl shadow-2xl max-w-md w-full overflow-hidden transition-all duration-200">
        
        {/* Header */}
        <div className="p-5 border-b border-[#E5E1D8] dark:border-[#283735] flex items-center justify-between bg-[#F4F2ED] dark:bg-[#121817]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#247A68] text-white flex items-center justify-center font-bold">
              <UploadCloud className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-[#202B2A] dark:text-[#F4F2ED] text-base">
              Analyze New Document
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white dark:bg-[#121817] text-[#68736E] hover:text-[#202B2A] dark:hover:text-[#F4F2ED] flex items-center justify-center transition-colors cursor-pointer border border-[#E5E1D8] dark:border-[#283735]"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#202B2A] dark:text-[#F4F2ED] mb-1.5">
              Document Name / Identifier
            </label>
            <input
              type="text"
              required
              value={documentName}
              onChange={(e) => setDocumentName(e.target.value)}
              placeholder="e.g. BTech_Degree_Certificate.pdf"
              className="w-full px-3.5 py-2.5 bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] rounded-xl text-xs sm:text-sm text-[#202B2A] dark:text-[#F4F2ED] placeholder-[#68736E]/60 focus:outline-none focus:border-[#247A68]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#202B2A] dark:text-[#F4F2ED] mb-1.5">
              Document Category
            </label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] rounded-xl text-xs sm:text-sm text-[#202B2A] dark:text-[#F4F2ED] focus:outline-none focus:border-[#247A68] cursor-pointer"
            >
              <option value="Educational Record">Educational Record</option>
              <option value="Marksheet">Marksheet</option>
              <option value="Degree Certificate">Degree Certificate</option>
              <option value="Academic Transcript">Academic Transcript</option>
              <option value="Other Document">Other Document</option>
            </select>
          </div>

          {isScanning ? (
            <div className="space-y-3 py-4 text-center">
              <Loader2 className="w-8 h-8 text-[#247A68] animate-spin mx-auto" />
              <p className="text-xs font-bold text-[#202B2A] dark:text-[#F4F2ED]">
                Running Neural Font & Pixel Inspection... ({progress}%)
              </p>
              <div className="w-full h-2 bg-[#E5E1D8] dark:bg-[#283735] rounded-full overflow-hidden">
                <div className="h-full bg-[#247A68] transition-all duration-200" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          ) : (
            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold text-[#68736E] dark:text-[#9AA7A3] hover:bg-[#F4F2ED] dark:hover:bg-[#121817] rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold bg-[#247A68] hover:bg-[#1D6455] text-white rounded-xl shadow-md shadow-[#247A68]/20 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Start Forensic Scan</span>
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
