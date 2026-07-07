import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Box, Typography, Button, Container, Paper, useTheme, IconButton
} from '@mui/material';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

// ── Data ──

const HOW_IT_WORKS = [
  { step: '01', title: 'Configure Your Grids', desc: 'Set up project grids for features, dependencies, milestones, and resources. Customize fields to match your workflow.' },
  { step: '02', title: 'Track in Real-Time', desc: 'Monitor progress across every dimension with live updates, version control, and intelligent status indicators.' },
  { step: '03', title: 'Deliver with Confidence', desc: 'Generate reports, export to any format, and keep stakeholders aligned from kickoff to delivery.' },
];

const FEATURES = [
  { title: 'Project Dashboard', desc: 'Comprehensive project overview with real-time status tracking, version management, and granular grid controls.', icon: '⬡' },
  { title: 'Dynamic Questionnaires', desc: 'Create, assign, and track intelligent questionnaires that adapt based on previous responses.', icon: '◆' },
  { title: 'Features Grid', desc: 'Plan and track features with a powerful grid interface. Prioritize, scope, and manage deliverables.', icon: '✦' },
  { title: 'Dependency Mapping', desc: 'Visualize and manage project dependencies to identify critical paths and potential bottlenecks.', icon: '◈' },
  { title: 'Project Scheduling', desc: 'Timeline-based scheduling with milestone tracking and automated progress calculations.', icon: '◉' },
  { title: 'Assumption Tracking', desc: 'Document and track project assumptions to prevent scope creep and manage risks.', icon: '▣' },
  { title: 'Resource Allocation', desc: 'Assign resources efficiently across projects with workload balancing and availability tracking.', icon: '◐' },
  { title: 'Role-Based Access', desc: 'Secure role management with Admin and Project Manager roles. Granular access control.', icon: '◇' },
  { title: 'Multi-format Export', desc: 'Export any grid to Word, Excel, or PDF. Perfect for client reports and stakeholder presentations.', icon: '▤' },
  { title: 'Version Control', desc: 'Full version management for projects. Create, copy, and manage multiple project iterations.', icon: '⇄' },
  { title: 'Technical Stack', desc: 'Define and manage your technical architecture, frameworks, and infrastructure decisions.', icon: '⚙' },
  { title: 'Milestone Tracking', desc: 'Set and track project milestones with clear visual indicators and progress reports.', icon: '⌖' },
];

const BENEFITS = [
  { number: '01', title: 'Complete Visibility', desc: 'Get a 360-degree view of your project with interconnected grids covering every aspect of project management.', color: '#7c73ff' },
  { number: '02', title: 'Streamlined Workflows', desc: 'Reduce administrative overhead with intelligent workflows that connect planning, tracking, and reporting.', color: '#a060ff' },
  { number: '03', title: 'Data-Driven Decisions', desc: 'Make informed decisions with real-time data from all project dimensions in one unified platform.', color: '#c070ff' },
  { number: '04', title: 'Team Collaboration', desc: 'Enable seamless collaboration between project managers, team members, and stakeholders.', color: '#ff70d0' },
];

const STATS = [
  { number: 12, suffix: '', label: 'Integrated Grids' },
  { number: 2, suffix: '', label: 'User Roles' },
  { number: 3, suffix: '', label: 'Export Formats' },
  { number: 100, suffix: '%', label: 'Customizable' },
];

const FLOATING_SHAPES = [
  { type: 'circle', size: 60, top: '15%', left: '8%', duration: 8, delay: 0 },
  { type: 'square', size: 40, top: '70%', left: '5%', duration: 11, delay: 1 },
  { type: 'triangle', size: 50, top: '25%', right: '10%', duration: 9, delay: 2 },
  { type: 'circle', size: 30, top: '60%', right: '6%', duration: 7, delay: 0.5 },
  { type: 'diamond', size: 45, top: '40%', left: '50%', duration: 12, delay: 3 },
  { type: 'circle', size: 20, top: '80%', left: '40%', duration: 6, delay: 1.5 },
];

// ── Shared CSS keyframes ──

const keyframes = `
@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  33% { transform: translateY(-12px) rotate(1deg); }
  66% { transform: translateY(6px) rotate(-1deg); }
}
@keyframes float-slow {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-18px) rotate(2deg); }
}
@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 20px rgba(124,115,255,0.2); }
  50% { box-shadow: 0 0 40px rgba(124,115,255,0.4), 0 0 60px rgba(124,115,255,0.1); }
}
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
@keyframes spin-gradient {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
@keyframes fade-up {
  from { opacity: 0; transform: translateY(30px) scale(0.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes slide-in-left {
  from { opacity: 0; transform: translateX(-40px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes count-pop {
  0% { transform: scale(0.5); opacity: 0; }
  60% { transform: scale(1.1); }
  100% { transform: scale(1); opacity: 1; }
}
@keyframes blink-cursor {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}
`;

// ── Hooks ──

function useScrollProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return progress;
}

function useScrollToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 500);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  return { show, scrollToTop };
}

function useAnimatedCounter(ref, target, suffix = '') {
  const [display, setDisplay] = useState('0');
  const counted = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let rafId;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !counted.current) {
          counted.current = true;
          const duration = 1500;
          const start = performance.now();
          const animate = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * target);
            setDisplay(current + suffix);
            if (progress < 1) rafId = requestAnimationFrame(animate);
          };
          rafId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [ref, target, suffix]);

  return display;
}

function useMouseGlow(ref) {
  const [pos, setPos] = useState({ x: -200, y: -200 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    };
    const onLeave = () => setPos({ x: -200, y: -200 });
    el.addEventListener('mousemove', onMove, { passive: true });
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, [ref]);
  return pos;
}

function useTypewriter(text, speed = 55, delay = 600) {
  const [displayed, setDisplayed] = useState('');
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  useEffect(() => {
    if (!started) return;
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(interval);
    }, speed);
    return () => clearInterval(interval);
  }, [started, text, speed]);

  return displayed;
}

// ── Sub-components ──

function FloatingShapes({ isDark }) {
  return (
    <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
      {FLOATING_SHAPES.map((s, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            top: s.top,
            left: s.left,
            right: s.right,
            width: s.size,
            height: s.size,
            borderRadius: s.type === 'circle' ? '50%' : s.type === 'diamond' ? '4px' : s.type === 'square' ? 3 : 0,
            background: s.type === 'circle'
              ? `radial-gradient(circle at 30% 30%, ${isDark ? 'rgba(124,115,255,0.15)' : 'rgba(91,90,255,0.1)'}, transparent)`
              : 'transparent',
            border: s.type !== 'circle' ? `1.5px solid ${isDark ? 'rgba(124,115,255,0.15)' : 'rgba(91,90,255,0.12)'}` : 'none',
            transform: s.type === 'triangle' ? 'rotate(45deg)' : s.type === 'diamond' ? 'rotate(45deg)' : 'none',
            animation: `float ${s.duration}s ease-in-out ${s.delay}s infinite`,
            opacity: 0.6,
            '&::before': s.type === 'triangle' ? {
              content: '""',
              position: 'absolute',
              inset: -18,
              border: `1.5px solid ${isDark ? 'rgba(124,115,255,0.12)' : 'rgba(91,90,255,0.1)'}`,
              borderRadius: 2,
              transform: 'rotate(0deg)',
            } : {},
          }}
        />
      ))}
    </Box>
  );
}

function ScrollProgress({ progress }) {
  return (
    <Box sx={{ position: 'fixed', top: 0, left: 0, right: 0, height: 3, zIndex: 9999, bgcolor: 'transparent' }}>
      <Box sx={{ height: '100%', width: `${progress * 100}%`, background: 'linear-gradient(90deg, #7c73ff, #a060ff, #c070ff)', transition: 'width 0.1s linear', borderRadius: '0 2px 2px 0' }} />
    </Box>
  );
}

function DashboardMockup({ isDark, visible }) {
  const bg = isDark ? '#111125' : '#ffffff';
  const border = isDark ? 'rgba(124,115,255,0.12)' : 'rgba(0,0,0,0.07)';
  const textCol = isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.5)';
  const accent = '#7c73ff';
  const accentLight = isDark ? 'rgba(124,115,255,0.15)' : 'rgba(124,115,255,0.08)';
  const gridBorder = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';
  const green = '#34d399';
  const yellow = '#f59e0b';

  return (
    <Box sx={{
      position: 'relative',
      width: '100%', maxWidth: 480, mx: 'auto',
      animation: visible?.hero ? 'fade-up 1s 0.15s cubic-bezier(0.22,1,0.36,1) both' : 'none',
    }}>
      <svg viewBox="0 0 460 380" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: 'auto' }}>
        <rect x="2" y="2" width="456" height="376" rx="12" fill={bg} stroke={border} strokeWidth="1.5" />
        <rect x="2" y="2" width="456" height="36" rx="12" fill={isDark ? '#0d0d1a' : '#f8f9fa'} />
        <rect x="2" y="24" width="456" height="14" fill={isDark ? '#0d0d1a' : '#f8f9fa'} />
        <circle cx="24" cy="20" r="5" fill="#ff5f57" />
        <circle cx="42" cy="20" r="5" fill="#febc2e" />
        <circle cx="60" cy="20" r="5" fill="#28c840" />
        <text x="100" y="23" fill={textCol} fontSize="10" fontFamily="Inter, sans-serif" fontWeight="600">ProjectPro Dashboard</text>

        <rect x="0" y="36" width="110" height="342" fill={isDark ? '#0a0a14' : '#f8f9fa'} rx="0" />
        {['Dashboard', 'Features', 'Milestones', 'Resources', 'Schedule'].map((item, i) => (
          <g key={i}>
            <rect x="12" y={52 + i * 40} width="86" height="30" rx="6" fill={i === 0 ? accentLight : 'transparent'} />
            <text x="24" y={72 + i * 40} fill={i === 0 ? accent : textCol} fontSize="9" fontFamily="Inter, sans-serif" fontWeight={i === 0 ? '700' : '500'}>{item}</text>
          </g>
        ))}

        <rect x="128" y="52" width="100" height="56" rx="8" fill={accentLight} stroke={border} strokeWidth="1" />
        <text x="140" y="72" fill={textCol} fontSize="8" fontFamily="Inter, sans-serif">Active Projects</text>
        <text x="140" y="94" fill={accent} fontSize="22" fontFamily="Inter, sans-serif" fontWeight="800">24</text>

        <rect x="238" y="52" width="100" height="56" rx="8" fill={isDark ? 'rgba(52,211,153,0.06)' : 'rgba(52,211,153,0.05)'} stroke={border} strokeWidth="1" />
        <text x="250" y="72" fill={textCol} fontSize="8" fontFamily="Inter, sans-serif">Completed</text>
        <text x="250" y="94" fill={green} fontSize="22" fontFamily="Inter, sans-serif" fontWeight="800">156</text>

        <rect x="348" y="52" width="96" height="56" rx="8" fill={isDark ? 'rgba(245,158,11,0.06)' : 'rgba(245,158,11,0.04)'} stroke={border} strokeWidth="1" />
        <text x="360" y="72" fill={textCol} fontSize="8" fontFamily="Inter, sans-serif">In Progress</text>
        <text x="360" y="94" fill={yellow} fontSize="22" fontFamily="Inter, sans-serif" fontWeight="800">12</text>

        <rect x="128" y="120" width="316" height="140" rx="8" fill={isDark ? 'rgba(124,115,255,0.02)' : 'rgba(124,115,255,0.01)'} stroke={border} strokeWidth="1" />
        <text x="142" y="144" fill={textCol} fontSize="8" fontFamily="Inter, sans-serif" fontWeight="700">Project</text>
        <text x="240" y="144" fill={textCol} fontSize="8" fontFamily="Inter, sans-serif" fontWeight="700">Status</text>
        <text x="310" y="144" fill={textCol} fontSize="8" fontFamily="Inter, sans-serif" fontWeight="700">Progress</text>
        <text x="400" y="144" fill={textCol} fontSize="8" fontFamily="Inter, sans-serif" fontWeight="700">Due</text>
        <line x1="128" y1="150" x2="444" y2="150" stroke={gridBorder} strokeWidth="1" />

        {[
          ['CRM Platform', green, '75%', 'Dec 15'],
          ['Mobile App', yellow, '45%', 'Jan 10'],
          ['Data Pipeline', green, '90%', 'Nov 28'],
        ].map((row, ri) => (
          <g key={ri}>
            <rect x="128" y={154 + ri * 28} width="316" height="28" fill={ri % 2 === 0 ? (isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)') : 'transparent'} />
            <text x="142" y={172 + ri * 28} fill={isDark ? 'rgba(255,255,255,0.8)' : '#111'} fontSize="9" fontFamily="Inter, sans-serif" fontWeight="600">{row[0]}</text>
            <circle cx="252" cy={166 + ri * 28} r="4" fill={row[1]} />
            <text x="262" y={172 + ri * 28} fill={textCol} fontSize="9" fontFamily="Inter, sans-serif">{row[1] === green ? 'On Track' : 'At Risk'}</text>
            <rect x="315" y={163 + ri * 28} width="55" height="6" rx="3" fill={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'} />
            <rect x="315" y={163 + ri * 28} width={parseInt(row[2]) * 0.55} height="6" rx="3" fill={row[1]} />
            <text x="400" y={172 + ri * 28} fill={textCol} fontSize="9" fontFamily="Inter, sans-serif">{row[3]}</text>
          </g>
        ))}

        <rect x="128" y="274" width="150" height="88" rx="8" fill={isDark ? 'rgba(124,115,255,0.02)' : 'rgba(124,115,255,0.01)'} stroke={border} strokeWidth="1" />
        <text x="140" y="294" fill={textCol} fontSize="8" fontFamily="Inter, sans-serif" fontWeight="700">Weekly Activity</text>
        {[40, 65, 30, 80, 55, 70, 45].map((h, i) => (
          <rect key={i} x={142 + i * 19} y={330 - h * 0.55} width="12" height={h * 0.55} rx="2" fill={accent} opacity={0.6 + i * 0.05} />
        ))}

        <rect x="290" y="274" width="154" height="88" rx="8" fill={isDark ? 'rgba(124,115,255,0.02)' : 'rgba(124,115,255,0.01)'} stroke={border} strokeWidth="1" />
        <text x="302" y="294" fill={textCol} fontSize="8" fontFamily="Inter, sans-serif" fontWeight="700">Team Members</text>
        {['#7c73ff', '#a060ff', '#c070ff', '#ff70d0'].map((c, i) => (
          <g key={i}>
            <circle cx={310 + i * 28} cy="320" r="10" fill={c} opacity={0.8} />
            <text x={310 + i * 28} y="323" fill="#fff" fontSize="8" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="700">{['AK', 'JR', 'ML', 'SP'][i]}</text>
          </g>
        ))}
        <circle cx={317} cy="313" r="3" fill={green} stroke={bg} strokeWidth="1.5" />
        <circle cx={345} cy="313" r="3" fill={green} stroke={bg} strokeWidth="1.5" />
        <circle cx={373} cy="313" r="3" fill={green} stroke={bg} strokeWidth="1.5" />
        <circle cx={401} cy="313" r="3" fill={textCol} stroke={bg} strokeWidth="1.5" />
      </svg>
      <Box sx={{
        position: 'absolute', top: '20%', left: '10%', right: '10%', bottom: '20%',
        background: `radial-gradient(ellipse at center, ${isDark ? 'rgba(124,115,255,0.06)' : 'rgba(124,115,255,0.03)'}, transparent 70%)`,
        pointerEvents: 'none', zIndex: -1,
        animation: 'float-slow 6s ease-in-out infinite',
      }} />
    </Box>
  );
}

function BackToTop({ show, onClick }) {
  return (
    <IconButton
      onClick={onClick}
      sx={{
        position: 'fixed', bottom: 28, right: 28, zIndex: 9999,
        bgcolor: 'rgba(124,115,255,0.12)', backdropFilter: 'blur(8px)',
        border: '1px solid rgba(124,115,255,0.2)',
        color: '#fff',
        width: 44, height: 44,
        opacity: show ? 1 : 0,
        transform: show ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.8)',
        transition: 'all 0.35s cubic-bezier(0.22,1,0.36,1)',
        pointerEvents: show ? 'auto' : 'none',
        '&:hover': { bgcolor: 'rgba(124,115,255,0.25)', boxShadow: '0 0 20px rgba(124,115,255,0.3)' },
      }}
    >
      <KeyboardArrowUpIcon />
    </IconButton>
  );
}

// ── Main component ──

export default function LandingPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const progress = useScrollProgress();
  const { show: showBackToTop, scrollToTop } = useScrollToTop();

  const heroRef = useRef(null);
  const statsRef = useRef(null);
  const featuresRef = useRef(null);
  const benefitsRef = useRef(null);
  const ctaRef = useRef(null);

  const mousePos = useMouseGlow(heroRef);

  const [visible, setVisible] = useState({});
  const [hoveredFeature, setHoveredFeature] = useState(null);
  const [hoveredBenefit, setHoveredBenefit] = useState(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) setVisible(p => ({ ...p, [e.target.dataset.section]: true }));
        });
      },
      { threshold: 0.08 }
    );
    document.querySelectorAll('[data-section]').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Stat counters
  const stat0 = useRef(null), stat1 = useRef(null), stat2 = useRef(null), stat3 = useRef(null);
  const counter0 = useAnimatedCounter(stat0, 12);
  const counter1 = useAnimatedCounter(stat1, 2);
  const counter2 = useAnimatedCounter(stat2, 3);
  const counter3 = useAnimatedCounter(stat3, 100, '%');
  const statRefs = [stat0, stat1, stat2, stat3];
  const counters = [counter0, counter1, counter2, counter3];

  const typedText = useTypewriter('Projects with Precision', 55, 400);

  const accentGrad = 'linear-gradient(135deg, #8b7aff 0%, #b070ff 50%, #d080ff 100%)';
  const surfaceBg = isDark ? 'rgba(120,100,255,0.04)' : theme.palette.background.paper;

  const sectionHeader = (section) => ({
    textAlign: 'center', mb: 7, '& > *': { animation: visible[section] ? 'fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both' : 'none' },
    '& > *:nth-of-type(2)': { animationDelay: '0.12s' },
    '& > *:nth-of-type(3)': { animationDelay: '0.24s' },
  });

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', color: 'text.primary' }}>
      <style>{keyframes}</style>

      <ScrollProgress progress={progress} />
      <BackToTop show={showBackToTop} onClick={scrollToTop} />

      {/* ════════════ HERO ════════════ */}
      <Box
        ref={heroRef}
        data-section="hero"
        sx={{
          minHeight: { xs: '90vh', md: '100vh' },
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          textAlign: 'center', px: 3, position: 'relative', overflow: 'hidden',
        }}
      >
        <FloatingShapes isDark={isDark} />

        {/* Mouse-following glow */}
        <Box
          sx={{
            position: 'absolute', pointerEvents: 'none',
            width: 500, height: 500,
            borderRadius: '50%',
            background: `radial-gradient(circle at center, ${isDark ? 'rgba(124,115,255,0.08)' : 'rgba(91,90,255,0.04)'}, transparent 65%)`,
            transform: `translate(${mousePos.x - 250}px, ${mousePos.y - 250}px)`,
            transition: 'transform 0.6s cubic-bezier(0.22,1,0.36,1)',
            zIndex: 1,
          }}
        />

        {/* Background gradient */}
        <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0,
          background: isDark
            ? 'radial-gradient(ellipse 80% 50% at 50% -5%, rgba(124,115,255,0.18) 0%, transparent 65%), radial-gradient(ellipse 50% 40% at 80% 80%, rgba(192,112,255,0.06) 0%, transparent 60%)'
            : 'radial-gradient(ellipse 80% 50% at 50% -5%, rgba(91,90,255,0.08) 0%, transparent 65%)'
        }} />

        <Box sx={{
          position: 'relative', zIndex: 2,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: { xs: 6, md: 8 },
          alignItems: 'center',
          width: '100%',
          maxWidth: 1100,
          mx: 'auto',
        }}>
          {/* Left: Text content */}
          <Box sx={{
            textAlign: { xs: 'center', md: 'left' },
            animation: visible.hero ? 'fade-up 0.8s cubic-bezier(0.22,1,0.36,1) both' : 'none',
          }}>
            {/* Badge */}
            <Box sx={{
              display: 'inline-flex', alignItems: 'center', gap: 1.5, px: 2.5, py: 0.75, borderRadius: 99,
              border: `1px solid ${isDark ? 'rgba(124,115,255,0.25)' : 'rgba(91,90,255,0.2)'}`,
              bgcolor: isDark ? 'rgba(124,115,255,0.07)' : 'rgba(91,90,255,0.06)', mb: 4,
              animation: 'slide-in-left 0.6s cubic-bezier(0.22,1,0.36,1) both',
            }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main', animation: 'pulse-glow 2s ease-in-out infinite' }} />
              <Typography variant="caption" fontWeight={800} sx={{ letterSpacing: '0.12em', color: 'primary.main', textTransform: 'uppercase' }}>
                Intelligent Project Management
              </Typography>
            </Box>

            {/* Headline */}
            <Typography variant="h1" fontWeight={900} sx={{
              fontSize: { xs: '2.4rem', sm: '3.2rem', md: '4.2rem' },
              letterSpacing: '-0.04em', lineHeight: 1.12, mb: 2, color: 'text.primary',
            }}>
              Plan, Track, and Deliver<br />
              <Box component="span" sx={{
                background: accentGrad,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundSize: '200% auto',
                animation: 'shimmer 3s linear infinite',
                filter: 'drop-shadow(0 0 12px rgba(139,122,255,0.3))',
                display: 'inline-block',
              }}>
                {typedText}
                <Box component="span" sx={{
                  display: 'inline-block',
                  width: 3, height: { xs: '1.8rem', md: '2.4rem' },
                  bgcolor: 'primary.main',
                  ml: 0.5,
                  animation: 'blink-cursor 1s step-end infinite',
                  verticalAlign: 'text-bottom',
                }} />
              </Box>
            </Typography>

            {/* Subtitle */}
            <Typography variant="body1" fontWeight={500} sx={{
              maxWidth: 480, mx: { xs: 'auto', md: 0 }, mb: 5,
              fontSize: { xs: '1rem', md: '1.1rem' },
              lineHeight: 1.8, color: 'text.secondary',
              opacity: 0, animation: 'fade-up 0.7s 0.3s cubic-bezier(0.22,1,0.36,1) both',
            }}>
              From requirements to delivery — manage projects, track dependencies, allocate resources, and deliver with confidence.
            </Typography>

            {/* Buttons */}
            <Box sx={{
              display: 'flex', gap: 2, justifyContent: { xs: 'center', md: 'flex-start' }, flexWrap: 'wrap',
              opacity: 0, animation: 'fade-up 0.7s 0.45s cubic-bezier(0.22,1,0.36,1) both',
            }}>
              <Button component={Link} to="/login" variant="contained" size="large" sx={{
                px: 4, py: 1.6, fontSize: '0.95rem',
                background: accentGrad,
                boxShadow: '0 4px 24px rgba(139,122,255,0.35)',
                animation: 'pulse-glow 3s ease-in-out infinite',
                '&:hover': { boxShadow: '0 8px 36px rgba(139,122,255,0.55)', transform: 'translateY(-2px)' },
                transition: 'all 0.25s ease',
              }}>
                Get Started &nbsp;&rarr;
              </Button>
              <Button href="#features" variant="outlined" size="large" sx={{
                px: 4, py: 1.6, fontSize: '0.95rem',
                borderColor: isDark ? 'rgba(139,122,255,0.4)' : 'rgba(91,90,255,0.35)',
                color: 'text.primary',
                backdropFilter: 'blur(4px)',
                '&:hover': { borderColor: 'primary.main', bgcolor: isDark ? 'rgba(124,115,255,0.12)' : 'rgba(91,90,255,0.08)', transform: 'translateY(-2px)' },
                transition: 'all 0.25s ease',
              }}>
                Explore Features
              </Button>
            </Box>
          </Box>

          {/* Right: Dashboard illustration */}
          <DashboardMockup isDark={isDark} visible={visible} />
        </Box>
      </Box>

      {/* ════════════ STATS ════════════ */}
      <Box ref={statsRef} data-section="stats" sx={{
        borderTop: `1px solid ${theme.palette.divider}`,
        borderBottom: `1px solid ${theme.palette.divider}`,
        py: 5,
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""', position: 'absolute', inset: 0,
          background: isDark
            ? 'linear-gradient(90deg, transparent, rgba(124,115,255,0.03), transparent)'
            : 'linear-gradient(90deg, transparent, rgba(91,90,255,0.02), transparent)',
          pointerEvents: 'none',
        }
      }}>
        <Container maxWidth="md">
          <Box sx={{
            display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 0,
            border: `1px solid ${theme.palette.divider}`, borderRadius: 2, overflow: 'hidden',
            position: 'relative',
          }}>
            {STATS.map((s, i) => (
              <Box
                key={i}
                ref={statRefs[i]}
                sx={{
                  textAlign: 'center', py: 4, px: 2,
                  bgcolor: surfaceBg,
                  borderRight: i < 3 ? `1px solid ${theme.palette.divider}` : 'none',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    bgcolor: isDark ? 'rgba(124,115,255,0.08)' : 'rgba(91,90,255,0.04)',
                    '& .stat-number': { transform: 'scale(1.08)' },
                  },
                }}
              >
                <Typography
                  className="stat-number"
                  variant="h2" fontWeight={900}
                  sx={{
                    background: accentGrad,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    letterSpacing: '-0.05em', mb: 0.5, fontSize: { xs: '2rem', md: '2.8rem' },
                    transition: 'transform 0.3s ease',
                    animation: counters[i] !== '0' ? 'count-pop 0.4s cubic-bezier(0.22,1,0.36,1) both' : 'none',
                  }}
                >
                  {counters[i]}
                </Typography>
                <Typography variant="caption" sx={{
                  color: 'text.secondary', fontWeight: 700,
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                }}>
                  {s.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>

      {/* ════════════ FEATURES ════════════ */}
      <Box id="features" ref={featuresRef} data-section="features" sx={{ py: { xs: 8, md: 12 }, position: 'relative' }}>
        <Container maxWidth="lg">
          <Box sx={sectionHeader('features')}>
            <Typography variant="overline" fontWeight={800} sx={{ letterSpacing: '0.14em', color: 'primary.main', display: 'block', mb: 1, fontSize: '0.8rem' }}>
              Everything You Need
            </Typography>
            <Typography variant="h2" fontWeight={900} sx={{ letterSpacing: '-0.04em', mb: 2, fontSize: { xs: '2rem', md: '3rem' }, color: 'text.primary' }}>
              Powerful Features,{' '}
              <Box component="span" sx={{ background: accentGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>One Platform</Box>
            </Typography>
            <Typography variant="body1" fontWeight={500} sx={{ color: 'text.secondary', maxWidth: 560, mx: 'auto', lineHeight: 1.8, fontSize: '1.05rem' }}>
              From requirement gathering to delivery, manage every aspect through interconnected, intuitive grid interfaces.
            </Typography>
          </Box>

          <Box sx={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 0,
            border: `1px solid ${theme.palette.divider}`, borderRadius: 2, overflow: 'hidden',
            position: 'relative',
          }}>
            {FEATURES.map((f, i) => {
              const isHovered = hoveredFeature === i;
              return (
                <Box
                  key={i}
                  onMouseEnter={() => setHoveredFeature(i)}
                  onMouseLeave={() => setHoveredFeature(null)}
                  sx={{
                    p: 3, display: 'flex', gap: 2,
                    bgcolor: surfaceBg,
                    borderRight: `1px solid ${theme.palette.divider}`,
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    position: 'relative',
                    transition: 'all 0.3s cubic-bezier(0.22,1,0.36,1)',
                    opacity: visible.features ? 1 : 0,
                    transform: visible.features ? 'translateY(0)' : 'translateY(20px)',
                    animation: visible.features ? `fade-up 0.5s ${i * 0.05}s cubic-bezier(0.22,1,0.36,1) both` : 'none',
                    '&:hover': {
                      bgcolor: isDark ? 'rgba(124,115,255,0.08)' : 'rgba(91,90,255,0.04)',
                      transform: 'translateY(-2px) scale(1.01)',
                      zIndex: 2,
                      boxShadow: isDark
                        ? '0 8px 30px rgba(0,0,0,0.3), 0 0 40px rgba(124,115,255,0.06)'
                        : '0 8px 30px rgba(0,0,0,0.06), 0 0 40px rgba(91,90,255,0.04)',
                      '& .feature-icon': { transform: 'rotate(8deg) scale(1.12)', bgcolor: isDark ? 'rgba(124,115,255,0.2)' : 'rgba(91,90,255,0.14)' },
                      '& .feature-icon-text': { transform: 'scale(1.1)' },
                    },
                  }}
                >
                  {/* Glow border overlay on hover */}
                  {isHovered && (
                    <Box sx={{ position: 'absolute', inset: -1, borderRadius: 1.5, background: accentGrad, opacity: 0.15, zIndex: -1 }} />
                  )}

                  <Box className="feature-icon" sx={{
                    width: 40, height: 40, borderRadius: 1.5,
                    bgcolor: isDark ? 'rgba(124,115,255,0.1)' : 'rgba(91,90,255,0.07)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    border: `1px solid ${isDark ? 'rgba(124,115,255,0.18)' : 'rgba(91,90,255,0.13)'}`,
                    transition: 'all 0.35s cubic-bezier(0.22,1,0.36,1)',
                  }}>
                    <Typography className="feature-icon-text" sx={{
                      fontSize: 16, fontWeight: 800, color: 'primary.main',
                      lineHeight: 1, transition: 'transform 0.35s cubic-bezier(0.22,1,0.36,1)',
                    }}>
                      {f.icon}
                    </Typography>
                  </Box>

                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle1" fontWeight={800} mb={0.5} sx={{ color: 'text.primary', fontSize: '0.9rem' }}>
                      {f.title}
                    </Typography>
                    <Typography variant="body2" fontWeight={500} sx={{ color: 'text.secondary', lineHeight: 1.7, display: 'block', fontSize: '0.8rem' }}>
                      {f.desc}
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Container>
      </Box>

      {/* ════════════ HOW IT WORKS ════════════ */}
      <Box id="how-it-works" data-section="howItWorks" sx={{
        py: { xs: 8, md: 10 },
        position: 'relative',
        '&::before': {
          content: '""', position: 'absolute', inset: 0,
          background: isDark
            ? 'linear-gradient(180deg, transparent, rgba(124,115,255,0.02), transparent)'
            : 'linear-gradient(180deg, transparent, rgba(91,90,255,0.015), transparent)',
          pointerEvents: 'none',
        },
      }}>
        <Container maxWidth="lg">
          <Box sx={sectionHeader('howItWorks')}>
            <Typography variant="overline" fontWeight={800} sx={{ letterSpacing: '0.14em', color: 'primary.main', display: 'block', mb: 1, fontSize: '0.8rem' }}>
              Simple Workflow
            </Typography>
            <Typography variant="h2" fontWeight={900} sx={{ letterSpacing: '-0.04em', mb: 2, fontSize: { xs: '2rem', md: '3rem' }, color: 'text.primary' }}>
              How It{' '}
              <Box component="span" sx={{ background: accentGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Works</Box>
            </Typography>
            <Typography variant="body1" fontWeight={500} sx={{ color: 'text.secondary', maxWidth: 540, mx: 'auto', lineHeight: 1.8, fontSize: '1.05rem' }}>
              Three simple steps to transform the way you manage projects — from setup to delivery.
            </Typography>
          </Box>

          <Box sx={{
            display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: { xs: 3, md: 4 },
            position: 'relative',
          }}>
            {/* Connecting line (desktop) */}
            <Box sx={{
              display: { xs: 'none', md: 'block' },
              position: 'absolute', top: '64px', left: 'calc(16.67% + 40px)', right: 'calc(16.67% + 40px)',
              height: 2,
              background: `linear-gradient(90deg, transparent, ${isDark ? 'rgba(124,115,255,0.2)' : 'rgba(91,90,255,0.15)'}, ${isDark ? 'rgba(124,115,255,0.2)' : 'rgba(91,90,255,0.15)'}, transparent)`,
              zIndex: 0,
            }} />

            {HOW_IT_WORKS.map((h, i) => (
              <Box
                key={i}
                sx={{
                  textAlign: 'center',
                  position: 'relative',
                  zIndex: 1,
                  opacity: visible.howItWorks ? 1 : 0,
                  transform: visible.howItWorks ? 'translateY(0)' : 'translateY(30px)',
                  animation: visible.howItWorks ? `fade-up 0.6s ${i * 0.15}s cubic-bezier(0.22,1,0.36,1) both` : 'none',
                }}
              >
                {/* Step number circle */}
                <Box sx={{
                  width: 72, height: 72, borderRadius: '50%',
                  background: `linear-gradient(135deg, ${i === 0 ? '#7c73ff' : i === 1 ? '#a060ff' : '#c070ff'}, ${i === 0 ? '#a060ff' : i === 1 ? '#c070ff' : '#ff70d0'})`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  mx: 'auto', mb: 3,
                  boxShadow: `0 8px 24px ${i === 0 ? 'rgba(124,115,255,0.3)' : i === 1 ? 'rgba(160,96,255,0.3)' : 'rgba(192,112,255,0.3)'}`,
                  transition: 'all 0.3s ease',
                  animation: visible.howItWorks ? 'count-pop 0.5s cubic-bezier(0.22,1,0.36,1) both' : 'none',
                  '&:hover': { transform: 'scale(1.08)', boxShadow: `0 12px 32px ${i === 0 ? 'rgba(124,115,255,0.4)' : i === 1 ? 'rgba(160,96,255,0.4)' : 'rgba(192,112,255,0.4)'}` },
                }}>
                  <Typography sx={{ fontSize: 22, fontWeight: 900, color: '#fff', letterSpacing: '-0.02em' }}>
                    {h.step}
                  </Typography>
                </Box>

                <Typography variant="h6" fontWeight={800} mb={1} sx={{ color: 'text.primary', fontSize: '1.05rem' }}>
                  {h.title}
                </Typography>
                <Typography variant="body2" fontWeight={500} sx={{ color: 'text.secondary', lineHeight: 1.75, maxWidth: 280, mx: 'auto', fontSize: '0.85rem' }}>
                  {h.desc}
                </Typography>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>

      {/* ════════════ BENEFITS ════════════ */}
      <Box ref={benefitsRef} id="benefits" data-section="benefits" sx={{
        py: { xs: 8, md: 12 },
        bgcolor: isDark ? 'rgba(120,100,255,0.02)' : 'rgba(0,0,0,0.015)',
        borderTop: `1px solid ${theme.palette.divider}`,
        borderBottom: `1px solid ${theme.palette.divider}`,
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Subtle background decoration */}
        <Box sx={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: '80%', height: '80%',
          background: isDark
            ? 'radial-gradient(ellipse at center, rgba(124,115,255,0.03) 0%, transparent 70%)'
            : 'radial-gradient(ellipse at center, rgba(91,90,255,0.02) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <Container maxWidth="lg" sx={{ position: 'relative' }}>
          <Box sx={sectionHeader('benefits')}>
            <Typography variant="overline" fontWeight={800} sx={{ letterSpacing: '0.14em', color: 'primary.main', display: 'block', mb: 1, fontSize: '0.8rem' }}>
              Why Choose ProjectPro
            </Typography>
            <Typography variant="h2" fontWeight={900} sx={{ letterSpacing: '-0.04em', mb: 2, fontSize: { xs: '2rem', md: '3rem' }, color: 'text.primary' }}>
              Built for{' '}
              <Box component="span" sx={{ background: accentGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Results</Box>
            </Typography>
            <Typography variant="body1" fontWeight={500} sx={{ color: 'text.secondary', maxWidth: 520, mx: 'auto', lineHeight: 1.8, fontSize: '1.05rem' }}>
              Every feature is designed to help you deliver projects on time, within scope, and with confidence.
            </Typography>
          </Box>

          <Box sx={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 0,
            border: `1px solid ${theme.palette.divider}`, borderRadius: 2, overflow: 'hidden',
          }}>
            {BENEFITS.map((b, i) => {
              const isHovered = hoveredBenefit === i;
              return (
                <Box
                  key={i}
                  onMouseEnter={() => setHoveredBenefit(i)}
                  onMouseLeave={() => setHoveredBenefit(null)}
                  sx={{
                    p: 3.5,
                    bgcolor: surfaceBg,
                    borderRight: `1px solid ${theme.palette.divider}`,
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    position: 'relative',
                    transition: 'all 0.4s cubic-bezier(0.22,1,0.36,1)',
                    opacity: visible.benefits ? 1 : 0,
                    transform: visible.benefits ? 'translateY(0)' : 'translateY(20px)',
                    animation: visible.benefits ? `fade-up 0.5s ${i * 0.1}s cubic-bezier(0.22,1,0.36,1) both` : 'none',
                    '&:hover': {
                      transform: 'translateY(-4px) scale(1.02)',
                      zIndex: 2,
                      boxShadow: isDark
                        ? '0 12px 40px rgba(0,0,0,0.35), 0 0 60px rgba(124,115,255,0.08)'
                        : '0 12px 40px rgba(0,0,0,0.08), 0 0 60px rgba(91,90,255,0.06)',
                      '& .benefit-number': { transform: 'scale(1.15) rotate(-4deg)' },
                      '& .benefit-glow': { opacity: 1 },
                    },
                  }}
                >
                  {/* Hover glow */}
                  <Box className="benefit-glow" sx={{
                    position: 'absolute', inset: -1, borderRadius: 1.5,
                    background: `linear-gradient(135deg, ${b.color}22, transparent 60%)`,
                    opacity: 0, transition: 'opacity 0.4s ease', zIndex: -1,
                  }} />

                  <Box sx={{ display: 'flex', gap: 2.5, position: 'relative', zIndex: 1 }}>
                    <Box
                      className="benefit-number"
                      sx={{
                        width: 44, height: 44, borderRadius: 1.5,
                        background: `linear-gradient(135deg, ${b.color}, ${b.color}cc)`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        boxShadow: `0 4px 12px ${b.color}33`,
                        transition: 'all 0.4s cubic-bezier(0.22,1,0.36,1)',
                        position: 'relative',
                        overflow: 'hidden',
                        '&::after': {
                          content: '""', position: 'absolute', inset: 0,
                          background: 'linear-gradient(135deg, rgba(255,255,255,0.15), transparent)',
                        },
                      }}
                    >
                      <Typography sx={{ fontSize: 14, fontWeight: 800, color: '#fff', letterSpacing: '0.02em', position: 'relative', zIndex: 1 }}>
                        {b.number}
                      </Typography>
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="subtitle1" fontWeight={800} mb={0.75} sx={{ color: 'text.primary', fontSize: '0.9rem' }}>
                        {b.title}
                      </Typography>
                      <Typography variant="body2" fontWeight={500} sx={{ color: 'text.secondary', lineHeight: 1.7, display: 'block', fontSize: '0.8rem' }}>
                        {b.desc}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Container>
      </Box>

      {/* ════════════ CTA ════════════ */}
      <Box ref={ctaRef} id="contact" data-section="cta" sx={{
        py: { xs: 8, md: 12 },
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Animated background */}
        <Box sx={{
          position: 'absolute', inset: 0,
          background: isDark
            ? 'radial-gradient(ellipse 60% 40% at 50% 50%, rgba(124,115,255,0.06) 0%, transparent 70%)'
            : 'radial-gradient(ellipse 60% 40% at 50% 50%, rgba(91,90,255,0.03) 0%, transparent 70%)',
          animation: 'float-slow 8s ease-in-out infinite',
          pointerEvents: 'none',
        }} />

        <Container maxWidth="sm" sx={{ position: 'relative' }}>
          <Paper
            variant="outlined"
            sx={{
              p: { xs: 4, md: 6 }, textAlign: 'center',
              bgcolor: isDark ? 'rgba(17,17,32,0.8)' : 'rgba(255,255,255,0.9)',
              backdropFilter: 'blur(12px)',
              border: `1px solid ${isDark ? 'rgba(124,115,255,0.15)' : 'rgba(91,90,255,0.12)'}`,
              position: 'relative',
              overflow: 'hidden',
              opacity: visible.cta ? 1 : 0,
              transform: visible.cta ? 'translateY(0) scale(1)' : 'translateY(30px) scale(0.97)',
              transition: 'all 0.7s cubic-bezier(0.22,1,0.36,1)',
              '&::before': {
                content: '""', position: 'absolute', top: -1, left: -1, right: -1, height: 3,
                background: accentGrad,
                backgroundSize: '200% auto',
                animation: 'shimmer 4s linear infinite',
              },
              '&:hover': {
                borderColor: 'primary.main',
                boxShadow: isDark
                  ? '0 16px 48px rgba(0,0,0,0.4), 0 0 60px rgba(124,115,255,0.06)'
                  : '0 16px 48px rgba(0,0,0,0.07), 0 0 60px rgba(91,90,255,0.04)',
              },
              transition: 'all 0.5s cubic-bezier(0.22,1,0.36,1), opacity 0.7s, transform 0.7s',
            }}
          >
            <Typography variant="h3" fontWeight={900} sx={{
              letterSpacing: '-0.04em', mb: 2, color: 'text.primary', fontSize: { xs: '1.5rem', md: '2rem' },
              animation: visible.cta ? 'fade-up 0.6s 0.1s cubic-bezier(0.22,1,0.36,1) both' : 'none',
            }}>
              Ready to Transform Your<br />Project Management?
            </Typography>
            <Typography variant="body1" fontWeight={500} sx={{
              color: 'text.secondary', mb: 4, lineHeight: 1.8,
              animation: visible.cta ? 'fade-up 0.6s 0.2s cubic-bezier(0.22,1,0.36,1) both' : 'none',
            }}>
              Sign in to access your dashboard or contact us to learn more about how ProjectPro can streamline your project delivery.
            </Typography>
            <Box sx={{
              display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap',
              animation: visible.cta ? 'fade-up 0.6s 0.3s cubic-bezier(0.22,1,0.36,1) both' : 'none',
            }}>
              <Button component={Link} to="/login" variant="contained" size="large" sx={{
                px: 4, py: 1.5,
                background: accentGrad,
                boxShadow: '0 4px 20px rgba(124,115,255,0.3)',
                animation: 'pulse-glow 3s ease-in-out infinite',
                '&:hover': { boxShadow: '0 8px 32px rgba(124,115,255,0.5)', transform: 'translateY(-2px)' },
                transition: 'all 0.25s ease',
              }}>
                Sign In Now &nbsp;&rarr;
              </Button>
              <Button href="mailto:contact@projectpro.com" variant="outlined" size="large" sx={{
                px: 4, py: 1.5,
                borderColor: isDark ? 'rgba(124,115,255,0.3)' : 'rgba(91,90,255,0.3)',
                color: 'text.primary',
                '&:hover': { borderColor: 'primary.main', transform: 'translateY(-2px)' },
                transition: 'all 0.25s ease',
              }}>
                Contact Us
              </Button>
            </Box>
          </Paper>
        </Container>
      </Box>

      {/* ════════════ FOOTER ════════════ */}
      <Box component="footer" sx={{ py: 4, borderTop: `1px solid ${theme.palette.divider}`, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, mb: 1 }}>
          <Box sx={{
            width: 28, height: 28, borderRadius: 1,
            background: accentGrad,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 800, fontSize: 11,
            boxShadow: '0 2px 8px rgba(124,115,255,0.3)',
          }}>
            PP
          </Box>
          <Typography variant="subtitle2" fontWeight={700} sx={{ color: 'text.primary' }}>
            ProjectPro
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: 'text.disabled' }}>
          Intelligent Project Management System &copy; {new Date().getFullYear()}
        </Typography>
      </Box>
    </Box>
  );
}
