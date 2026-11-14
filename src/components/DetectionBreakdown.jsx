import React from 'react';
import { PieChart } from 'lucide-react';

export default function DetectionBreakdown({ stats }) {
  const total = stats?.totalAnalyzed ?? stats?.total ?? 0;
  const authentic = stats?.likelyAuthentic ?? stats?.authentic ?? 0;
  const suspicious = stats?.suspicious ?? 0;
  const tampered = stats?.potentiallyTampered ?? stats?.tampered ?? 0;

  // Dynamic percentages (matching the 4 statistic cards exactly)
  const pAuth = stats?.percentages?.likelyAuthentic ?? (total > 0 ? Number(((authentic / total) * 100).toFixed(1)) : 0);
  const pSusp = stats?.percentages?.suspicious ?? (total > 0 ? Number(((suspicious / total) * 100).toFixed(1)) : 0);
  const pTamp = stats?.percentages?.potentiallyTampered ?? (total > 0 ? Number(((tampered / total) * 100).toFixed(1)) : 0);

  // SVG Donut calculations
  const size = 180;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const authStroke = total > 0 ? (pAuth / 100) * circumference : 0;
  const suspStroke = total > 0 ? (pSusp / 100) * circumference : 0;
  const tampStroke = total > 0 ? (pTamp / 100) * circumference : 0;

  // Offsets for cumulative segments (clockwise start from top -90deg)
  const authOffset = 0;
  const suspOffset = -authStroke;
  const tampOffset = -(authStroke + suspStroke);

  return (
    <div className="bg-white dark:bg-[#1B2423] border border-[#E5E1D8] dark:border-[#283735] rounded-2xl p-5 shadow-sm transition-all duration-200">
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 className="text-base font-bold text-[#202B2A] dark:text-[#F4F2ED]">
          Detection Breakdown
        </h2>
        <div className="p-1.5 rounded-lg bg-[#247A68]/15 text-[#247A68] dark:text-[#2D937E]">
          <PieChart className="w-4 h-4" />
        </div>
      </div>

      {/* Donut Chart Visualizer */}
      <div className="relative flex items-center justify-center my-4">
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background circle track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="transparent"
            className="text-[#E5E1D8] dark:text-[#283735]"
          />

          {/* Authentic (Sage Green) */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#788C72"
            strokeWidth={strokeWidth}
            strokeDasharray={`${authStroke} ${circumference - authStroke}`}
            strokeDashoffset={authOffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-500 hover:opacity-85 cursor-pointer"
          />

          {/* Suspicious (Amber) */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#D6A34A"
            strokeWidth={strokeWidth}
            strokeDasharray={`${suspStroke} ${circumference - suspStroke}`}
            strokeDashoffset={suspOffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-500 hover:opacity-85 cursor-pointer"
          />

          {/* Tampered (Terracotta) */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#D97757"
            strokeWidth={strokeWidth}
            strokeDasharray={`${tampStroke} ${circumference - tampStroke}`}
            strokeDashoffset={tampOffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-500 hover:opacity-85 cursor-pointer"
          />
        </svg>

        {/* Center Label inside Donut */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-extrabold text-[#202B2A] dark:text-[#F4F2ED] tracking-tight leading-none">
            {total}
          </span>
          <span className="text-[10px] font-mono tracking-widest text-[#68736E] dark:text-[#9AA7A3] uppercase mt-1">
            DOCUMENTS
          </span>
        </div>
      </div>

      {/* Legend Breakdown List */}
      <div className="space-y-2.5 pt-3 border-t border-[#E5E1D8] dark:border-[#283735] text-xs">
        <div className="flex items-center justify-between font-medium">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#788C72]"></span>
            <span className="text-[#202B2A] dark:text-[#F4F2ED]">Likely Authentic</span>
          </div>
          <span className="font-mono font-bold text-[#202B2A] dark:text-[#F4F2ED]">
            {pAuth}% <span className="text-[#68736E] dark:text-[#9AA7A3] font-normal">({authentic} docs)</span>
          </span>
        </div>

        <div className="flex items-center justify-between font-medium">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D6A34A]"></span>
            <span className="text-[#202B2A] dark:text-[#F4F2ED]">Suspicious</span>
          </div>
          <span className="font-mono font-bold text-[#202B2A] dark:text-[#F4F2ED]">
            {pSusp}% <span className="text-[#68736E] dark:text-[#9AA7A3] font-normal">({suspicious} docs)</span>
          </span>
        </div>

        <div className="flex items-center justify-between font-medium">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D97757]"></span>
            <span className="text-[#202B2A] dark:text-[#F4F2ED]">Potentially Tampered</span>
          </div>
          <span className="font-mono font-bold text-[#202B2A] dark:text-[#F4F2ED]">
            {pTamp}% <span className="text-[#68736E] dark:text-[#9AA7A3] font-normal">({tampered} docs)</span>
          </span>
        </div>
      </div>
    </div>
  );
}
