/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Play, X, Mail, Phone, ArrowDown, Menu } from 'lucide-react';

function ScrollBlurSection({
  id,
  children,
  className = '',
  initialVisible = false,
  disableTransform = false,
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
  initialVisible?: boolean;
  disableTransform?: boolean;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isInView, setIsInView] = useState(initialVisible);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      {
        rootMargin: '-12% 0px -12% 0px',
        threshold: 0.05,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const transformClasses = disableTransform
    ? ''
    : isInView
      ? 'scale-100 translate-y-0'
      : 'scale-[0.97] translate-y-6';

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`snap-section ${className} transition-all duration-700 ease-out will-change-[filter,opacity,transform] ${
        isInView ? 'opacity-100 blur-0' : 'opacity-15 blur-[18px]'
      } ${transformClasses}`}
    >
      {children}
    </section>
  );
}

function LibraryDeckSection({
  projects,
  onSelectProject,
  onHoverChange,
}: {
  projects: Project[];
  onSelectProject: (p: Project) => void;
  onHoverChange: (text: string | null) => void;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [viewport, setViewport] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = rect.height - window.innerHeight;
      const raw = totalScrollable > 0 ? -rect.top / totalScrollable : 0;
      setProgress(Math.max(0, Math.min(1, raw)));
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };

    const onScrollOrResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  // Keep cards stacked briefly at entry (0 -> 0.08), then spread cleanly to side (0.08 -> 0.85)
  const rawSpread = Math.max(0, Math.min(1, (progress - 0.08) / 0.77));
  const eased = 1 - Math.pow(1 - rawSpread, 3);
  const isDesktop = viewport.width >= 1024;

  // Compute responsive card dimensions preserving strict 9:16 proportions
  const maxCardH = Math.round(viewport.height * 0.52);
  const maxCardWFromWidth = isDesktop
    ? (Math.min(viewport.width, 1280) - 160) / 4
    : viewport.width * 0.58;
  const cardWidth = Math.round(Math.max(150, Math.min(250, maxCardWFromWidth, maxCardH * (9 / 16))));
  const cardHeight = Math.round(cardWidth * (16 / 9));

  const stackedOffsets = [
    { x: 0, y: 0, rotate: 0, scale: 1 },
    { x: 14, y: 12, rotate: 3.5, scale: 0.95 },
    { x: -14, y: 24, rotate: -3.5, scale: 0.9 },
    { x: 18, y: 36, rotate: 5, scale: 0.85 },
  ];

  const count = projects.length;
  const overallProgress = Math.max(0, Math.min(1, (progress - 0.05) / 0.82));

  return (
    <ScrollBlurSection
      id="reels"
      disableTransform
      className="relative bg-[#0b0b0b] overflow-x-clip"
    >
      {/* Long frozen scroll track so the section pins firmly while every card flies into place */}
      <div ref={trackRef} className="relative min-h-[340vh]">
        <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden px-6 md:px-14 pt-16">
          {/* Background Video */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <video
              src="/assets/aistudio/sep_3__ri_final_1_815bfef3.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover opacity-20 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0b0b0b]/85 via-[#0b0b0b]/75 to-[#0b0b0b]/95" />
          </div>

          <div className="max-w-7xl mx-auto w-full relative z-10 flex flex-col items-center">
            <div className="text-center max-w-3xl mx-auto space-y-2 mb-6 md:mb-8">
              <div className="text-[11px] font-mono uppercase tracking-widest text-[#e60023]">
                [ FEATURED VERTICAL REELS ]
              </div>
              <h2 className="text-4xl sm:text-6xl font-extralight uppercase tracking-tighter">
                Library
              </h2>
              <p className="text-white/70 text-xs sm:text-sm font-light">
                Watch our latest business explainer and commercial restaurant reels produced in Doha.
              </p>

              {/* Scroll Deck Progress Indicator */}
              <div className="pt-2 flex items-center justify-center gap-3 text-[10px] font-mono uppercase tracking-widest text-white/50">
                <span>
                  {overallProgress < 0.08
                    ? 'LAYERED STACK — SCROLL'
                    : overallProgress >= 0.96
                      ? 'ALL REELS LISTED'
                      : 'FLYING TO LIST'}
                </span>
                <div className="w-28 h-0.5 bg-white/15 overflow-hidden rounded-full">
                  <div
                    className="h-full bg-[#e60023] transition-all duration-75"
                    style={{ width: `${Math.round(overallProgress * 100)}%` }}
                  />
                </div>
                <span>01 — 0{count}</span>
              </div>
            </div>

            {/* Layered Stack -> Staggered Flying -> Horizontal Listing */}
            <div
              className="relative w-full flex items-center justify-center"
              style={{ height: `${cardHeight + 60}px` }}
            >
              {projects.map((proj, idx) => {
                const stacked = stackedOffsets[idx] || {
                  x: idx * 10,
                  y: idx * 10,
                  rotate: 0,
                  scale: 0.85,
                };

                // Stagger each layer's launch window so cards fly out one by one
                const start = 0.06 + idx * 0.14;
                const duration = 0.36;
                const rawCardT = Math.max(0, Math.min(1, (progress - start) / duration));
                const cardEased = 1 - Math.pow(1 - rawCardT, 3);

                const targetX = isDesktop
                  ? (idx - (count - 1) / 2) * (cardWidth + 24)
                  : (idx - overallProgress * (count - 1)) * (cardWidth + 20);

                // Parabolic flying arc & 3D banking during flight
                const arc = Math.sin(rawCardT * Math.PI);
                const flyLiftY = -arc * 105;
                const flyBankRotateY = arc * (idx % 2 === 0 ? -18 : 18);
                const flyTiltZ = arc * (idx < count / 2 ? -8 : 8);
                const flyScaleBoost = arc * 0.08;

                const x = stacked.x + (targetX - stacked.x) * cardEased;
                const y = stacked.y * (1 - cardEased) + flyLiftY;
                const rotateZ = stacked.rotate * (1 - cardEased) + flyTiltZ;
                const scale = stacked.scale + (1 - stacked.scale) * cardEased + flyScaleBoost;
                const isFlying = rawCardT > 0.02 && rawCardT < 0.98;

                return (
                  <div
                    key={proj.id}
                    onClick={() => onSelectProject(proj)}
                    onMouseEnter={() => onHoverChange('PLAY')}
                    onMouseLeave={() => onHoverChange(null)}
                    style={{
                      width: `${cardWidth}px`,
                      height: `${cardHeight}px`,
                      transform: `perspective(1200px) translate3d(${x}px, ${y}px, 0) rotateY(${flyBankRotateY}deg) rotate(${rotateZ}deg) scale(${scale})`,
                      zIndex: isFlying ? 50 + idx : count - idx,
                    }}
                    className={`absolute rounded-lg overflow-hidden border shadow-2xl group cursor-pointer bg-black will-change-transform ${
                      isFlying
                        ? 'border-[#e60023] shadow-[0_24px_60px_rgba(230,0,35,0.35)]'
                        : 'border-[#e60023]/60'
                    }`}
                  >
                    <video
                      src={proj.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute top-3 left-3 bg-black/75 backdrop-blur-md border border-white/15 px-2 py-0.5 rounded text-[10px] font-mono text-white/90">
                      [{proj.number}]
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent flex flex-col justify-end p-4 md:p-5">
                      <span className="text-[10px] font-mono text-[#e60023] uppercase tracking-widest mb-1">
                        [{proj.client}]
                      </span>
                      <h3 className="text-xs md:text-sm font-light text-white leading-snug line-clamp-2">
                        {proj.title}
                      </h3>
                      <div className="mt-2.5 bg-[#e60023] text-white py-1.5 px-3 rounded text-center text-[10px] uppercase tracking-widest flex items-center justify-center gap-1">
                        <Play className="w-3 h-3 fill-white" /> Play Video
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </ScrollBlurSection>
  );
}

interface Project {
  id: string;
  number: string;
  title: string;
  category: 'commercials' | 'long-format' | 'qatar-specials';
  mobility: string;
  director: string;
  videoUrl: string;
  imageUrl: string;
  client?: string;
  description?: string;
}

const PROJECTS: Project[] = [
  {
    id: 'tbc-business-setup',
    number: '01',
    title: 'TBC: COMPLETE BUSINESS SETUP COSTS EXPLAINER',
    category: 'qatar-specials',
    mobility: 'Heygency Qatar Originals',
    director: 'Hala Al-Thani',
    videoUrl: '/assets/aistudio/TBC_Complete_Business_Setup_Costs_Explainer_1e642952.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1200&q=80',
    client: 'TBC Business Consultants Qatar',
    description: 'Comprehensive financial explainer covering trade licenses, office rent, security deposits, and recurring compliance costs in Doha.'
  },
  {
    id: 'aalishan-lunch',
    number: '02',
    title: 'AALISHAN RESTAURANT: LUXURY LUNCH BUFFET',
    category: 'commercials',
    mobility: 'Heygency Commercials Doha',
    director: 'Faisal Al-Kaabi',
    videoUrl: '/assets/aistudio/nov_2_lunch_2aec34ca.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    client: 'Aalishan Restaurant',
    description: 'Delectable food and buffet production highlighting Aalishan Restaurant\'s signature dishes and dining experience in Doha.'
  },
  {
    id: 'royal-istanbul-shawarma',
    number: '03',
    title: 'ROYAL ISTANBUL: ANTAKYA SHAWARMA',
    category: 'commercials',
    mobility: 'Heygency Commercials Doha',
    director: 'Emre Yilmaz',
    videoUrl: '/assets/aistudio/sep_3__ri_final_1_815bfef3.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    client: 'Royal Istanbul Restaurant',
    description: 'High-converting vertical commercial for Royal Istanbul featuring Antakya Shawarma in Doha.'
  },
  {
    id: 'hala-interview',
    number: '04',
    title: 'THE MOST EXPENSIVE MISTAKE IN STARTING A BUSINESS',
    category: 'qatar-specials',
    mobility: 'Heygency Qatar Originals',
    director: 'Hala Al-Thani',
    videoUrl: '/assets/aistudio/hala_intrerview_most_expensive_2a0b0f95.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1200&q=80',
    client: 'TBC Qatar',
    description: 'Expert business consultancy interview exploring the most expensive mistakes in starting a company in Doha.'
  }
];

export default function App() {
  const [selectedModalProject, setSelectedModalProject] = useState<Project | null>(null);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
  const [cursorHoverText, setCursorHoverText] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white selection:bg-[#e60023] selection:text-white relative font-sans font-light overflow-x-clip">
      
      {/* Custom Red Cursor */}
      <div 
        className="fixed pointer-events-none z-50 transition-transform duration-75 ease-out hidden md:flex items-center justify-center"
        style={{ left: `${cursorPos.x}px`, top: `${cursorPos.y}px`, transform: 'translate(-50%, -50%)' }}
      >
        {cursorHoverText ? (
          <div className="bg-[#e60023] text-white text-[11px] font-light px-3 py-1.5 rounded uppercase tracking-widest shadow-2xl animate-pulse">
            {cursorHoverText}
          </div>
        ) : (
          <div className="w-3 h-3 bg-[#e60023] rounded-full shadow-lg opacity-80" />
        )}
      </div>

      {/* Full-Width Fixed Liquid Glass Navbar (Desktop + Mobile Menu) */}
      <header className="fixed top-0 left-0 right-0 z-40 liquid-glass-nav px-6 md:px-14 py-4 flex items-center justify-between">
        <button
          onClick={() => scrollToSection('hero')}
          className="flex items-center gap-2 focus:outline-none"
        >
          <img 
            src="/assets/aistudio/Screenshot_2026-12-22_180155_ab117a44.png" 
            alt="Heygency Logo" 
            className="h-7 md:h-8 object-contain drop-shadow"
          />
        </button>

        {/* Desktop Bracketed Links */}
        <nav className="hidden md:flex items-center gap-7 text-[11px] font-mono tracking-widest uppercase font-light">
          <button
            onClick={() => scrollToSection('reels')}
            onMouseEnter={() => setCursorHoverText('Work')}
            onMouseLeave={() => setCursorHoverText(null)}
            className="text-white/80 hover:text-white transition-colors"
          >
            [ WORK ]
          </button>
          <button
            onClick={() => scrollToSection('partner')}
            onMouseEnter={() => setCursorHoverText('Partner')}
            onMouseLeave={() => setCursorHoverText(null)}
            className="text-white/80 hover:text-white transition-colors"
          >
            [ PARTNER ]
          </button>
          <button
            onClick={() => scrollToSection('briefs')}
            onMouseEnter={() => setCursorHoverText('Briefs')}
            onMouseLeave={() => setCursorHoverText(null)}
            className="text-white/80 hover:text-white transition-colors"
          >
            [ CLIENTS ]
          </button>
          <button
            onClick={() => scrollToSection('made-in-doha')}
            onMouseEnter={() => setCursorHoverText('Doha')}
            onMouseLeave={() => setCursorHoverText(null)}
            className="text-white/80 hover:text-white transition-colors"
          >
            [ SERVICES ]
          </button>
          <button
            onClick={() => scrollToSection('google-ads')}
            onMouseEnter={() => setCursorHoverText('Ads')}
            onMouseLeave={() => setCursorHoverText(null)}
            className="text-white/80 hover:text-white transition-colors"
          >
            [ ABOUT ]
          </button>
          <button
            onClick={() => setContactModalOpen(true)}
            onMouseEnter={() => setCursorHoverText('Say Hi')}
            onMouseLeave={() => setCursorHoverText(null)}
            className="text-white hover:text-[#e60023] transition-colors"
          >
            [ CONTACT US ]
          </button>
        </nav>

        {/* Mobile Menu Button */}
        <div className="flex md:hidden items-center">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
            className="liquid-glass-btn text-white px-4 py-2 rounded-sm text-xs font-mono tracking-widest uppercase flex items-center gap-2 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>{mobileMenuOpen ? 'CLOSE' : 'MENU'}</span>
          </button>
        </div>
      </header>

      {/* Mobile Liquid Glass Menu Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-[68px] z-30 md:hidden bg-[#0b0b0b]/95 backdrop-blur-2xl flex flex-col justify-between p-8 animate-blur-in border-t border-white/10">
          <nav className="flex flex-col space-y-6 text-xl font-extralight uppercase tracking-widest pt-6">
            <button onClick={() => scrollToSection('hero')} className="text-left text-white/90 hover:text-[#e60023] py-2 border-b border-white/10">
              [ HOME ]
            </button>
            <button onClick={() => scrollToSection('partner')} className="text-left text-white/90 hover:text-[#e60023] py-2 border-b border-white/10">
              [ PARTNER ]
            </button>
            <button onClick={() => scrollToSection('briefs')} className="text-left text-white/90 hover:text-[#e60023] py-2 border-b border-white/10">
              [ CLIENTS & BRIEFS ]
            </button>
            <button onClick={() => scrollToSection('made-in-doha')} className="text-left text-white/90 hover:text-[#e60023] py-2 border-b border-white/10">
              [ SERVICES ]
            </button>
            <button onClick={() => scrollToSection('reels')} className="text-left text-white/90 hover:text-[#e60023] py-2 border-b border-white/10">
              [ WORK & REELS ]
            </button>
            <button
              onClick={() => { setMobileMenuOpen(false); setContactModalOpen(true); }}
              className="text-left text-[#e60023] py-2"
            >
              [ CONTACT US ]
            </button>
          </nav>

          <div className="text-[11px] font-mono text-white/40 uppercase tracking-widest border-t border-white/10 pt-6">
            Heygency • Doha, Qatar
          </div>
        </div>
      )}

      {/* MAIN SECTIONS */}
      <main className="relative font-light">

        {/* SECTION 1: HERO — THIS ISN'T ABOUT US */}
        <ScrollBlurSection id="hero" initialVisible className="relative flex flex-col items-center justify-center px-4 md:px-12 py-32 overflow-hidden bg-[#0b0b0b]">
          {/* Background Video */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <video
              src="/assets/aistudio/Pinterest_03b276ed.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover opacity-45 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0b0b0b]/75 via-[#0b0b0b]/45 to-[#1c1c1c]/85" />
          </div>

          <div className="absolute top-24 left-6 md:left-20 w-32 sm:w-40 md:w-48 aspect-[4/5] rounded-sm overflow-hidden border border-white/20 shadow-2xl opacity-85 transform -rotate-3 z-10">
            <video src="/assets/aistudio/TBC_Complete_Business_Setup_Costs_Explainer_1e642952.mp4" autoPlay loop muted playsInline className="w-full h-full object-cover" />
            <div className="absolute bottom-1 left-1 bg-black/70 px-2 py-0.5 text-[9px] font-mono text-white/80">TBC SETUP COSTS</div>
          </div>

          <div className="absolute top-24 right-6 md:right-20 w-32 sm:w-40 md:w-48 aspect-[4/5] rounded-sm overflow-hidden border border-white/20 shadow-2xl opacity-85 transform rotate-3 z-10">
            <video src="/assets/aistudio/nov_2_lunch_2aec34ca.mp4" autoPlay loop muted playsInline className="w-full h-full object-cover" />
            <div className="absolute bottom-1 left-1 bg-black/70 px-2 py-0.5 text-[9px] font-mono text-white/80">AALISHAN LUNCH</div>
          </div>

          <div className="absolute bottom-16 left-8 md:left-24 w-32 sm:w-40 md:w-48 aspect-[4/5] rounded-sm overflow-hidden border border-white/20 shadow-2xl opacity-85 transform rotate-2 z-10">
            <video src="/assets/aistudio/sep_3__ri_final_1_815bfef3.mp4" autoPlay loop muted playsInline className="w-full h-full object-cover" />
            <div className="absolute bottom-1 left-1 bg-black/70 px-2 py-0.5 text-[9px] font-mono text-white/80">ROYAL ISTANBUL</div>
          </div>

          <div className="absolute bottom-20 right-8 md:right-24 w-32 sm:w-40 md:w-48 aspect-[4/5] rounded-sm overflow-hidden border border-white/20 shadow-2xl opacity-85 transform -rotate-2 z-10">
            <video src="/assets/aistudio/hala_intrerview_most_expensive_2a0b0f95.mp4" autoPlay loop muted playsInline className="w-full h-full object-cover" />
            <div className="absolute bottom-1 left-1 bg-black/70 px-2 py-0.5 text-[9px] font-mono text-white/80">HALA INTERVIEW</div>
          </div>

          <div className="text-center z-20 max-w-5xl mx-auto space-y-2 pointer-events-none">
            <h1 className="text-5xl sm:text-7xl md:text-9xl font-extralight uppercase tracking-tighter text-white leading-none drop-shadow-2xl">
              THIS ISN'T
            </h1>
            <h1 className="text-5xl sm:text-7xl md:text-9xl font-extralight uppercase tracking-tighter text-white leading-none flex items-center justify-center gap-2 drop-shadow-2xl">
              ABOUT US<span className="text-[#e60023]">.</span>
            </h1>
          </div>

          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white/40 text-xs tracking-widest uppercase flex items-center gap-2 animate-bounce z-20">
            <span>Scroll Down</span>
            <ArrowDown className="w-4 h-4 text-[#e60023]" />
          </div>
        </ScrollBlurSection>

        {/* SECTION 2: PRODUCTION SERVICE PARTNER */}
        <ScrollBlurSection id="partner" className="relative flex flex-col justify-between px-6 md:px-14 pt-28 pb-10 overflow-hidden bg-[#1c1c1c]">
          {/* Section Background Video */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <video
              src="https://assets.mixkit.co/videos/preview/mixkit-modern-dancers-performing-in-a-studio-41315-large.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover opacity-30 mix-blend-luminosity scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#2c2c2c]/85 via-[#202020]/85 to-[#141414]/95" />
          </div>

          {/* Top Editorial Paragraphs (Right Aligned) */}
          <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 pt-4 pb-10">
            <div className="lg:col-start-6 lg:col-span-6 space-y-5 text-white font-light">
              <p className="text-base md:text-xl leading-snug tracking-tight">
                At Heygency, every project is guided by senior executive producers with decades of international experience.
              </p>
              <p className="text-base md:text-xl leading-snug tracking-tight">
                We partner with agencies, brands, and filmmakers to deliver seamless, high-end productions across Doha and Qatar, combining strategic oversight with hands-on execution. From locations and casting to logistics and on-set coordination.
              </p>
              <p className="text-xs md:text-sm text-white/85 font-extralight">
                From locations and casting to logistics and on-set coordination
              </p>
            </div>
          </div>

          {/* Middle Horizontal Bar */}
          <div className="relative z-10 -mx-6 md:-mx-14 px-6 md:px-14 py-1.5 bg-gradient-to-r from-[#2c2c2c] via-[#3a3a3a] to-[#262626] border-y border-white/15 flex items-center justify-between text-[10px] md:text-[11px] font-mono tracking-widest uppercase">
            <a href="#twitter" onClick={(e) => { e.preventDefault(); showToast('@heygencyfilms on X/Twitter'); }} className="hover:opacity-75">[ X/TWITTER ]</a>
            <a href="#facebook" onClick={(e) => { e.preventDefault(); showToast('Heygency Doha on Facebook'); }} className="hover:opacity-75">[ FACEBOOK ]</a>
            <a href="#instagram" onClick={(e) => { e.preventDefault(); showToast('@heygencyfilms on Instagram'); }} className="hover:opacity-75">[ INSTAGRAM ]</a>
          </div>

          {/* Bottom Split: Left Preview Box + Right Giant Statement */}
          <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center py-10 my-auto">
            <div className="lg:col-span-4 flex items-center justify-start">
              <div
                onClick={() => setSelectedModalProject(PROJECTS[0])}
                onMouseEnter={() => setCursorHoverText('PLAY')}
                onMouseLeave={() => setCursorHoverText(null)}
                className="relative w-full max-w-xs aspect-[16/10] bg-black/40 border border-white/30 shadow-2xl overflow-hidden cursor-pointer group"
              >
                <video
                  src="/assets/aistudio/TBC_Complete_Business_Setup_Costs_Explainer_1e642952.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                {/* Crosshair target reticle */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-7 h-7 border border-emerald-400/70 relative flex items-center justify-center">
                    <div className="w-1.5 h-1.5 border border-emerald-400/90" />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 text-left lg:pl-6 space-y-5">
              <h2 className="text-4xl sm:text-6xl md:text-7xl xl:text-[5.2rem] font-extralight uppercase tracking-tighter leading-[0.9] text-white">
                <span className="inline-flex items-start gap-1">
                  <span className="text-xl md:text-3xl font-light mt-1">®</span>WE’RE A LEADING
                </span>
                <br />
                PREMIUM FULL-SCALE
                <br />
                PRODUCTION SERVICE
                <br />
                <span className="editorial-serif italic font-light lowercase sm:uppercase tracking-normal pr-3">PARTNER</span>IN DOHA
                <br />
                AND QATAR
              </h2>
              <p className="text-xs md:text-sm text-white/90 font-extralight max-w-sm leading-relaxed">
                — Because when filmmakers feel truly looked after, not just in production terms, but as people, they come back. <span className="editorial-serif italic text-base">Again and again.</span>
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between pt-4">
            <button
              onClick={() => setContactModalOpen(true)}
              className="text-[11px] font-mono uppercase tracking-widest text-white hover:opacity-75 transition-opacity"
            >
              [ CONTACT US ]
            </button>
          </div>
        </ScrollBlurSection>

        {/* SECTION 3 (NEW FROM SCREENSHOT 2): MONOCHROME HALFTONE CHALLENGING BRIEFS */}
        <ScrollBlurSection id="briefs" className="relative flex flex-col justify-between px-6 md:px-14 pt-28 pb-10 overflow-hidden bg-[#141414]">
          {/* Monochrome Background Video + Halftone Texture */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <video
              src="https://assets.mixkit.co/videos/preview/mixkit-motorcycle-driver-riding-on-a-road-42252-large.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover filter grayscale contrast-125 brightness-[0.55] scale-105"
            />
            <div className="absolute inset-0 halftone-overlay opacity-75" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/75" />
          </div>

          {/* Top Left Caption + Huge Right Headline */}
          <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
            <div className="lg:col-span-3 space-y-1 text-[11px] font-light text-white/85 tracking-wide">
              <p>Film • TV • Commercials • Photography</p>
              <p className="text-white/65">Senior-led. Fast. Seamless</p>
            </div>

            <div className="lg:col-span-9 text-left lg:text-right">
              <h2 className="text-4xl sm:text-6xl md:text-7xl xl:text-[5.2rem] font-extralight uppercase tracking-tighter leading-[0.9] text-white">
                <span className="editorial-serif italic font-light pr-4">WE BRING</span>EVEN THE
                <br />
                MOST CHALLENGING
                <br />
                BRIEFS TO LIFE
                <br />
                — WITHOUT STRESS
              </h2>
            </div>
          </div>

          {/* Center-Left SEE MORE Crosshair */}
          <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 my-auto py-8">
            <div className="lg:col-start-4 lg:col-span-4 flex items-center gap-3">
              <button
                onClick={() => scrollToSection('reels')}
                onMouseEnter={() => setCursorHoverText('Explore')}
                onMouseLeave={() => setCursorHoverText(null)}
                className="group flex items-center gap-3 text-[11px] font-mono uppercase tracking-widest text-white/90 hover:text-[#e60023] transition-colors"
              >
                <span>SEE MORE</span>
                <span className="w-6 h-6 border border-[#e60023]/80 group-hover:border-[#e60023] flex items-center justify-center relative">
                  <span className="w-1.5 h-1.5 bg-[#e60023] rounded-full" />
                </span>
              </button>
            </div>
          </div>

          {/* Lower 3-Column Metrics + Roster Row */}
          <div className="relative z-10 w-full grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-12 gap-6 items-start py-6 text-[11px] font-mono uppercase tracking-wider">
            <div className="lg:col-span-3 text-white/90">115+ BRANDS</div>
            <div className="lg:col-span-4 text-white/90">ALL AROUND THE WORLD</div>
            <div className="lg:col-span-3 space-y-1 text-white/85 normal-case font-sans font-light text-xs">
              <div>Qatar Airways</div>
              <div>Doha Bank</div>
              <div>Lusail City</div>
              <div>Ooredoo</div>
              <div>Katara Studios</div>
              <div>Discover Qatar</div>
              <div>Alfardan Group</div>
            </div>
            <div className="hidden lg:flex lg:col-span-2 items-center justify-end">
              <div className="w-full h-3 bg-white/90" />
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between pt-4">
            <button
              onClick={() => setContactModalOpen(true)}
              className="text-[11px] font-mono uppercase tracking-widest text-white hover:text-[#e60023] transition-colors"
            >
              [ CONTACT US ]
            </button>
          </div>
        </ScrollBlurSection>

        {/* SECTION 4: MADE IN DOHA */}
        <ScrollBlurSection id="made-in-doha" className="relative flex flex-col justify-between px-6 md:px-20 py-32 overflow-hidden bg-[#121212] border-t border-white/10">
          {/* Background Video */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <video
              src="https://assets.mixkit.co/videos/preview/mixkit-people-sailing-in-the-sea-41595-large.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover opacity-25 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0b0b0b]/80 via-[#121212]/75 to-[#0b0b0b]/90" />
          </div>

          <div className="max-w-6xl mx-auto w-full space-y-12 relative z-10">
            <div className="space-y-6">
              <h2 className="text-5xl sm:text-7xl md:text-8xl font-extralight uppercase tracking-tighter text-white">
                MADE IN DOHA<span className="text-[#e60023]">.</span>
              </h2>
              <p className="text-white/80 text-lg md:text-2xl font-light max-w-3xl leading-relaxed">
                Heygency is a digital marketing agency in Qatar. Our in-house film crew shoots the ads we run on Google and Meta.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-6 border-t border-white/10 text-white/70">
              <span className="text-xs font-mono tracking-widest text-[#e60023]">[ PLATFORMS & CHANNELS ]</span>
              <div className="flex flex-wrap gap-6 text-sm font-light">
                <span className="hover:text-[#e60023] transition-colors">Google Ads</span>
                <span>•</span>
                <span className="hover:text-[#e60023] transition-colors">YouTube Production</span>
                <span>•</span>
                <span className="hover:text-[#e60023] transition-colors">Meta & Instagram</span>
                <span>•</span>
                <span className="hover:text-[#e60023] transition-colors">SEO Optimisation</span>
                <span>•</span>
                <span className="hover:text-[#e60023] transition-colors">WhatsApp Marketing</span>
              </div>
            </div>

            <div className="relative aspect-[21/9] rounded-lg overflow-hidden border border-white/20 shadow-2xl">
              <img 
                src="/assets/aistudio/Screenshot_2026-12-22_180308_bccc2efa.png" 
                alt="Made in Doha Skyline" 
                className="w-full h-full object-cover"
                onError={(e)=>{
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1600&q=80';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-6">
                <span className="text-xs font-mono uppercase tracking-widest text-white/70">[ WEST BAY & LUSAIL DOHA QATAR ]</span>
              </div>
            </div>
          </div>
        </ScrollBlurSection>

        {/* SECTION 5: GOOGLE ADS */}
        <ScrollBlurSection id="google-ads" className="relative flex flex-col justify-center px-6 md:px-20 py-32 overflow-hidden bg-[#0b0b0b]">
          {/* Background Video */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <video
              src="https://assets.mixkit.co/videos/preview/mixkit-sport-car-driving-on-a-coastal-road-41392-large.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover opacity-25 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0b0b0b]/85 via-[#0b0b0b]/70 to-[#121212]/90" />
          </div>

          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
            <div className="lg:col-span-5 space-y-6">
              <div className="text-xs font-mono uppercase tracking-widest text-[#e60023]">[ SEARCH ENGINE DOMINATION ]</div>
              <h2 className="text-4xl sm:text-6xl md:text-7xl font-extralight uppercase tracking-tighter leading-none">
                GOOGLE <br />
                ADS<span className="text-[#e60023]">.</span>
              </h2>
              <p className="text-white/80 text-base md:text-lg font-light leading-relaxed">
                We target local searches and put your offer in the first five seconds of a YouTube ad.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div 
                onClick={() => setSelectedModalProject(PROJECTS[0])}
                onMouseEnter={() => setCursorHoverText('VIEW')}
                onMouseLeave={() => setCursorHoverText(null)}
                className="relative aspect-video rounded-lg overflow-hidden border border-white/20 shadow-2xl group cursor-pointer bg-black"
              >
                <img 
                  src="/assets/aistudio/Screenshot_2026-12-22_180227_18c69dc5.png" 
                  alt="Google YouTube Ads" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  onError={(e)=>{
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80';
                  }}
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/5 transition-colors" />
                <div className="absolute bottom-4 left-4 bg-black/80 px-3 py-1 rounded text-[10px] font-mono text-[#e60023]">
                  [YouTube Ad Preview Snapshot]
                </div>
              </div>
            </div>
          </div>
        </ScrollBlurSection>

        {/* SECTION 6: VIDEO PRODUCTION */}
        <ScrollBlurSection id="video-production" className="relative flex flex-col justify-center px-6 md:px-20 py-32 overflow-hidden bg-[#121212]">
          {/* Background Video */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <video
              src="/assets/aistudio/Pinterest_03b276ed.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover opacity-20 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#121212]/85 via-[#121212]/70 to-[#0b0b0b]/90" />
          </div>

          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
            <div className="lg:col-span-7 order-2 lg:order-1">
              <div 
                onClick={() => setSelectedModalProject(PROJECTS[0])}
                onMouseEnter={() => setCursorHoverText('VIEW')}
                onMouseLeave={() => setCursorHoverText(null)}
                className="relative aspect-video rounded-lg overflow-hidden border border-white/20 shadow-2xl group cursor-pointer bg-black"
              >
                <img 
                  src="/assets/aistudio/Screenshot_2026-12-22_180215_4bebdab9.png" 
                  alt="Video Production Crew" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  onError={(e)=>{
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1200&q=80';
                  }}
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/5 transition-colors" />
                <div className="absolute bottom-4 left-4 bg-black/80 px-3 py-1 rounded text-[10px] font-mono text-[#e60023]">
                  [In-House Film Crew Doha]
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 space-y-6">
              <div className="text-xs font-mono uppercase tracking-widest text-[#e60023]">[ CINEMATIC CREW ]</div>
              <h2 className="text-4xl sm:text-6xl md:text-7xl font-extralight uppercase tracking-tighter leading-none">
                VIDEO <br />
                PRODUCTION<span className="text-[#e60023]">.</span>
              </h2>
              <p className="text-white/80 text-base md:text-lg font-light leading-relaxed">
                We script, shoot and edit one film for several formats, from a widescreen YouTube ad to a vertical Reel.
              </p>
            </div>
          </div>
        </ScrollBlurSection>

        {/* SECTION 7: META ADS */}
        <ScrollBlurSection id="meta-ads" className="relative flex flex-col justify-center px-6 md:px-20 py-32 overflow-hidden bg-[#0b0b0b]">
          {/* Background Video */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <video
              src="/assets/aistudio/TBC_Complete_Business_Setup_Costs_Explainer_1e642952.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover opacity-20 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0b0b0b]/85 via-[#0b0b0b]/75 to-[#121212]/90" />
          </div>

          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
            <div className="lg:col-span-5 space-y-6">
              <div className="text-xs font-mono uppercase tracking-widest text-[#e60023]">[ SOCIAL CONVERSION ]</div>
              <h2 className="text-4xl sm:text-6xl md:text-7xl font-extralight uppercase tracking-tighter leading-none">
                META <br />
                ADS<span className="text-[#e60023]">.</span>
              </h2>
              <p className="text-white/80 text-base md:text-lg font-light leading-relaxed">
                We test Instagram and Facebook ads to see which bring in bookings and enquiries.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="relative aspect-video rounded-lg overflow-hidden border border-white/20 shadow-2xl bg-black">
                <img 
                  src="/assets/aistudio/Screenshot_2026-12-22_180206_b5bb0ec2.png" 
                  alt="Meta Ads Manager" 
                  className="w-full h-full object-cover"
                  onError={(e)=>{
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80';
                  }}
                />
              </div>
            </div>
          </div>
        </ScrollBlurSection>

        {/* SECTION 8: SEO */}
        <ScrollBlurSection id="seo" className="relative flex flex-col justify-center px-6 md:px-20 py-32 overflow-hidden bg-[#121212]">
          {/* Background Video */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <video
              src="/assets/aistudio/nov_2_lunch_2aec34ca.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover opacity-20 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#121212]/85 via-[#121212]/75 to-[#0b0b0b]/90" />
          </div>

          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
            <div className="lg:col-span-5 space-y-6">
              <div className="text-xs font-mono uppercase tracking-widest text-[#e60023]">[ SEARCH VISIBILITY ]</div>
              <h2 className="text-4xl sm:text-6xl md:text-7xl font-extralight uppercase tracking-tighter leading-none">
                SEO<span className="text-[#e60023]">.</span>
              </h2>
              <p className="text-white/80 text-base md:text-lg font-light leading-relaxed">
                We fix site errors and match page titles and content to searches like “biryani near me”.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="relative aspect-video rounded-lg overflow-hidden border border-white/20 shadow-2xl bg-black">
                <img 
                  src="/assets/aistudio/Screenshot_2026-12-22_180234_d04adbc7.png" 
                  alt="SEO Google Search" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </ScrollBlurSection>

        {/* SECTION 9: FEATURED VERTICAL VIDEOS SHOWCASE (LAYERED STACK -> SIDE LIST) */}
        <LibraryDeckSection
          projects={PROJECTS}
          onSelectProject={setSelectedModalProject}
          onHoverChange={setCursorHoverText}
        />

        {/* SECTION 10: CONTACT & FOOTER */}
        <ScrollBlurSection id="contact" className="relative flex flex-col justify-between py-32 px-6 md:px-16 overflow-hidden bg-[#0b0b0b] border-t border-white/10">
          {/* Background Video */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <video
              src="/assets/aistudio/hala_intrerview_most_expensive_2a0b0f95.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover opacity-20 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0b0b0b]/85 via-[#0b0b0b]/80 to-black/95" />
          </div>

          <div className="max-w-7xl w-full mx-auto my-auto grid grid-cols-1 lg:grid-cols-2 gap-16 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-3 h-3 bg-[#e60023] rounded-full animate-ping" />
                <span className="text-xs uppercase tracking-widest text-[#e60023] font-light">Doha Studio HQ</span>
              </div>
              <h2 className="text-4xl md:text-7xl font-extralight uppercase tracking-tight leading-none mb-6">
                SKIP THE HESITATION. <br />
                COME SAY HI.
              </h2>
              <div className="flex flex-col gap-3 font-mono text-sm text-white/80 font-light">
                <a href="mailto:doha@heygency.com" className="hover:text-[#e60023] transition-colors flex items-center gap-3">
                  <Mail className="w-5 h-5 text-[#e60023]" /> doha@heygency.com
                </a>
                <a href="tel:+97430908039" className="hover:text-[#e60023] transition-colors flex items-center gap-3">
                  <Phone className="w-5 h-5 text-[#e60023]" /> +974 3090 8039 (Doha HQ)
                </a>
              </div>
            </div>

            <div className="border border-white/10 p-8 md:p-12 rounded-sm bg-black/60 backdrop-blur-md flex flex-col justify-between shadow-2xl space-y-8">
              <div>
                <h4 className="text-xs uppercase tracking-widest text-[#e60023] font-light mb-6">[Qatar Office Location]</h4>
                <div className="space-y-4 text-sm">
                  <div>
                    <p className="font-light text-white mb-1 text-base">Doha, Qatar</p>
                    <p className="text-white/70 font-mono text-xs leading-relaxed">
                      WEST BAY / LUSAIL MARINA TOWER 4, DOHA, QATAR
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <button
                  onClick={() => setContactModalOpen(true)}
                  onMouseEnter={() => setCursorHoverText('Say Hi')}
                  onMouseLeave={() => setCursorHoverText(null)}
                  className="text-xs font-mono uppercase tracking-widest text-white hover:text-[#e60023] transition-colors"
                >
                  [ SEND A BRIEF → ]
                </button>
                <span className="text-[11px] font-mono text-white/40 uppercase tracking-widest">
                  DOHA • GMT+3
                </span>
              </div>
            </div>
          </div>
        </ScrollBlurSection>

        {/* SECTION 11: EDITORIAL FOOTER */}
        <ScrollBlurSection id="footer" className="relative flex flex-col justify-between pt-24 pb-10 px-6 md:px-14 overflow-hidden bg-[#070707] border-t border-white/10">
          {/* Background Video */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <video
              src="/assets/aistudio/Pinterest_03b276ed.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover opacity-15 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0b0b0b]/90 via-[#070707]/85 to-black" />
          </div>

          <footer className="max-w-7xl w-full mx-auto flex-1 flex flex-col justify-between relative z-10 space-y-16">
            {/* Top 4-Column Directory */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-12 pt-8">
              {/* Brand Column */}
              <div className="lg:col-span-4 space-y-5">
                <img
                  src="/assets/aistudio/Screenshot_2026-12-22_180155_ab117a44.png"
                  alt="Heygency Logo"
                  className="h-8 object-contain"
                />
                <p className="text-xs md:text-sm text-white/65 font-extralight leading-relaxed max-w-xs">
                  Digital marketing and in-house film production studio in Doha, Qatar. Crafting high-converting ads, reels, and campaigns.
                </p>
                <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-white/50">
                  <span className="w-2 h-2 rounded-full bg-[#e60023]" />
                  <span>Active Production Hub • Doha, Qatar</span>
                </div>
              </div>

              {/* Navigation Index */}
              <div className="lg:col-span-2 space-y-4">
                <div className="text-[10px] font-mono uppercase tracking-widest text-[#e60023]">[ INDEX ]</div>
                <ul className="space-y-2.5 text-xs font-mono uppercase tracking-wider text-white/75">
                  <li><button onClick={() => scrollToSection('hero')} className="hover:text-white transition-colors">Home</button></li>
                  <li><button onClick={() => scrollToSection('partner')} className="hover:text-white transition-colors">Partner</button></li>
                  <li><button onClick={() => scrollToSection('briefs')} className="hover:text-white transition-colors">Clients</button></li>
                  <li><button onClick={() => scrollToSection('made-in-doha')} className="hover:text-white transition-colors">Made in Doha</button></li>
                  <li><button onClick={() => scrollToSection('reels')} className="hover:text-white transition-colors">Work & Reels</button></li>
                  <li><button onClick={() => setContactModalOpen(true)} className="hover:text-[#e60023] transition-colors">Contact Us</button></li>
                </ul>
              </div>

              {/* Services */}
              <div className="lg:col-span-3 space-y-4">
                <div className="text-[10px] font-mono uppercase tracking-widest text-[#e60023]">[ CAPABILITIES ]</div>
                <ul className="space-y-2.5 text-xs font-light text-white/75">
                  <li><button onClick={() => scrollToSection('google-ads')} className="hover:text-white transition-colors">Google & YouTube Ads</button></li>
                  <li><button onClick={() => scrollToSection('video-production')} className="hover:text-white transition-colors">In-House Video Production</button></li>
                  <li><button onClick={() => scrollToSection('meta-ads')} className="hover:text-white transition-colors">Meta & Instagram Campaigns</button></li>
                  <li><button onClick={() => scrollToSection('seo')} className="hover:text-white transition-colors">Technical & Local SEO</button></li>
                  <li><button onClick={() => scrollToSection('reels')} className="hover:text-white transition-colors">Commercial Vertical Reels</button></li>
                </ul>
              </div>

              {/* Contact & Socials */}
              <div className="lg:col-span-3 space-y-4">
                <div className="text-[10px] font-mono uppercase tracking-widest text-[#e60023]">[ DOHA STUDIO ]</div>
                <div className="space-y-2 text-xs font-mono text-white/75 font-light">
                  <a href="mailto:info@heygencyfilms.com" className="block hover:text-white transition-colors">info@heygencyfilms.com</a>
                  <a href="mailto:doha@heygency.com" className="block hover:text-white transition-colors">doha@heygency.com</a>
                  <a href="tel:+97430908039" className="block hover:text-[#e60023] transition-colors">+974 3090 8039</a>
                  <p className="text-[11px] text-white/50 pt-1 leading-relaxed">
                    West Bay / Lusail Marina Tower 4, Doha, Qatar
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 pt-2 text-[10px] font-mono uppercase tracking-widest text-white/60">
                  <a href="#instagram" onClick={(e) => { e.preventDefault(); showToast('@heygencyfilms on Instagram'); }} className="hover:text-[#e60023] transition-colors">[ IG ]</a>
                  <a href="#twitter" onClick={(e) => { e.preventDefault(); showToast('@heygencyfilms on X/Twitter'); }} className="hover:text-[#e60023] transition-colors">[ X ]</a>
                  <a href="#facebook" onClick={(e) => { e.preventDefault(); showToast('Heygency Doha on Facebook'); }} className="hover:text-[#e60023] transition-colors">[ FB ]</a>
                  <a href="#youtube" onClick={(e) => { e.preventDefault(); showToast('Heygency Films on YouTube'); }} className="hover:text-[#e60023] transition-colors">[ YT ]</a>
                </div>
              </div>
            </div>

            {/* Oversized Monumental Editorial Wordmark */}
            <div className="border-y border-white/10 py-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="text-5xl sm:text-7xl md:text-8xl font-extralight uppercase tracking-tighter leading-none text-white/90">
                HEY<span className="editorial-serif italic font-light text-white/75 lowercase pr-1">gency</span>
                <span className="text-[#e60023]">.</span>
              </div>
              <button
                onClick={() => scrollToSection('hero')}
                onMouseEnter={() => setCursorHoverText('Top')}
                onMouseLeave={() => setCursorHoverText(null)}
                className="self-start md:self-auto text-[11px] font-mono uppercase tracking-widest text-white/70 hover:text-white border border-white/15 hover:border-[#e60023]/60 px-4 py-2 rounded-sm transition-colors"
              >
                [ BACK TO TOP ↑ ]
              </button>
            </div>

            {/* Bottom Legal Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] font-mono text-white/45 uppercase tracking-widest">
              <div>© {new Date().getFullYear()} Heygency Qatar • Made in Doha</div>
              <div className="flex items-center gap-6">
                <a href="#terms" onClick={(e) => { e.preventDefault(); showToast('Heygency Qatar Terms & Conditions'); }} className="hover:text-white transition-colors">[ TERMS ]</a>
                <a href="#privacy" onClick={(e) => { e.preventDefault(); showToast('Heygency Privacy Policy'); }} className="hover:text-white transition-colors">[ PRIVACY ]</a>
              </div>
            </div>
          </footer>
        </ScrollBlurSection>

      </main>

      {/* PROJECT DETAIL MODAL */}
      {selectedModalProject && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 md:p-8 animate-fadeIn">
          <div className="border border-white/20 bg-black/90 max-w-4xl w-full rounded-lg overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
            <div className="p-4 md:p-6 border-b border-white/10 flex items-center justify-between">
              <div>
                <span className="text-xs uppercase tracking-widest text-[#e60023] font-light">[{selectedModalProject.category}]</span>
                <h2 className="text-2xl md:text-3xl font-light uppercase">{selectedModalProject.title}</h2>
              </div>
              <button 
                onClick={() => setSelectedModalProject(null)}
                className="bg-white/10 hover:bg-[#e60023] text-white p-2 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-4 md:p-6 overflow-y-auto space-y-6">
              <div className="aspect-[9/16] max-h-[70vh] w-full bg-black rounded overflow-hidden relative shadow-inner flex items-center justify-center">
                <video 
                  src={selectedModalProject.videoUrl} 
                  controls 
                  autoPlay 
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-white/10">
                <div>
                  <div className="text-[10px] uppercase font-mono text-white/40 tracking-widest">Production</div>
                  <div className="text-sm font-light mt-1 text-white">{selectedModalProject.mobility}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-mono text-white/40 tracking-widest">Director</div>
                  <div className="text-sm font-light mt-1 text-[#e60023]">{selectedModalProject.director}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-mono text-white/40 tracking-widest">Location</div>
                  <div className="text-sm font-light mt-1 text-white">Doha, Qatar</div>
                </div>
              </div>

              {selectedModalProject.description && (
                <div className="border border-white/10 p-4 rounded bg-black/40">
                  <div className="text-xs uppercase font-mono text-[#e60023] tracking-widest mb-1 font-light">Overview</div>
                  <p className="text-white/80 text-sm leading-relaxed">{selectedModalProject.description}</p>
                </div>
              )}
            </div>

            <div className="p-4 md:p-6 border-t border-white/10 bg-black/50 flex justify-end">
              <button 
                onClick={() => setSelectedModalProject(null)}
                className="bg-[#e60023] hover:bg-[#ff0033] text-white px-6 py-2 rounded text-xs uppercase tracking-widest font-light transition-colors"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONTACT MODAL */}
      {contactModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 md:p-8 animate-fadeIn">
          <div className="border border-white/20 bg-black/90 max-w-md w-full rounded-lg p-8 relative shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-xl font-light uppercase tracking-widest text-[#e60023]">[ CONTACT US ]</h3>
              <button onClick={() => setContactModalOpen(false)} className="text-white hover:text-[#e60023]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-xs text-white/70">Ready to start your production in Doha? Get in touch with our executive producers directly.</p>
              <div className="space-y-2">
                <input type="text" placeholder="Your Name" className="w-full bg-black/50 border border-white/20 px-4 py-2.5 rounded text-xs text-white placeholder-white/40 focus:border-[#e60023] outline-none" />
                <input type="email" placeholder="Email Address" className="w-full bg-black/50 border border-white/20 px-4 py-2.5 rounded text-xs text-white placeholder-white/40 focus:border-[#e60023] outline-none" />
                <textarea rows={3} placeholder="Project Brief / Details" className="w-full bg-black/50 border border-white/20 px-4 py-2.5 rounded text-xs text-white placeholder-white/40 focus:border-[#e60023] outline-none resize-none" />
              </div>
              <button 
                onClick={() => { showToast('Thank you! Your inquiry has been sent to Heygency Doha.'); setContactModalOpen(false); }}
                className="w-full bg-[#e60023] text-white py-3 rounded text-xs uppercase tracking-widest font-light hover:bg-[#ff0033] transition-colors shadow-xl"
              >
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INLINE TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0b0b0b]/95 border border-[#e60023]/60 text-white px-5 py-3 rounded-sm text-xs font-light tracking-wider shadow-2xl animate-blur-in">
          {toastMessage}
        </div>
      )}

    </div>
  );
}
