import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

const FEATURES = [
  {
    title: 'Project Dashboard',
    desc: 'Comprehensive project overview with real-time status tracking, version management, and granular grid controls.',
  },
  {
    title: 'Dynamic Questionnaires',
    desc: 'Create, assign, and track intelligent questionnaires that adapt based on previous responses.',
  },
  {
    title: 'Features Grid',
    desc: 'Plan and track features with a powerful grid interface. Prioritize, scope, and manage deliverables.',
  },
  {
    title: 'Dependency Mapping',
    desc: 'Visualize and manage project dependencies to identify critical paths and potential bottlenecks.',
  },
  {
    title: 'Project Scheduling',
    desc: 'Timeline-based scheduling with milestone tracking and automated progress calculations.',
  },
  {
    title: 'Assumption Tracking',
    desc: 'Document and track project assumptions to prevent scope creep and manage risks.',
  },
  {
    title: 'Resource Allocation',
    desc: 'Assign resources efficiently across projects with workload balancing and availability tracking.',
  },
  {
    title: 'Role-Based Access',
    desc: 'Secure role management with Admin and Project Manager roles. Granular access control.',
  },
  {
    title: 'Multi-format Export',
    desc: 'Export any grid to Word, Excel, or PDF. Perfect for client reports and stakeholder presentations.',
  },
  {
    title: 'Version Control',
    desc: 'Full version management for projects. Create, copy, and manage multiple project iterations.',
  },
  {
    title: 'Technical Stack',
    desc: 'Define and manage your technical architecture, frameworks, and infrastructure decisions.',
  },
  {
    title: 'Milestone Tracking',
    desc: 'Set and track project milestones with clear visual indicators and progress reports.',
  },
];

const BENEFITS = [
  {
    number: '01',
    title: 'Complete Visibility',
    desc: 'Get a 360-degree view of your project with interconnected grids covering every aspect of project management.',
  },
  {
    number: '02',
    title: 'Streamlined Workflows',
    desc: 'Reduce administrative overhead with intelligent workflows that connect planning, tracking, and reporting.',
  },
  {
    number: '03',
    title: 'Data-Driven Decisions',
    desc: 'Make informed decisions with real-time data from all project dimensions in one unified platform.',
  },
  {
    number: '04',
    title: 'Team Collaboration',
    desc: 'Enable seamless collaboration between project managers, team members, and stakeholders.',
  },
];

export default function LandingPage() {
  const [visibleSections, setVisibleSections] = useState({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleSections((prev) => ({ ...prev, [entry.target.dataset.section]: true }));
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('[data-section]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="pms-landing">
      {/* Hero Section */}
      <section className="pms-hero" data-section="hero">
        <div className="pms-hero-bg">
          <div className="pms-hero-glow-1" />
          <div className="pms-hero-glow-2" />
        </div>
        <div className="pms-hero-content">
          <div className={`pms-hero-badge ${visibleSections.hero ? 'pms-visible' : ''}`}>
            <span>Intelligent Project Management</span>
          </div>
          <h1 className={`pms-hero-title ${visibleSections.hero ? 'pms-visible' : ''}`}>
            Plan, Track, and Deliver
            <br />
            <span className="pms-hero-gradient">Projects with Precision</span>
          </h1>
          <p className={`pms-hero-desc ${visibleSections.hero ? 'pms-visible' : ''}`}>
            A comprehensive project management platform built for modern teams. 
            Manage requirements, track dependencies, allocate resources, and deliver 
            with confidence -- all in one unified workspace.
          </p>
          <div className={`pms-hero-actions ${visibleSections.hero ? 'pms-visible' : ''}`}>
            <Link to="/login" className="pms-hero-btn pms-hero-btn-primary">
              Get Started
              <span className="pms-hero-btn-arrow">&rarr;</span>
            </Link>
            <a href="#features" className="pms-hero-btn pms-hero-btn-secondary">
              Explore Features
            </a>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="pms-stats" data-section="stats">
        <div className={`pms-stats-grid ${visibleSections.stats ? 'pms-visible' : ''}`}>
          <div className="pms-stat-card">
            <span className="pms-stat-number">12</span>
            <span className="pms-stat-label">Integrated Grids</span>
          </div>
          <div className="pms-stat-card">
            <span className="pms-stat-number">2</span>
            <span className="pms-stat-label">User Roles</span>
          </div>
          <div className="pms-stat-card">
            <span className="pms-stat-number">4</span>
            <span className="pms-stat-label">Export Formats</span>
          </div>
          <div className="pms-stat-card">
            <span className="pms-stat-number">100%</span>
            <span className="pms-stat-label">Customizable</span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="pms-features" data-section="features">
        <div className={`pms-section-header ${visibleSections.features ? 'pms-visible' : ''}`}>
          <span className="pms-section-eyebrow">Everything You Need</span>
          <h2 className="pms-section-title">Powerful Features,<br />One Platform</h2>
          <p className="pms-section-desc">
            From requirement gathering to delivery, manage every aspect of your project 
            through interconnected, intuitive grid interfaces.
          </p>
        </div>

        <div className="pms-features-grid">
          {FEATURES.map((feature, i) => (
            <div
              key={i}
              className={`pms-feature-card ${visibleSections.features ? 'pms-visible' : ''}`}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="pms-feature-icon-wrap">
                <span className="pms-feature-icon">{feature.title.charAt(0)}</span>
              </div>
              <div className="pms-feature-info">
                <h3 className="pms-feature-title">{feature.title}</h3>
                <p className="pms-feature-desc">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="pms-benefits" data-section="benefits">
        <div className={`pms-section-header ${visibleSections.benefits ? 'pms-visible' : ''}`}>
          <span className="pms-section-eyebrow">Why Choose ProjectPro</span>
          <h2 className="pms-section-title">Built for Results</h2>
          <p className="pms-section-desc">
            Every feature is designed to help you deliver projects on time, within scope, 
            and with confidence.
          </p>
        </div>

        <div className="pms-benefits-grid">
          {BENEFITS.map((benefit, i) => (
            <div
              key={i}
              className={`pms-benefit-card ${visibleSections.benefits ? 'pms-visible' : ''}`}
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <span className="pms-benefit-number">{benefit.number}</span>
              <h3 className="pms-benefit-title">{benefit.title}</h3>
              <p className="pms-benefit-desc">{benefit.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section id="contact" className="pms-cta" data-section="cta">
        <div className={`pms-cta-content ${visibleSections.cta ? 'pms-visible' : ''}`}>
          <h2 className="pms-cta-title">Ready to Transform Your<br />Project Management?</h2>
          <p className="pms-cta-desc">
            Sign in to access your dashboard or contact us to learn more about how 
            ProjectPro can streamline your project delivery.
          </p>
          <div className="pms-cta-actions">
            <Link to="/login" className="pms-hero-btn pms-hero-btn-primary">
              Sign In Now
              <span className="pms-hero-btn-arrow">&rarr;</span>
            </Link>
            <a href="mailto:contact@projectpro.com" className="pms-hero-btn pms-hero-btn-secondary">
              Contact Us
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="pms-footer">
        <div className="pms-footer-inner">
          <div className="pms-footer-brand">
            <span className="pms-nav-logo">PP</span>
            <span className="pms-nav-name">ProjectPro</span>
          </div>
          <p className="pms-footer-text">
            Intelligent Project Management System &copy; {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}
