import React, { useState, useRef } from 'react';
import { UploadCloud, CheckCircle2, Loader2, FileCheck } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function QuickUpload({ onUploadComplete }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = async (file) => {
    setUploading(true);
    setUploadProgress(20);
    setUploadSuccess(false);

    try {
      const token = localStorage.getItem('docguard_token');
      const formData = new FormData();
      formData.append('document', file);

      const response = await fetch(`${API_BASE_URL}/dashboard/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (response.ok && data.message === 'success' && data.document) {
        setUploadProgress(75);

        // Step 2: Trigger Analysis API POST /dashboard/analyze/:id
        const docId = data.document._id;
        const analyzeRes = await fetch(`${API_BASE_URL}/dashboard/analyze/${docId}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        const analyzeData = await analyzeRes.json();
        setUploadProgress(100);
        setUploading(false);
        setUploadSuccess(true);

        const doc = analyzeData.document || data.document;
        const analysis = analyzeData.analysis || doc.analysis || {};

        const newDoc = {
          id: doc._id || Date.now(),
          name: doc.filename || doc.fileName || file.name,
          type: 'Educational Record',
          date: new Date(doc.dateOfUpload || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          result: doc.result || analysis.result || 'pending',
          riskPercent: doc.riskScore ?? analysis.riskScore ?? 0,
          confidence: doc.confidence ?? analysis.confidence ?? 0,
          fileUrl: doc.fileUrl || null,
          suspiciousRegions: doc.suspiciousRegions || analysis.suspiciousRegions || [],
          manipulationTypes: doc.manipulationTypes || analysis.manipulationTypes || [],
          ocr: doc.ocr || analysis.ocr || [],
          metadata: doc.metadata || analysis.metadata || {},
          explanation: doc.explanation || analysis.explanation || '',
          recommendation: doc.recommendation || analysis.recommendation || '',
          raw: doc
        };

        if (onUploadComplete) {
          onUploadComplete(newDoc);
        }

        setTimeout(() => {
          setUploadSuccess(false);
          setUploadProgress(0);
        }, 3000);
      } else {
        alert(data.message || 'Upload failed');
        setUploading(false);
      }
    } catch (err) {
      console.error('Upload Error:', err);
      alert('Upload failed: ' + err.message);
      setUploading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#1B2423] border border-[#E5E1D8] dark:border-[#283735] rounded-2xl p-5 shadow-sm transition-all duration-200">
      {/* Header */}
      <div className="mb-4">
        <h2 className="text-base font-bold text-[#202B2A] dark:text-[#F4F2ED]">
          Quick Document Upload
        </h2>
        <p className="text-xs text-[#68736E] dark:text-[#9AA7A3] mt-0.5">
          Scan single educational marksheets, transcripts, and certificates
        </p>
      </div>

      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept=".pdf,.jpg,.jpeg,.png"
        className="hidden"
      />

      {/* Drop Zone Box */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !uploading && fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 ${
          isDragging
            ? 'border-[#247A68] bg-[#247A68]/10 scale-[1.01]'
            : 'border-[#E5E1D8] dark:border-[#283735] bg-[#F4F2ED]/60 dark:bg-[#121817]/60 hover:border-[#247A68] hover:bg-[#247A68]/5'
        }`}
      >
        {uploading ? (
          <div className="space-y-3 py-2">
            <Loader2 className="w-8 h-8 text-[#247A68] dark:text-[#2D937E] animate-spin mx-auto" />
            <p className="text-xs font-bold text-[#202B2A] dark:text-[#F4F2ED]">
              Analyzing Document Tamper Vectors...
            </p>
            <div className="w-full h-2 bg-[#E5E1D8] dark:bg-[#283735] rounded-full overflow-hidden max-w-xs mx-auto">
              <div
                className="h-full bg-[#247A68] transition-all duration-200 rounded-full"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          </div>
        ) : uploadSuccess ? (
          <div className="space-y-2 py-2">
            <CheckCircle2 className="w-8 h-8 text-[#788C72] mx-auto animate-bounce" />
            <p className="text-xs font-bold text-[#788C72] dark:text-[#8DA386]">
              Inspection Complete & Logged!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Upload Icon Badge */}
            <div className="w-11 h-11 rounded-2xl bg-[#247A68]/15 text-[#247A68] dark:text-[#2D937E] flex items-center justify-center mx-auto shadow-sm">
              <UploadCloud className="w-5 h-5" />
            </div>

            {/* Text Prompts */}
            <div>
              <h4 className="text-sm font-bold text-[#202B2A] dark:text-[#F4F2ED]">
                Drop mark sheets or certificates here
              </h4>
              <p className="text-xs text-[#68736E] dark:text-[#9AA7A3] mt-1">
                PDF, JPG, PNG &middot; Instant Forensic Verification
              </p>
            </div>

            {/* Browse Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="inline-flex items-center gap-2 bg-[#247A68] hover:bg-[#1D6455] text-white font-bold text-xs px-4 py-2 rounded-xl shadow-sm transition-colors cursor-pointer"
            >
              <FileCheck className="w-3.5 h-3.5" />
              <span>Browse Files</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
