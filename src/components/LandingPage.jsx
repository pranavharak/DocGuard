import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ShieldCheck,
  ScanEye,
  FileCheck,
  FileSpreadsheet,
  FileText,
  Lock,
  Layers,
  ArrowRight,
  ChevronRight,
  Sparkles,
  Award,
  AlertTriangle,
  Download,
  Menu,
  X,
  Sun,
  Moon,
  ShieldAlert,
  GraduationCap,
  CheckCircle2,
  Cpu,
  Eye,
  FileCode,
  Check,
  FileSearch,
  FileSignature
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export default function LandingPage({
  onNavigateSignIn,
  onNavigateSignUp,
  isDarkMode,
  setIsDarkMode
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeStoryStage, setActiveStoryStage] = useState(0);

  // GSAP animation refs
  const heroRef = useRef(null);
  const storyContainerRef = useRef(null);
  const storyDocRef = useRef(null);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Scroll storytelling stages data
  const storyStages = [
    {
      id: 'intake',
      stepNumber: '01',
      badge: 'Document Intake & Cryptographic Registration',
      title: 'Every digital credential enters as an unverified artifact.',
      description:
        'When an educational certificate or transcript is uploaded, DocGuard AI immediately computes its SHA-256 cryptographic digest, identifies the container structure, and prepares multi-resolution visual and metadata layers for deep inspection.',
      focusHighlight: 'intake',
      stats: 'SHA-256 Digest Computed'
    },
    {
      id: 'scan',
      stepNumber: '02',
      badge: 'Multi-Spectral Laser Surface Scan',
      title: 'Sub-pixel scanning inspects surface frequency variations.',
      description:
        'Our optical analysis engine traverses the entire canvas, analyzing localized JPEG compression artifacts, pixel grid irregularities, and resampling boundaries that are invisible to human inspection.',
      focusHighlight: 'scanning',
      stats: 'Cross-Band Frequency Analysis'
    },
    {
      id: 'tamper',
      stepNumber: '03',
      badge: 'Localized Anomaly Flagging',
      title: 'Discontinuities in font, tone, and noise are isolated.',
      description:
        'When marks, grades, or names are digitally edited or spliced, the pixel noise signature differs from the original certificate substrate. DocGuard AI flags these coordinate clusters with precision bounding zones.',
      focusHighlight: 'tamper',
      stats: 'Pixel Discontinuity Flagged'
    },
    {
      id: 'ocr',
      stepNumber: '04',
      badge: 'Typography & Optical Character Verification',
      title: 'OCR tokens are examined for baseline and kerning integrity.',
      description:
        'Every character glyph is matched against expected institutional typesetting. Mismatched font weights, skewed baseline vectors, and uneven character kerning are mapped directly onto the document canvas.',
      focusHighlight: 'ocr',
      stats: 'Baseline Consistency Checked'
    },
    {
      id: 'synthesis',
      stepNumber: '05',
      badge: 'Forensic Synthesis & Integrity Verdict',
      title: 'Multi-layer findings synthesize into an explainable assessment.',
      description:
        'Rather than delivering an opaque black-box claim, DocGuard AI compiles an audit summary highlighting the visual anomalies, typographic flags, and metadata revision history for academic evaluators.',
      focusHighlight: 'synthesis',
      stats: 'Calibrated Audit Summary'
    }
  ];

  // GSAP ScrollTrigger setup for scroll-based storytelling
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Hero entrance animation
      gsap.fromTo(
        '.hero-stagger',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out'
        }
      );

      // Storytelling pinned scroll
      if (storyContainerRef.current) {
        ScrollTrigger.create({
          trigger: storyContainerRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
          onUpdate: (self) => {
            const progress = self.progress;
            const newIndex = Math.min(
              storyStages.length - 1,
              Math.floor(progress * storyStages.length)
            );
            setActiveStoryStage(newIndex);
          }
        });
      }

      // Feature cards stagger reveal
      gsap.utils.toArray('.scroll-reveal').forEach((elem) => {
        gsap.fromTo(
          elem,
          { opacity: 0, y: 25 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: elem,
              start: 'top 85%',
              toggleActions: 'play none none none'
            }
          }
        );
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F3EA] dark:bg-[#15101E] text-[#292238] dark:text-[#F7F3EA] font-sans transition-colors duration-200 selection:bg-[#167C70] selection:text-white">
      
      {/* ─── 1. NAVIGATION BAR ────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-[#F7F3EA]/90 dark:bg-[#15101E]/90 backdrop-blur-md border-b border-[#E6DFD1] dark:border-[#312845] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Brand Logo */}
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <div className="w-10 h-10 rounded-xl bg-[#167C70] text-white flex items-center justify-center shadow-md shadow-[#167C70]/20 transition-transform duration-200 group-hover:scale-105">
              <ShieldCheck className="w-5.5 h-5.5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-lg font-semibold tracking-tight text-[#292238] dark:text-[#F7F3EA] block leading-none">
                DocGuard <span className="text-[#167C70] dark:text-[#1DB09F]">AI</span>
              </span>
              <span className="text-[10px] uppercase font-medium tracking-widest text-[#77736F] dark:text-[#A6A0B2] block mt-1">
                Document Verification
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-7 text-xs font-medium tracking-wide text-[#77736F] dark:text-[#A6A0B2]">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="hover:text-[#167C70] dark:hover:text-[#1DB09F] transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection('storytelling-experience')}
              className="hover:text-[#167C70] dark:hover:text-[#1DB09F] transition-colors cursor-pointer text-[#167C70] dark:text-[#1DB09F] flex items-center gap-1.5"
            >
              <span>Experience</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#F07860] animate-pulse"></span>
            </button>
            <button
              onClick={() => scrollToSection('visual-tampering')}
              className="hover:text-[#167C70] dark:hover:text-[#1DB09F] transition-colors cursor-pointer"
            >
              Visual Tampering
            </button>
            <button
              onClick={() => scrollToSection('ocr-analysis')}
              className="hover:text-[#167C70] dark:hover:text-[#1DB09F] transition-colors cursor-pointer"
            >
              OCR Analysis
            </button>
            <button
              onClick={() => scrollToSection('metadata-inspection')}
              className="hover:text-[#167C70] dark:hover:text-[#1DB09F] transition-colors cursor-pointer"
            >
              Metadata
            </button>
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#167C70] dark:hover:text-[#1DB09F] transition-colors cursor-pointer"
            >
              Workflow
            </button>
            <button
              onClick={() => scrollToSection('pdf-reporting')}
              className="hover:text-[#167C70] dark:hover:text-[#1DB09F] transition-colors cursor-pointer"
            >
              Reports
            </button>
            <button
              onClick={() => scrollToSection('about')}
              className="hover:text-[#167C70] dark:hover:text-[#1DB09F] transition-colors cursor-pointer"
            >
              About
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-xl text-[#77736F] dark:text-[#A6A0B2] hover:text-[#292238] dark:hover:text-[#F7F3EA] hover:bg-[#E6DFD1]/50 dark:hover:bg-[#1F192E] transition-colors cursor-pointer"
              title={isDarkMode ? 'Switch to Warm Cream Mode' : 'Switch to Obsidian Plum Mode'}
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#292238]" />}
            </button>

            {/* Sign In */}
            <button
              onClick={onNavigateSignIn}
              className="px-4 py-2 text-xs font-medium tracking-wide text-[#292238] dark:text-[#F7F3EA] hover:text-[#167C70] dark:hover:text-[#1DB09F] transition-colors cursor-pointer"
            >
              Sign In
            </button>

            {/* Get Started Button (Emerald Teal) */}
            <button
              onClick={onNavigateSignUp}
              className="px-4.5 py-2.5 rounded-xl bg-[#167C70] hover:bg-[#126359] text-white text-xs font-medium tracking-wide shadow-md shadow-[#167C70]/20 transition-all duration-150 cursor-pointer flex items-center gap-1.5 group"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-xl text-[#77736F] dark:text-[#A6A0B2] hover:bg-[#E6DFD1]/60 dark:hover:bg-[#1F192E]"
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#292238]" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-[#292238] dark:text-[#F7F3EA] hover:bg-[#E6DFD1]/60 dark:hover:bg-[#1F192E]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E6DFD1] dark:border-[#312845] bg-[#F7F3EA] dark:bg-[#15101E] px-4 pt-4 pb-6 space-y-3 shadow-xl">
            <button
              onClick={() => scrollToSection('storytelling-experience')}
              className="block w-full text-left py-2 text-sm font-medium text-[#167C70] dark:text-[#1DB09F]"
            >
              Storytelling Experience
            </button>
            <button
              onClick={() => scrollToSection('visual-tampering')}
              className="block w-full text-left py-2 text-sm font-medium text-[#77736F] dark:text-[#A6A0B2]"
            >
              Visual Tampering Detection
            </button>
            <button
              onClick={() => scrollToSection('ocr-analysis')}
              className="block w-full text-left py-2 text-sm font-medium text-[#77736F] dark:text-[#A6A0B2]"
            >
              OCR Character Analysis
            </button>
            <button
              onClick={() => scrollToSection('metadata-inspection')}
              className="block w-full text-left py-2 text-sm font-medium text-[#77736F] dark:text-[#A6A0B2]"
            >
              Metadata Forensics
            </button>
            <button
              onClick={() => scrollToSection('risk-assessment')}
              className="block w-full text-left py-2 text-sm font-medium text-[#77736F] dark:text-[#A6A0B2]"
            >
              Forensic Risk Scoring
            </button>
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="block w-full text-left py-2 text-sm font-medium text-[#77736F] dark:text-[#A6A0B2]"
            >
              How It Works
            </button>
            <button
              onClick={() => scrollToSection('pdf-reporting')}
              className="block w-full text-left py-2 text-sm font-medium text-[#77736F] dark:text-[#A6A0B2]"
            >
              Forensic PDF Reports
            </button>
            <button
              onClick={() => scrollToSection('about')}
              className="block w-full text-left py-2 text-sm font-medium text-[#77736F] dark:text-[#A6A0B2]"
            >
              About DocGuard AI
            </button>

            <div className="pt-3 border-t border-[#E6DFD1] dark:border-[#312845] flex flex-col gap-2.5">
              <button
                onClick={onNavigateSignIn}
                className="w-full py-2.5 rounded-xl border border-[#E6DFD1] dark:border-[#312845] text-xs font-medium tracking-wide text-[#292238] dark:text-[#F7F3EA] text-center"
              >
                Sign In
              </button>
              <button
                onClick={onNavigateSignUp}
                className="w-full py-2.5 rounded-xl bg-[#167C70] hover:bg-[#126359] text-white text-xs font-medium tracking-wide shadow-sm text-center flex items-center justify-center gap-2"
              >
                <span>Get Started</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ─── 2. HERO SECTION ───────────────────────────────────────────── */}
      <section ref={heroRef} id="home" className="relative pt-16 pb-20 sm:pt-24 sm:pb-32 overflow-hidden">
        {/* Subtle decorative background gradient */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-tr from-[#167C70]/10 via-[#B8A7D9]/15 to-[#F07860]/10 rounded-full blur-3xl pointer-events-none -z-10"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          {/* Editorial Category Pill */}
          <div className="hero-stagger inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E6DFD1]/70 dark:bg-[#1F192E] border border-[#E6DFD1] dark:border-[#312845] mb-8 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#167C70] dark:bg-[#1DB09F] animate-pulse"></span>
            <span className="text-[11px] font-medium uppercase tracking-widest text-[#77736F] dark:text-[#A6A0B2]">
              Digital Document Tampering Forensics
            </span>
          </div>

          {/* Exact Required Headline (Refined Typography) */}
          <h1 className="hero-stagger text-4xl sm:text-6xl lg:text-7xl font-medium sm:font-semibold tracking-tight text-[#292238] dark:text-[#F7F3EA] leading-[1.1] max-w-4xl mx-auto">
            Trust Every Document. <br />
            <span className="bg-gradient-to-r from-[#167C70] via-[#F07860] to-[#B8A7D9] bg-clip-text text-transparent">
              Verify Every Detail.
            </span>
          </h1>

          {/* Exact Required Supporting Text */}
          <p className="hero-stagger mt-6 text-base sm:text-lg text-[#77736F] dark:text-[#A6A0B2] max-w-2xl mx-auto leading-relaxed font-normal">
            Discover a smarter way to examine digital documents using AI-based visual analysis, OCR, and metadata inspection.
          </p>

          {/* Action Buttons */}
          <div className="hero-stagger mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onNavigateSignUp}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#167C70] hover:bg-[#126359] text-white text-sm font-medium tracking-wide shadow-lg shadow-[#167C70]/25 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2.5 group"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>

            <button
              onClick={() => scrollToSection('storytelling-experience')}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl border border-[#E6DFD1] dark:border-[#312845] bg-[#FFFFFF] dark:bg-[#1F192E] hover:bg-[#E6DFD1]/30 dark:hover:bg-[#251E38] text-[#292238] dark:text-[#F7F3EA] text-sm font-medium tracking-wide transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Explore Features</span>
              <ChevronRight className="w-4 h-4 text-[#77736F] dark:text-[#A6A0B2]" />
            </button>
          </div>

          {/* Editorial Highlights Row */}
          <div className="hero-stagger mt-16 pt-10 border-t border-[#E6DFD1]/70 dark:border-[#312845] max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-left">
            <div className="space-y-1">
              <span className="text-[10px] font-medium uppercase tracking-wider text-[#77736F] dark:text-[#A6A0B2]">Visual Forensics</span>
              <p className="text-sm font-medium text-[#292238] dark:text-[#F7F3EA]">Pixel & ELA Analysis</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-medium uppercase tracking-wider text-[#77736F] dark:text-[#A6A0B2]">Typographic Engine</span>
              <p className="text-sm font-medium text-[#292238] dark:text-[#F7F3EA]">OCR Baseline Auditing</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-medium uppercase tracking-wider text-[#77736F] dark:text-[#A6A0B2]">File Structure</span>
              <p className="text-sm font-medium text-[#292238] dark:text-[#F7F3EA]">PDF Metadata Trees</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-medium uppercase tracking-wider text-[#77736F] dark:text-[#A6A0B2]">Audit Output</span>
              <p className="text-sm font-medium text-[#292238] dark:text-[#F7F3EA]">Verified PDF Reports</p>
            </div>
          </div>

        </div>
      </section>

      {/* ─── 3. SCROLL-BASED DOCUMENT SCANNING STORYTELLING EXPERIENCE ─── */}
      <section
        ref={storyContainerRef}
        id="storytelling-experience"
        className="relative bg-[#292238] text-[#F7F3EA] py-20 lg:py-28 overflow-hidden transition-colors"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(22,124,112,0.15),transparent_60%)] pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[radial-gradient(circle_at_bottom_right,rgba(240,120,96,0.12),transparent_70%)] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Section Headline */}
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1F192E] border border-[#312845] mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#D8A642]" />
              <span className="text-[10px] font-medium uppercase tracking-widest text-[#B8A7D9]">
                Interactive Scroll Storytelling
              </span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-medium sm:font-semibold tracking-tight leading-tight">
              Every Document Has a Story. <br />
              <span className="text-[#1DB09F]">We Help You Verify It.</span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#A6A0B2] max-w-xl mx-auto leading-relaxed font-normal">
              Follow how an educational transcript moves through our multi-phase forensic pipeline — from raw file intake to localized tampering discovery.
            </p>
          </div>

          {/* Interactive Progress Bar & Quick Phase Tabs */}
          <div className="mb-12 flex items-center justify-center gap-2 flex-wrap">
            {storyStages.map((stage, idx) => (
              <button
                key={stage.id}
                onClick={() => setActiveStoryStage(idx)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center gap-2 ${
                  activeStoryStage === idx
                    ? 'bg-[#167C70] text-white shadow-md shadow-[#167C70]/30 scale-105'
                    : 'bg-[#1F192E] text-[#A6A0B2] hover:text-white border border-[#312845]'
                }`}
              >
                <span className="text-[10px] opacity-75">{stage.stepNumber}</span>
                <span>{stage.badge.split(' ')[0]}</span>
              </button>
            ))}
          </div>

          {/* Two-Column Interactive Stage Display */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Storytelling Narrative Panel (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Active Step Indicator Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#167C70]/20 border border-[#167C70]/40 text-[#1DB09F] text-xs font-mono font-medium">
                <span>STAGE {storyStages[activeStoryStage].stepNumber} OF 05</span>
                <span>•</span>
                <span>{storyStages[activeStoryStage].stats}</span>
              </div>

              {/* Step Title */}
              <h3 className="text-2xl sm:text-3xl font-medium sm:font-semibold tracking-tight text-white leading-snug">
                {storyStages[activeStoryStage].title}
              </h3>

              {/* Step Description */}
              <p className="text-sm text-[#A6A0B2] leading-relaxed font-normal">
                {storyStages[activeStoryStage].description}
              </p>

              {/* Stage Specific Forensic Indicators */}
              <div className="p-4 rounded-xl bg-[#1F192E] border border-[#312845] space-y-3">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-[#312845]">
                  <span className="text-[#A6A0B2]">Active Forensic Filter</span>
                  <span className="font-mono font-medium text-[#F07860]">
                    {activeStoryStage === 0 && 'File Ingestion & Cryptography'}
                    {activeStoryStage === 1 && 'Sub-Pixel Frequency Scanner'}
                    {activeStoryStage === 2 && 'JPEG Compression Discontinuity'}
                    {activeStoryStage === 3 && 'OCR Glyph & Baseline Alignment'}
                    {activeStoryStage === 4 && 'Multi-Layer Synthesis'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#A6A0B2]">Pipeline Target</span>
                  <span className="font-mono text-[#8AA58B]">
                    Academic Transcript / Marksheet
                  </span>
                </div>
              </div>

              {/* Next/Prev Navigation Buttons */}
              <div className="pt-2 flex items-center gap-3">
                <button
                  disabled={activeStoryStage === 0}
                  onClick={() => setActiveStoryStage((prev) => Math.max(0, prev - 1))}
                  className="px-4 py-2 rounded-xl border border-[#312845] text-xs font-medium tracking-wide text-[#A6A0B2] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  Previous Phase
                </button>
                <button
                  disabled={activeStoryStage === storyStages.length - 1}
                  onClick={() => setActiveStoryStage((prev) => Math.min(storyStages.length - 1, prev + 1))}
                  className="px-4 py-2 rounded-xl bg-[#167C70] hover:bg-[#126359] text-white text-xs font-medium tracking-wide disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center gap-1.5"
                >
                  <span>Next Phase</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>

            {/* Right Stylized Document Illustration (7 cols) */}
            <div className="lg:col-span-7">
              <div
                ref={storyDocRef}
                className="relative rounded-2xl bg-[#1F192E] p-4 sm:p-7 border border-[#312845] shadow-2xl transition-all duration-300"
              >
                
                {/* Document Canvas Illustration */}
                <div className="relative rounded-xl bg-[#F7F3EA] text-[#292238] p-6 sm:p-8 shadow-inner border border-[#E6DFD1] overflow-hidden">
                  
                  {/* Subtle Guilloche Watermark Texture Background */}
                  <div className="absolute inset-0 opacity-[0.035] bg-[radial-gradient(#292238_1px,transparent_1px)] [background-size:12px_12px] pointer-events-none"></div>

                  {/* Laser Scanning Line Animation */}
                  {(activeStoryStage === 1 || activeStoryStage === 2) && (
                    <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#F07860] to-transparent animate-vertical-scan shadow-[0_0_12px_#F07860] z-20 pointer-events-none"></div>
                  )}

                  {/* Stylized Document Header */}
                  <div className="text-center pb-4 border-b-2 border-[#292238]/15 relative">
                    <div className="w-10 h-10 mx-auto rounded-full border-2 border-[#167C70] flex items-center justify-center mb-2">
                      <GraduationCap className="w-5 h-5 text-[#167C70]" />
                    </div>
                    <h4 className="text-sm sm:text-base font-semibold uppercase tracking-widest text-[#292238]">
                      Institute of Advanced Studies
                    </h4>
                    <p className="text-[10px] sm:text-xs text-[#77736F] tracking-wide mt-0.5">
                      Official Consolidated Academic Transcript of Records
                    </p>
                  </div>

                  {/* Student & Credential Details Grid */}
                  <div className="my-4 grid grid-cols-2 gap-3 text-[11px] border-b border-[#292238]/10 pb-4">
                    <div>
                      <span className="text-[#77736F] block text-[9px] uppercase font-medium tracking-wider">Candidate</span>
                      <span className="font-semibold text-[#292238]">Jane Doe, B.Sc.</span>
                    </div>
                    <div>
                      <span className="text-[#77736F] block text-[9px] uppercase font-medium tracking-wider">Registration Number</span>
                      <span className="font-mono font-medium text-[#292238]">REG-2023-CS-9182</span>
                    </div>
                    <div>
                      <span className="text-[#77736F] block text-[9px] uppercase font-medium tracking-wider">Program</span>
                      <span className="font-medium text-[#292238]">Computer Science & Engineering</span>
                    </div>
                    <div>
                      <span className="text-[#77736F] block text-[9px] uppercase font-medium tracking-wider">Conferral Year</span>
                      <span className="font-mono text-[#292238]">2025 Regular Session</span>
                    </div>
                  </div>

                  {/* Academic Subjects Table */}
                  <div className="text-[11px] space-y-1.5">
                    <div className="grid grid-cols-12 font-medium uppercase text-[9px] tracking-wider text-[#77736F] pb-1 border-b border-[#292238]/10">
                      <span className="col-span-8">Course Curriculum</span>
                      <span className="col-span-2 text-center">Credits</span>
                      <span className="col-span-2 text-right">Grade</span>
                    </div>

                    {/* Row 1 */}
                    <div className="grid grid-cols-12 py-1 items-center">
                      <span className="col-span-8 font-normal">Distributed Systems Architecture</span>
                      <span className="col-span-2 text-center text-[#77736F]">4.0</span>
                      <span className="col-span-2 text-right font-mono font-medium">A (88)</span>
                    </div>

                    {/* Row 2: Target Tampered Row */}
                    <div className={`grid grid-cols-12 py-1.5 px-2 rounded-lg items-center transition-all duration-300 relative ${
                      activeStoryStage >= 2
                        ? 'bg-[#F07860]/15 ring-2 ring-[#F07860] shadow-sm'
                        : 'bg-transparent'
                    }`}>
                      <span className="col-span-8 font-medium text-[#292238] flex items-center gap-1.5">
                        <span>Advanced Neural Engineering</span>
                        {activeStoryStage >= 2 && (
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#F07860] text-white font-medium">
                            MODIFIED
                          </span>
                        )}
                      </span>
                      <span className="col-span-2 text-center text-[#77736F]">4.0</span>
                      <span className={`col-span-2 text-right font-mono font-semibold ${
                        activeStoryStage >= 2 ? 'text-[#F07860] text-xs' : 'text-[#292238]'
                      }`}>
                        A+ (97)
                      </span>

                      {/* OCR Bounding Boxes Visualizer */}
                      {activeStoryStage === 3 && (
                        <div className="absolute -top-6 right-2 bg-[#D8A642] text-[#292238] px-2 py-0.5 rounded text-[9px] font-mono font-medium shadow-md flex items-center gap-1 animate-pulse">
                          <Eye className="w-3 h-3" />
                          <span>Font Weight Discrepancy (420 vs 300)</span>
                        </div>
                      )}
                    </div>

                    {/* Row 3 */}
                    <div className="grid grid-cols-12 py-1 items-center">
                      <span className="col-span-8 font-normal">Applied Cryptography & Security</span>
                      <span className="col-span-2 text-center text-[#77736F]">3.5</span>
                      <span className="col-span-2 text-right font-mono font-medium">B+ (78)</span>
                    </div>

                    {/* Row 4 */}
                    <div className="grid grid-cols-12 py-1 items-center">
                      <span className="col-span-8 font-normal">Database Systems & Mining</span>
                      <span className="col-span-2 text-center text-[#77736F]">4.0</span>
                      <span className="col-span-2 text-right font-mono font-medium">A (85)</span>
                    </div>
                  </div>

                  {/* Document Footer Verification Seal */}
                  <div className="mt-5 pt-3 border-t border-[#292238]/10 flex items-center justify-between text-[10px]">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-[#167C70]/15 text-[#167C70] flex items-center justify-center font-medium">
                        ✓
                      </div>
                      <span className="text-[#77736F]">Institutional Seal Affixed</span>
                    </div>
                    <span className="font-mono text-[#77736F]">SHA256: 4f8a...c92b</span>
                  </div>

                </div>

                {/* Floating Forensic Annotations Based on Active Stage */}
                {activeStoryStage === 0 && (
                  <div className="mt-4 p-3 rounded-xl bg-[#292238] border border-[#312845] flex items-center justify-between text-xs text-[#A6A0B2]">
                    <div className="flex items-center gap-2">
                      <FileCode className="w-4 h-4 text-[#1DB09F]" />
                      <span>Ingestion Status: Valid PDF Container</span>
                    </div>
                    <span className="font-mono text-white text-[11px]">Clean File Stream</span>
                  </div>
                )}

                {activeStoryStage === 1 && (
                  <div className="mt-4 p-3 rounded-xl bg-[#292238] border border-[#312845] flex items-center justify-between text-xs text-[#A6A0B2]">
                    <div className="flex items-center gap-2">
                      <ScanEye className="w-4 h-4 text-[#F07860] animate-spin" />
                      <span>Scanning Surface Frequencies at 600 DPI</span>
                    </div>
                    <span className="font-mono text-[#F07860] text-[11px]">Traversing Grid...</span>
                  </div>
                )}

                {activeStoryStage === 2 && (
                  <div className="mt-4 p-3 rounded-xl bg-[#292238] border border-[#F07860]/40 flex items-center justify-between text-xs text-[#F07860]">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Anomaly Isolated: Grade Coordinate (X:412, Y:610)</span>
                    </div>
                    <span className="font-mono font-medium text-white">Pixel Mismatch</span>
                  </div>
                )}

                {activeStoryStage === 3 && (
                  <div className="mt-4 p-3 rounded-xl bg-[#292238] border border-[#D8A642]/40 flex items-center justify-between text-xs text-[#D8A642]">
                    <div className="flex items-center gap-2">
                      <FileSearch className="w-4 h-4" />
                      <span>OCR Typography: Skewed Baseline Vector Detected</span>
                    </div>
                    <span className="font-mono font-medium text-white">Glyph Shift</span>
                  </div>
                )}

                {activeStoryStage === 4 && (
                  <div className="mt-4 p-3 rounded-xl bg-[#167C70]/20 border border-[#167C70]/40 flex items-center justify-between text-xs text-[#1DB09F]">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Synthesis Complete: Clear Evidence Summary Generated</span>
                    </div>
                    <span className="font-mono font-medium text-white">Audit Ready</span>
                  </div>
                )}

              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ─── 4. FEATURE STORYTELLING: VISUAL TAMPERING DETECTION ─────── */}
      <section id="visual-tampering" className="py-20 lg:py-28 bg-[#FFFFFF] dark:bg-[#1F192E] border-t border-[#E6DFD1] dark:border-[#312845] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Narrative */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F07860]/10 border border-[#F07860]/30 text-[#F07860] text-xs font-medium uppercase tracking-wider">
                <ScanEye className="w-3.5 h-3.5" />
                <span>Feature Story 01</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium sm:font-semibold tracking-tight text-[#292238] dark:text-[#F7F3EA] leading-tight">
                Visual Tampering <br />
                <span className="text-[#F07860]">Detection & Localization</span>
              </h2>
              <p className="text-sm sm:text-base text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                Digital document forgers often use copy-move cloning, content-aware fills, or image splicing to alter numbers and names. While these modifications look seamless to the naked eye, they disrupt the microscopic noise frequency of the original file.
              </p>
              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#167C70]/15 text-[#167C70] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[#292238] dark:text-[#F7F3EA]">Error Level Analysis (ELA)</h4>
                    <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] font-normal">Identifies differing compression rates across distinct document regions.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#167C70]/15 text-[#167C70] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[#292238] dark:text-[#F7F3EA]">Dual-Branch Neural Feature Extraction</h4>
                    <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] font-normal">Analyzes high-frequency edge gradients to spot spliced text boundaries.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#167C70]/15 text-[#167C70] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[#292238] dark:text-[#F7F3EA]">Localized Coordinate Heatmaps</h4>
                    <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] font-normal">Provides transparent pixel bounding boxes for institutional auditors.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Visual Illustration */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-[#F7F3EA] dark:bg-[#15101E] border border-[#E6DFD1] dark:border-[#312845] p-6 sm:p-8 relative shadow-lg">
                <div className="text-xs font-medium uppercase tracking-wider text-[#77736F] dark:text-[#A6A0B2] mb-4 flex items-center justify-between">
                  <span>Microscopic Pixel Frequency Matrix</span>
                  <span className="font-mono text-[#F07860]">Coordinate Inspection</span>
                </div>

                {/* Interactive Frequency Grid Simulation */}
                <div className="grid grid-cols-4 gap-2.5 p-4 rounded-xl bg-white dark:bg-[#1F192E] border border-[#E6DFD1] dark:border-[#312845]">
                  <div className="p-3 rounded-lg bg-[#8AA58B]/10 border border-[#8AA58B]/30 text-center">
                    <span className="block text-[10px] text-[#77736F] dark:text-[#A6A0B2]">Region A</span>
                    <span className="font-mono text-xs font-medium text-[#8AA58B]">Natural Noise</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#8AA58B]/10 border border-[#8AA58B]/30 text-center">
                    <span className="block text-[10px] text-[#77736F] dark:text-[#A6A0B2]">Region B</span>
                    <span className="font-mono text-xs font-medium text-[#8AA58B]">Natural Noise</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F07860]/20 border-2 border-dashed border-[#F07860] text-center shadow-xs">
                    <span className="block text-[10px] text-[#F07860] font-medium">Region C</span>
                    <span className="font-mono text-xs font-semibold text-[#F07860]">Artifact Shift</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#8AA58B]/10 border border-[#8AA58B]/30 text-center">
                    <span className="block text-[10px] text-[#77736F] dark:text-[#A6A0B2]">Region D</span>
                    <span className="font-mono text-xs font-medium text-[#8AA58B]">Natural Noise</span>
                  </div>
                </div>

                <div className="mt-4 p-4 rounded-xl bg-[#292238] text-white flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#F07860] animate-pulse"></div>
                    <span className="font-medium">Detected Compression Anomaly in Region C</span>
                  </div>
                  <span className="font-mono text-[#B8A7D9]">Flagged (ELA-04)</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ─── 5. FEATURE STORYTELLING: OCR-BASED TEXT ANALYSIS ─────────── */}
      <section id="ocr-analysis" className="py-20 lg:py-28 bg-[#F7F3EA] dark:bg-[#15101E] border-t border-[#E6DFD1] dark:border-[#312845] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Visual Illustration */}
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="rounded-2xl bg-white dark:bg-[#1F192E] border border-[#E6DFD1] dark:border-[#312845] p-6 sm:p-8 shadow-lg space-y-4">
                <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-[#77736F] dark:text-[#A6A0B2]">
                  <span>Optical Character Recognition & Typographic Alignment</span>
                  <span className="font-mono text-[#167C70] dark:text-[#1DB09F]">ONNX Engine</span>
                </div>

                {/* Simulated OCR Text Stream with Bounding Indicators */}
                <div className="space-y-3 font-mono text-xs">
                  <div className="p-3 rounded-lg bg-[#F7F3EA] dark:bg-[#15101E] border border-[#E6DFD1] dark:border-[#312845] flex items-center justify-between">
                    <div>
                      <span className="text-[#77736F] block text-[10px]">EXTRACTED TOKEN:</span>
                      <span className="font-medium text-[#292238] dark:text-[#F7F3EA]">"Bachelor of Science (Computer Science)"</span>
                    </div>
                    <span className="text-[#8AA58B] text-[10px] font-medium">Uniform Font</span>
                  </div>

                  <div className="p-3 rounded-lg bg-[#D8A642]/15 border-2 border-dashed border-[#D8A642] flex items-center justify-between">
                    <div>
                      <span className="text-[#D8A642] block text-[10px] font-medium">KERNING / WEIGHT DISCREPANCY:</span>
                      <span className="font-medium text-[#292238] dark:text-[#F7F3EA]">"CGPA: 3.94 / 4.00"</span>
                    </div>
                    <span className="text-[#D8A642] text-[10px] font-medium font-mono">Weight Mismatch</span>
                  </div>

                  <div className="p-3 rounded-lg bg-[#F7F3EA] dark:bg-[#15101E] border border-[#E6DFD1] dark:border-[#312845] flex items-center justify-between">
                    <div>
                      <span className="text-[#77736F] block text-[10px]">EXTRACTED TOKEN:</span>
                      <span className="font-medium text-[#292238] dark:text-[#F7F3EA]">"Date of Issue: 18 June 2025"</span>
                    </div>
                    <span className="text-[#8AA58B] text-[10px] font-medium">Uniform Font</span>
                  </div>
                </div>

                <p className="text-[11px] text-[#77736F] dark:text-[#A6A0B2] font-normal">
                  Baseline vectors verify whether inserted characters follow the horizontal typographic plane of genuine institutional records.
                </p>
              </div>
            </div>

            {/* Right Narrative */}
            <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D8A642]/15 border border-[#D8A642]/30 text-[#D8A642] text-xs font-medium uppercase tracking-wider">
                <FileText className="w-3.5 h-3.5" />
                <span>Feature Story 02</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium sm:font-semibold tracking-tight text-[#292238] dark:text-[#F7F3EA] leading-tight">
                OCR-Based <br />
                <span className="text-[#D8A642]">Text & Typography Analysis</span>
              </h2>
              <p className="text-sm sm:text-base text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                When counterfeiters edit numbers on transcripts, they rarely match the exact font weight, letter spacing, or baseline angle of the original issuing university press.
              </p>
              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#167C70]/15 text-[#167C70] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[#292238] dark:text-[#F7F3EA]">Character Token Localization</h4>
                    <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] font-normal">Every alphanumeric string is isolated and mapped to its exact bounding polygon.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#167C70]/15 text-[#167C70] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[#292238] dark:text-[#F7F3EA]">Typographic Uniformity Auditing</h4>
                    <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] font-normal">Detects synthetic font substitution inside official institutional tables.</p>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ─── 6. FEATURE STORYTELLING: METADATA INSPECTION ─────────────── */}
      <section id="metadata-inspection" className="py-20 lg:py-28 bg-[#FFFFFF] dark:bg-[#1F192E] border-t border-[#E6DFD1] dark:border-[#312845] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Narrative */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B8A7D9]/20 border border-[#B8A7D9]/40 text-[#292238] dark:text-[#B8A7D9] text-xs font-medium uppercase tracking-wider">
                <Layers className="w-3.5 h-3.5" />
                <span>Feature Story 03</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium sm:font-semibold tracking-tight text-[#292238] dark:text-[#F7F3EA] leading-tight">
                Deep PDF Metadata & <br />
                <span className="text-[#B8A7D9]">Structural Tree Auditing</span>
              </h2>
              <p className="text-sm sm:text-base text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                PDF files retain internal revision streams, XMP producer tags, and creation software signatures. DocGuard AI scans internal dictionary structures to uncover software traces, timestamp contradictions, and incremental modifications.
              </p>
              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#167C70]/15 text-[#167C70] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[#292238] dark:text-[#F7F3EA]">Producer & Authoring Signatures</h4>
                    <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] font-normal">Distinguishes genuine institutional publishing systems from desktop image editors.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#167C70]/15 text-[#167C70] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[#292238] dark:text-[#F7F3EA]">Revision Stream History</h4>
                    <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] font-normal">Uncovers appended byte offsets that indicate post-issuance file rewrites.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Visual Representation */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-[#292238] text-white p-6 sm:p-8 border border-[#312845] shadow-xl space-y-4">
                <div className="flex items-center justify-between text-xs pb-3 border-b border-[#312845]">
                  <span className="font-mono text-[#B8A7D9]">PDF Object Tree Hierarchy</span>
                  <span className="text-[10px] uppercase font-medium text-[#8AA58B] bg-[#8AA58B]/15 px-2 py-0.5 rounded">
                    Audit Stream Parsed
                  </span>
                </div>

                <div className="space-y-2.5 font-mono text-xs">
                  <div className="p-3 rounded-lg bg-[#1F192E] border border-[#312845] flex justify-between items-center">
                    <span className="text-[#A6A0B2]">Creation Date</span>
                    <span className="text-white font-medium">2024-05-14 09:22:10 UTC</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#1F192E] border border-[#312845] flex justify-between items-center">
                    <span className="text-[#A6A0B2]">Modification Date</span>
                    <span className="text-[#F07860] font-medium">2025-01-10 14:18:02 UTC [Mismatch]</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#1F192E] border border-[#312845] flex justify-between items-center">
                    <span className="text-[#A6A0B2]">Producer Tag</span>
                    <span className="text-white">Adobe PDF Library 15.0</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#1F192E] border border-[#312845] flex justify-between items-center">
                    <span className="text-[#A6A0B2]">Revision Stream Count</span>
                    <span className="text-[#D8A642] font-medium">2 Incremental Rewrites</span>
                  </div>
                </div>

                <p className="text-[11px] text-[#A6A0B2] pt-1 font-normal">
                  Illustrative representation of document properties examined during forensic metadata parsing.
                </p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ─── 7. FEATURE STORYTELLING: FORENSIC RISK ASSESSMENT ────────── */}
      <section id="risk-assessment" className="py-20 lg:py-28 bg-[#F7F3EA] dark:bg-[#15101E] border-t border-[#E6DFD1] dark:border-[#312845] transition-colors">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#167C70]/10 border border-[#167C70]/30 text-[#167C70] dark:text-[#1DB09F] text-xs font-medium uppercase tracking-wider mb-4">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Feature Story 04</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-medium sm:font-semibold tracking-tight text-[#292238] dark:text-[#F7F3EA]">
            Explainable Forensic Risk Assessment
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#77736F] dark:text-[#A6A0B2] max-w-2xl mx-auto leading-relaxed font-normal">
            DocGuard AI correlates visual pixel anomalies, typographic flags, and metadata contradictions to provide academic evaluators with transparent risk classifications rather than arbitrary guesses.
          </p>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            
            {/* Likely Authentic Card */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#1F192E] border border-[#E6DFD1] dark:border-[#312845] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#8AA58B]/15 text-[#8AA58B] flex items-center justify-center font-medium">
                ✓
              </div>
              <h3 className="text-lg font-medium text-[#292238] dark:text-[#F7F3EA]">Likely Authentic</h3>
              <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                Zero detectable compression shifts, consistent typographic baselines, and unbroken metadata creation streams.
              </p>
              <div className="pt-2 text-[11px] font-mono font-medium text-[#8AA58B]">
                Verdict: Consistent
              </div>
            </div>

            {/* Suspicious Card */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#1F192E] border border-[#E6DFD1] dark:border-[#312845] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#D8A642]/15 text-[#D8A642] flex items-center justify-center font-medium">
                !
              </div>
              <h3 className="text-lg font-medium text-[#292238] dark:text-[#F7F3EA]">Review Recommended</h3>
              <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                Isolated typographic misalignment or revision timestamp discrepancies that warrant manual verification with the issuing registrar.
              </p>
              <div className="pt-2 text-[11px] font-mono font-medium text-[#D8A642]">
                Verdict: Review Advised
              </div>
            </div>

            {/* Potentially Tampered Card */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#1F192E] border border-[#E6DFD1] dark:border-[#312845] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#F07860]/15 text-[#F07860] flex items-center justify-center font-medium">
                ✕
              </div>
              <h3 className="text-lg font-medium text-[#292238] dark:text-[#F7F3EA]">Potentially Tampered</h3>
              <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                Multiple high-confidence anomalies: spliced pixels, distinct font substitution, and conflicting authoring software signatures.
              </p>
              <div className="pt-2 text-[11px] font-mono font-medium text-[#F07860]">
                Verdict: High Discrepancy
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ─── 8. HOW DOCGUARD AI WORKS (WORKFLOW) ───────────────────────── */}
      <section id="how-it-works" className="py-20 lg:py-28 bg-[#FFFFFF] dark:bg-[#1F192E] border-t border-[#E6DFD1] dark:border-[#312845] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-medium uppercase tracking-widest text-[#167C70] dark:text-[#1DB09F]">
              Verification Workflow
            </h2>
            <p className="mt-2 text-3xl sm:text-4xl font-medium sm:font-semibold text-[#292238] dark:text-[#F7F3EA] tracking-tight">
              Four Steps from Intake to Evidence
            </p>
            <p className="mt-3 text-sm text-[#77736F] dark:text-[#A6A0B2] font-normal">
              A deterministic process engineered for admissions officers, academic registrars, and forensic evaluators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-[#F7F3EA] dark:bg-[#15101E] border border-[#E6DFD1] dark:border-[#312845] relative space-y-3">
              <span className="text-4xl font-medium text-[#E6DFD1] dark:text-[#312845] absolute top-4 right-4">
                01
              </span>
              <div className="w-10 h-10 rounded-xl bg-[#167C70]/15 text-[#167C70] flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h3 className="text-base font-medium text-[#292238] dark:text-[#F7F3EA]">
                Upload Document
              </h3>
              <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                Submit an educational record — mark sheet, degree certificate, or transcript in PDF, PNG, or JPG format.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-[#F7F3EA] dark:bg-[#15101E] border border-[#E6DFD1] dark:border-[#312845] relative space-y-3">
              <span className="text-4xl font-medium text-[#E6DFD1] dark:text-[#312845] absolute top-4 right-4">
                02
              </span>
              <div className="w-10 h-10 rounded-xl bg-[#167C70]/15 text-[#167C70] flex items-center justify-center">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-base font-medium text-[#292238] dark:text-[#F7F3EA]">
                Multi-Engine Analysis
              </h3>
              <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                The forensic pipeline processes visual layers, runs OCR text verification, and examines embedded metadata structures.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-[#F7F3EA] dark:bg-[#15101E] border border-[#E6DFD1] dark:border-[#312845] relative space-y-3">
              <span className="text-4xl font-medium text-[#E6DFD1] dark:text-[#312845] absolute top-4 right-4">
                03
              </span>
              <div className="w-10 h-10 rounded-xl bg-[#F07860]/15 text-[#F07860] flex items-center justify-center">
                <ScanEye className="w-5 h-5" />
              </div>
              <h3 className="text-base font-medium text-[#292238] dark:text-[#F7F3EA]">
                Review Findings
              </h3>
              <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                Inspect localized heatmaps, anomaly overlays, detected text discrepancies, and the overall forensic risk score.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-6 rounded-2xl bg-[#F7F3EA] dark:bg-[#15101E] border border-[#E6DFD1] dark:border-[#312845] relative space-y-3">
              <span className="text-4xl font-medium text-[#E6DFD1] dark:text-[#312845] absolute top-4 right-4">
                04
              </span>
              <div className="w-10 h-10 rounded-xl bg-[#8AA58B]/15 text-[#8AA58B] flex items-center justify-center">
                <Download className="w-5 h-5" />
              </div>
              <h3 className="text-base font-medium text-[#292238] dark:text-[#F7F3EA]">
                Download Report
              </h3>
              <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                Export an official PDF report with timestamped findings, SHA-256 hashes, and forensic explanations for your audit archive.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* ─── 9. FORENSIC PDF REPORTING (STORYTELLING SECTION 5) ──────── */}
      <section id="pdf-reporting" className="py-20 lg:py-28 bg-[#F7F3EA] dark:bg-[#15101E] border-t border-[#E6DFD1] dark:border-[#312845] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Narrative */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#167C70]/10 border border-[#167C70]/30 text-[#167C70] dark:text-[#1DB09F] text-xs font-medium uppercase tracking-wider">
                <Download className="w-3.5 h-3.5" />
                <span>Feature Story 05</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium sm:font-semibold tracking-tight text-[#292238] dark:text-[#F7F3EA] leading-tight">
                Publication-Ready <br />
                <span className="text-[#167C70] dark:text-[#1DB09F]">Forensic PDF Certificates</span>
              </h2>
              <p className="text-sm sm:text-base text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                Institutional verification decisions require defensible paper trails. DocGuard AI exports comprehensive, cryptographic audit certificates containing the complete evidence chain, anomaly coordinates, and SHA-256 hashes.
              </p>
              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#167C70]/15 text-[#167C70] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[#292238] dark:text-[#F7F3EA]">Cryptographic Fingerprint Binding</h4>
                    <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] font-normal">SHA-256 hashes bind the generated audit certificate directly to the analyzed file.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#167C70]/15 text-[#167C70] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[#292238] dark:text-[#F7F3EA]">Visual Anomaly Overlays</h4>
                    <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] font-normal">High-resolution inspection maps embedded alongside textual explanations.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Animated Report Certificate Visualization */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-white dark:bg-[#1F192E] p-7 border border-[#E6DFD1] dark:border-[#312845] shadow-xl space-y-4">
                
                {/* Certificate Header */}
                <div className="flex items-center justify-between pb-4 border-b border-[#E6DFD1] dark:border-[#312845]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#167C70] text-white flex items-center justify-center">
                      <FileSignature className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-[#292238] dark:text-[#F7F3EA]">
                        Forensic Verification Certificate
                      </h4>
                      <span className="text-[10px] font-mono text-[#77736F] dark:text-[#A6A0B2]">
                        DOCGUARD-AUDIT-2026-9941
                      </span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#8AA58B]/15 text-[#8AA58B] text-[10px] font-medium uppercase tracking-wider">
                    Verified Digest
                  </span>
                </div>

                {/* Certificate Body Items */}
                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#F7F3EA] dark:bg-[#15101E] border border-[#E6DFD1] dark:border-[#312845] flex items-center justify-between">
                    <span className="text-[#77736F] dark:text-[#A6A0B2]">Analyzed File</span>
                    <span className="font-mono font-medium text-[#292238] dark:text-[#F7F3EA]">Marksheet_Audit_Record.pdf</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F7F3EA] dark:bg-[#15101E] border border-[#E6DFD1] dark:border-[#312845] flex items-center justify-between">
                    <span className="text-[#77736F] dark:text-[#A6A0B2]">Evaluation Engine</span>
                    <span className="font-medium text-[#167C70] dark:text-[#1DB09F]">PyTorch + RapidOCR + PDFParser</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F7F3EA] dark:bg-[#15101E] border border-[#E6DFD1] dark:border-[#312845] flex items-center justify-between">
                    <span className="text-[#77736F] dark:text-[#A6A0B2]">Digital Hash (SHA-256)</span>
                    <span className="font-mono text-[10px] text-[#292238] dark:text-[#F7F3EA]">a8f9c2...41e8</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={onNavigateSignUp}
                    className="w-full py-3 rounded-xl bg-[#292238] dark:bg-[#15101E] hover:bg-[#167C70] dark:hover:bg-[#167C70] text-white text-xs font-medium tracking-wide transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Generate Defensible Audit Certificates</span>
                  </button>
                </div>

              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ─── 10. SUPPORTED EDUCATIONAL DOCUMENTS ──────────────────────── */}
      <section id="supported-docs" className="py-20 bg-[#FFFFFF] dark:bg-[#1F192E] border-t border-[#E6DFD1] dark:border-[#312845] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-medium uppercase tracking-widest text-[#167C70] dark:text-[#1DB09F]">
              Academic Focus
            </h2>
            <p className="mt-2 text-3xl sm:text-4xl font-medium sm:font-semibold text-[#292238] dark:text-[#F7F3EA] tracking-tight">
              Supported Educational Documents
            </p>
            <p className="mt-3 text-sm text-[#77736F] dark:text-[#A6A0B2] font-normal">
              DocGuard AI is specifically calibrated for institutional academic records and credential verification.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Mark Sheets */}
            <div className="p-6 rounded-2xl bg-[#F7F3EA] dark:bg-[#15101E] border border-[#E6DFD1] dark:border-[#312845] space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#167C70]/15 text-[#167C70] flex items-center justify-center">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-medium text-[#292238] dark:text-[#F7F3EA]">
                Mark Sheets & Grade Cards
              </h3>
              <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                Semester grade reports, consolidated mark lists, and provisional scorecards with dense tabular layouts and numerical marks.
              </p>
              <div className="pt-2 border-t border-[#E6DFD1] dark:border-[#312845] text-[11px] font-mono font-medium text-[#77736F] dark:text-[#A6A0B2]">
                Formats: PDF, PNG, JPG, JPEG
              </div>
            </div>

            {/* Degree Certificates */}
            <div className="p-6 rounded-2xl bg-[#F7F3EA] dark:bg-[#15101E] border border-[#E6DFD1] dark:border-[#312845] space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#8AA58B]/15 text-[#8AA58B] flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-medium text-[#292238] dark:text-[#F7F3EA]">
                Degree Certificates & Diplomas
              </h3>
              <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                University degree diplomas, bachelor and master convocation certificates featuring seal watermarks, signatures, and university emblems.
              </p>
              <div className="pt-2 border-t border-[#E6DFD1] dark:border-[#312845] text-[11px] font-mono font-medium text-[#77736F] dark:text-[#A6A0B2]">
                Formats: PDF, PNG, JPG, JPEG
              </div>
            </div>

            {/* Academic Transcripts */}
            <div className="p-6 rounded-2xl bg-[#F7F3EA] dark:bg-[#15101E] border border-[#E6DFD1] dark:border-[#312845] space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#D8A642]/15 text-[#D8A642] flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-medium text-[#292238] dark:text-[#F7F3EA]">
                Academic Transcripts
              </h3>
              <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                Comprehensive university transcripts including credit breakdowns, GPA metrics, graduation dates, and registrar stamps.
              </p>
              <div className="pt-2 border-t border-[#E6DFD1] dark:border-[#312845] text-[11px] font-mono font-medium text-[#77736F] dark:text-[#A6A0B2]">
                Formats: PDF, PNG, JPG, JPEG
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ─── 11. SECURITY AND PRIVACY ─────────────────────────────────── */}
      <section id="security" className="py-20 bg-[#F7F3EA] dark:bg-[#15101E] border-t border-[#E6DFD1] dark:border-[#312845] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-medium uppercase tracking-widest text-[#167C70] dark:text-[#1DB09F]">
              Data Protection
            </h2>
            <p className="mt-2 text-3xl sm:text-4xl font-medium sm:font-semibold text-[#292238] dark:text-[#F7F3EA] tracking-tight">
              Security & Document Isolation
            </p>
            <p className="mt-3 text-sm text-[#77736F] dark:text-[#A6A0B2] font-normal">
              Every uploaded record is protected by strict authentication boundaries and dedicated user ownership.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="p-5 rounded-2xl bg-white dark:bg-[#1F192E] border border-[#E6DFD1] dark:border-[#312845] space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#167C70]/15 text-[#167C70] flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <h4 className="font-medium text-sm text-[#292238] dark:text-[#F7F3EA]">JWT Authenticated Access</h4>
              <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] font-normal">
                JSON Web Token (JWT) verification and bcrypt-hashed credentials on every API request.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#1F192E] border border-[#E6DFD1] dark:border-[#312845] space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#8AA58B]/15 text-[#8AA58B] flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <h4 className="font-medium text-sm text-[#292238] dark:text-[#F7F3EA]">User Document Isolation</h4>
              <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] font-normal">
                Documents and forensic analyses are strictly scoped to the authenticated owner.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#1F192E] border border-[#E6DFD1] dark:border-[#312845] space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#167C70]/15 text-[#167C70] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h4 className="font-medium text-sm text-[#292238] dark:text-[#F7F3EA]">Secure File Streaming</h4>
              <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] font-normal">
                Strict MIME-type filtering, file size boundaries, and authenticated binary streaming.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#1F192E] border border-[#E6DFD1] dark:border-[#312845] space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#F07860]/15 text-[#F07860] flex items-center justify-center">
                <FileCheck className="w-4 h-4" />
              </div>
              <h4 className="font-medium text-sm text-[#292238] dark:text-[#F7F3EA]">Immutable Audit Trails</h4>
              <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] font-normal">
                Deterministic analysis logs with immutable document timestamps and hash verification.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* ─── 12. ABOUT DOCGUARD AI ────────────────────────────────────── */}
      <section id="about" className="py-20 bg-[#FFFFFF] dark:bg-[#1F192E] border-t border-[#E6DFD1] dark:border-[#312845] transition-colors">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            
            <div className="md:col-span-7 space-y-4">
              <h2 className="text-xs font-medium uppercase tracking-widest text-[#167C70] dark:text-[#1DB09F]">
                About DocGuard AI
              </h2>
              <p className="text-2xl sm:text-3xl font-medium sm:font-semibold text-[#292238] dark:text-[#F7F3EA] tracking-tight">
                Empowering Academic Evaluators Against Digital Credential Fraud
              </p>
              <p className="text-xs sm:text-sm text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                As educational institutions and recruitment organizations increasingly rely on scanned documents and digital PDF submissions, undetected manipulation in transcripts and degree certificates presents a growing integrity risk.
              </p>
              <p className="text-xs sm:text-sm text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                DocGuard AI was built to give forensic auditors, admissions officers, and academic evaluators transparent, explainable detection tools. Rather than providing a black-box percentage, the platform highlights the exact visual, structural, and typographic inconsistencies that indicate unauthorized modification.
              </p>

              <div className="pt-2">
                <button
                  onClick={onNavigateSignUp}
                  className="px-5 py-2.5 rounded-xl bg-[#167C70] hover:bg-[#126359] text-white text-xs font-medium tracking-wide shadow-sm transition-all cursor-pointer inline-flex items-center gap-2"
                >
                  <span>Start Verifying Documents</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="md:col-span-5 bg-[#F7F3EA] dark:bg-[#15101E] p-6 rounded-2xl border border-[#E6DFD1] dark:border-[#312845] space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#167C70] text-white flex items-center justify-center font-bold">
                  DG
                </div>
                <div>
                  <h4 className="font-medium text-sm text-[#292238] dark:text-[#F7F3EA]">DocGuard AI Architecture</h4>
                  <p className="text-[11px] text-[#77736F] dark:text-[#A6A0B2] font-normal">Multi-Stage Forensic Pipeline</p>
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#77736F] dark:text-[#A6A0B2]">
                <div className="flex items-center justify-between pb-1.5 border-b border-[#E6DFD1] dark:border-[#312845]">
                  <span>AI Inference Microservice</span>
                  <span className="font-mono font-medium text-[#167C70] dark:text-[#1DB09F]">FastAPI + PyTorch</span>
                </div>
                <div className="flex items-center justify-between pb-1.5 border-b border-[#E6DFD1] dark:border-[#312845]">
                  <span>Optical Character Recognition</span>
                  <span className="font-mono font-medium text-[#292238] dark:text-[#F7F3EA]">RapidOCR ONNX</span>
                </div>
                <div className="flex items-center justify-between pb-1.5 border-b border-[#E6DFD1] dark:border-[#312845]">
                  <span>Backend Application Server</span>
                  <span className="font-mono font-medium text-[#292238] dark:text-[#F7F3EA]">Node.js + Express</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Audit Archive Store</span>
                  <span className="font-mono font-medium text-[#292238] dark:text-[#F7F3EA]">MongoDB Mongoose</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ─── 13. CALL TO ACTION ───────────────────────────────────────── */}
      <section className="py-24 sm:py-32 bg-[#292238] dark:bg-[#15101E] text-[#F7F3EA] transition-colors relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(22,124,112,0.18),transparent_70%)] pointer-events-none"></div>

        <div className="max-w-3xl mx-auto px-4 text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1F192E] border border-[#312845] text-xs font-medium tracking-wide text-[#B8A7D9]">
            <Sparkles className="w-3.5 h-3.5 text-[#F07860]" />
            <span>Digital Credential Integrity</span>
          </div>

          {/* Exact Required CTA Heading */}
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-medium sm:font-semibold tracking-tight text-[#F7F3EA] leading-[1.12]">
            Confidence Begins with Verification.
          </h2>

          {/* Exact Required CTA Description */}
          <p className="text-base sm:text-lg text-[#A6A0B2] max-w-xl mx-auto leading-relaxed font-normal">
            Examine digital documents with intelligent analysis, detailed insights, and forensic reporting.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onNavigateSignUp}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#167C70] hover:bg-[#126359] text-white text-sm font-medium tracking-wide shadow-lg shadow-[#167C70]/30 transition-all cursor-pointer flex items-center justify-center gap-2.5 group"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => scrollToSection('storytelling-experience')}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl border border-white/20 hover:bg-white/10 text-white text-sm font-medium tracking-wide transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Explore Features</span>
              <ChevronRight className="w-4 h-4 text-[#A6A0B2]" />
            </button>
          </div>
        </div>
      </section>

      {/* ─── 14. FOOTER ───────────────────────────────────────────────── */}
      <footer id="contact" className="bg-[#F7F3EA] dark:bg-[#15101E] border-t border-[#E6DFD1] dark:border-[#312845] py-14 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-[#E6DFD1] dark:border-[#312845]">
            
            {/* Col 1: Brand */}
            <div className="space-y-3 md:col-span-1">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#167C70] text-white flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
                </div>
                <span className="text-base font-semibold tracking-tight text-[#292238] dark:text-[#F7F3EA]">
                  DocGuard <span className="text-[#167C70] dark:text-[#1DB09F]">AI</span>
                </span>
              </div>
              <p className="text-xs text-[#77736F] dark:text-[#A6A0B2] leading-relaxed font-normal">
                AI-Powered Digital Document Tampering Detection System for educational credentials.
              </p>
            </div>

            {/* Col 2: Navigation */}
            <div>
              <h4 className="text-xs font-medium uppercase tracking-wider text-[#292238] dark:text-[#F7F3EA] mb-3">
                Platform
              </h4>
              <ul className="space-y-2 text-xs font-medium text-[#77736F] dark:text-[#A6A0B2]">
                <li><button onClick={() => scrollToSection('storytelling-experience')} className="hover:text-[#167C70] dark:hover:text-[#1DB09F]">Experience</button></li>
                <li><button onClick={() => scrollToSection('visual-tampering')} className="hover:text-[#167C70] dark:hover:text-[#1DB09F]">Visual Tampering</button></li>
                <li><button onClick={() => scrollToSection('ocr-analysis')} className="hover:text-[#167C70] dark:hover:text-[#1DB09F]">OCR Analysis</button></li>
                <li><button onClick={() => scrollToSection('metadata-inspection')} className="hover:text-[#167C70] dark:hover:text-[#1DB09F]">Metadata Forensics</button></li>
                <li><button onClick={() => scrollToSection('how-it-works')} className="hover:text-[#167C70] dark:hover:text-[#1DB09F]">How It Works</button></li>
              </ul>
            </div>

            {/* Col 3: Forensic Stack */}
            <div>
              <h4 className="text-xs font-medium uppercase tracking-wider text-[#292238] dark:text-[#F7F3EA] mb-3">
                Capabilities
              </h4>
              <ul className="space-y-2 text-xs font-medium text-[#77736F] dark:text-[#A6A0B2]">
                <li><span>Visual Tampering Localization</span></li>
                <li><span>RapidOCR Text Inspection</span></li>
                <li><span>PDF Metadata Forensics</span></li>
                <li><span>Audit Certificate Export</span></li>
                <li><span>SHA-256 Digest Verification</span></li>
              </ul>
            </div>

            {/* Col 4: Contact & Access */}
            <div>
              <h4 className="text-xs font-medium uppercase tracking-wider text-[#292238] dark:text-[#F7F3EA] mb-3">
                Access Portal
              </h4>
              <div className="space-y-2">
                <button
                  onClick={onNavigateSignIn}
                  className="w-full py-2.5 rounded-xl border border-[#E6DFD1] dark:border-[#312845] text-xs font-medium tracking-wide text-[#292238] dark:text-[#F7F3EA] hover:bg-[#E6DFD1]/40 dark:hover:bg-[#1F192E] transition-colors"
                >
                  Auditor Sign In
                </button>
                <button
                  onClick={onNavigateSignUp}
                  className="w-full py-2.5 rounded-xl bg-[#167C70] text-white text-xs font-medium tracking-wide hover:bg-[#126359] transition-colors"
                >
                  Register Account
                </button>
              </div>
            </div>

          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#77736F] dark:text-[#A6A0B2] gap-3 font-normal">
            <p>
              &copy; 2026 DocGuard AI &mdash; AI-Powered Digital Document Tampering Detection System. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <span>Academic Integrity</span>
              <span>&bull;</span>
              <span>Forensic Verification</span>
              <span>&bull;</span>
              <span>Confidential Analysis</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
