import React, { useEffect, useRef } from 'react';
import { FileText, Plus, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';
import { gsap } from 'gsap';

export default function MetricsOverview({ onOpenUpload, stats, username = 'Researcher', isLoading = false }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      const cards = containerRef.current.querySelectorAll('.gsap-metric-card');
      gsap.fromTo(
        cards,
        { opacity: 0, y: 30, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out' }
      );
    }
  }, []);

  const total = stats?.totalAnalyzed ?? stats?.total ?? 0;
  const authentic = stats?.likelyAuthentic ?? stats?.authentic ?? 0;
  const suspicious = stats?.suspicious ?? 0;
  const tampered = stats?.potentiallyTampered ?? stats?.tampered ?? 0;

  const pctAuthentic = stats?.percentages?.likelyAuthentic ?? (total > 0 ? Number(((authentic / total) * 100).toFixed(1)) : 0);
  const pctSuspicious = stats?.percentages?.suspicious ?? (total > 0 ? Number(((suspicious / total) * 100).toFixed(1)) : 0);
  const pctTampered = stats?.percentages?.potentiallyTampered ?? (total > 0 ? Number(((tampered / total) * 100).toFixed(1)) : 0);

  const metrics = [
    {
      title: 'TOTAL ANALYZED',
      value: total,
      subtext: 'Distinct documents analyzed',
      footer: 'Completed assessments',
      footerStyle: 'text-[#68736E] dark:text-[#9AA7A3] font-mono',
      valueColor: 'text-[#202B2A] dark:text-[#F4F2ED]',
      badge: null,
      icon: FileText,
      iconBg: 'bg-[#247A68]/15 text-[#247A68] dark:text-[#2D937E]'
    },
    {
      title: 'LIKELY AUTHENTIC',
      value: authentic,
      subtext: 'Low risk documents',
      footer: 'Baseline integrity confirmed',
      footerStyle: 'text-[#788C72] dark:text-[#8DA386] font-mono',
      valueColor: 'text-[#788C72] dark:text-[#8DA386]',
      badge: `• ${pctAuthentic}%`,
      badgeStyle: 'bg-[#788C72]/15 text-[#788C72] dark:text-[#8DA386] border border-[#788C72]/30',
      icon: CheckCircle2,
      iconBg: 'bg-[#788C72]/15 text-[#788C72] dark:text-[#8DA386]'
    },
    {
      title: 'SUSPICIOUS',
      value: suspicious,
      subtext: 'Requires review',
      footer: 'Potential visual anomalies',
      footerStyle: 'text-[#D6A34A] font-mono',
      valueColor: 'text-[#D6A34A]',
      badge: `• ${pctSuspicious}%`,
      badgeStyle: 'bg-[#D6A34A]/15 text-[#D6A34A] border border-[#D6A34A]/30',
      icon: AlertTriangle,
      iconBg: 'bg-[#D6A34A]/15 text-[#D6A34A]'
    },
    {
      title: 'POTENTIALLY TAMPERED',
      value: tampered,
      subtext: 'High risk documents',
      footer: 'Flagged for inspection',
      footerStyle: 'text-[#D97757] font-mono',
      valueColor: 'text-[#D97757]',
      badge: `• ${pctTampered}%`,
      badgeStyle: 'bg-[#D97757]/15 text-[#D97757] border border-[#D97757]/30',
      icon: ShieldAlert,
      iconBg: 'bg-[#D97757]/15 text-[#D97757]'
    }
  ];

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202B2A] dark:text-[#F4F2ED] tracking-tight">
            Welcome back, {username}
          </h1>
          <p className="text-sm font-medium text-[#68736E] dark:text-[#9AA7A3] mt-1">
            AI-Powered Document Tampering Detection System
          </p>
        </div>

        <button
          onClick={onOpenUpload}
          className="inline-flex items-center justify-center gap-2 bg-[#247A68] hover:bg-[#1D6455] active:bg-[#195346] text-white font-bold px-5 py-2.5 rounded-xl shadow-md shadow-[#247A68]/20 transition-all duration-150 group shrink-0 cursor-pointer"
        >
          <div className="w-5 h-5 rounded border border-white/40 flex items-center justify-center">
            <Plus className="w-3.5 h-3.5 text-white group-hover:rotate-90 transition-transform duration-200" />
          </div>
          <span className="text-sm">+ Analyze New Document</span>
        </button>
      </div>

      {/* 4 Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className="gsap-metric-card bg-white dark:bg-[#1B2423] border border-[#E5E1D8] dark:border-[#283735] rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-bold tracking-wider text-[#68736E] dark:text-[#9AA7A3] uppercase">
                    {card.title}
                  </span>
                  {card.badge ? (
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${card.badgeStyle}`}>
                      {card.badge}
                    </span>
                  ) : (
                    <div className={`p-1.5 rounded-lg ${card.iconBg}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                  )}
                </div>

                <div className="mt-1">
                  <span className={`text-4xl font-extrabold tracking-tight ${card.valueColor}`}>
                    {card.value}
                  </span>
                  <p className="text-xs font-medium text-[#68736E] dark:text-[#9AA7A3] mt-1">
                    {card.subtext}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E5E1D8] dark:border-[#283735]">
                <span className={`text-xs ${card.footerStyle}`}>
                  {card.footer}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
