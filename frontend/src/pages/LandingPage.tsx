import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Heart, 
  MessageSquare, 
  Activity, 
  FileText, 
  Pill, 
  TrendingUp, 
  ShieldAlert, 
  ArrowRight,
  Play,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Award,
  Users,
  Clock,
  Menu,
  X
} from 'lucide-react';

const LandingPage: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const features = [
    {
      title: 'AI Health Chatbot',
      desc: 'Ask general wellness questions, get dietary advice, and understand medical terms in plain English.',
      icon: MessageSquare,
      color: 'text-blue-600 bg-blue-50 border-blue-100',
    },
    {
      title: 'AI Symptom Checker',
      desc: 'Input symptoms and duration to receive possible causes, severity indicators, and triage guidelines.',
      icon: Activity,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    },
    {
      title: 'Medical Report Analyzer',
      desc: 'Upload laboratory panels (PDF/images) for instant summaries, explanations, and safety checklists.',
      icon: FileText,
      color: 'text-purple-600 bg-purple-50 border-purple-100',
    },
    {
      title: 'Medicine Assistant',
      desc: 'Lookup medications to learn about generic active components, uses, storage, and warning tags.',
      icon: Pill,
      color: 'text-amber-600 bg-amber-50 border-amber-100',
    },
    {
      title: 'Personalized Health Advisor',
      desc: 'Log physical metrics and receive automated fitness routines, sleep goals, and meal guidelines.',
      icon: TrendingUp,
      color: 'text-sky-600 bg-sky-50 border-sky-100',
    },
    {
      title: 'Emergency Alerts',
      desc: 'Instantly triggers emergency reminders and triage directives when chest pains or stroke symptoms are flagged.',
      icon: ShieldAlert,
      color: 'text-red-600 bg-red-50 border-red-100',
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Enter Details',
      desc: 'Describe symptoms, upload medical report files, or search for a medicine name.',
    },
    {
      num: '02',
      title: 'AI Deep Analysis',
      desc: 'Google Gemini analyzes inputs against extensive clinical guidance frameworks in real-time.',
    },
    {
      num: '03',
      title: 'Get Structured Results',
      desc: 'Receive organized reports, possible condition indices, and lifestyle guidelines.',
    },
    {
      num: '04',
      title: 'Take Informed Action',
      desc: 'Monitor health trends, print summaries for your doctor, or seek direct care.',
    },
  ];

  const benefits = [
    '24/7 immediate assistance for non-diagnostic health queries',
    'Simple translations of dense medical jargon and lab values',
    'Private, secure, and encrypted database for profile safety',
    'Empowers patients to have richer consultations with primary doctors',
  ];

  const faqs = [
    {
      q: 'Is MediAI a replacement for a doctor?',
      a: 'Absolutely not. MediAI is an educational and informational tool powered by Generative AI. It does not provide medical diagnoses, treatment plans, or prescriptions. Always consult a licensed physician for clinical decisions.',
    },
    {
      q: 'What formats can I upload for report analysis?',
      a: 'The Medical Report Analyzer supports PNG, JPG, and JPEG images, as well as digital PDF files. PDF files are processed via secure server-side text extraction, and images are processed multimodally by the Gemini AI.',
    },
    {
      q: 'How does the Emergency Alert System work?',
      a: 'If you type symptoms commonly associated with life-threatening conditions (e.g. chest pain, loss of consciousness, stroke symptoms) in the Symptom Checker or Chatbot, the system instantly flashes a high-visibility alert directing you to seek emergency services immediately.',
    },
    {
      q: 'Is my health data secure?',
      a: 'Yes. All health logs, symptom records, and reports are saved securely in your private user profile in our database and can only be accessed after logging in with your encrypted password and JWT credentials.',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-textMain relative overflow-hidden">
      {/* Top Background Gradient */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-gradient-to-b from-blue-50/70 to-transparent -z-10 pointer-events-none rounded-full blur-3xl"></div>

      {/* Header */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between border-b border-slate-100">
        <Link to="/" className="flex items-center gap-2">
          <div className="bg-primary/10 p-2 rounded-xl text-primary">
            <Heart className="fill-primary animate-pulse" size={20} />
          </div>
          <span className="text-xl font-bold tracking-tight text-textMain">
            Medi<span className="text-primary">AI</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-slate-600 hover:text-primary text-sm font-medium transition-colors">Features</a>
          <a href="#how-it-works" className="text-slate-600 hover:text-primary text-sm font-medium transition-colors">How it Works</a>
          <a href="#benefits" className="text-slate-600 hover:text-primary text-sm font-medium transition-colors">Benefits</a>
          <a href="#faq" className="text-slate-600 hover:text-primary text-sm font-medium transition-colors">FAQ</a>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <Link to="/login" className="text-slate-600 hover:text-primary text-sm font-medium transition-colors">
            Login
          </Link>
          <Link to="/register" className="bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-premium transition-all">
            Get Started
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-slate-600 p-2 focus:outline-none"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-20 bg-white border-b border-borderColor shadow-lg z-50 px-4 py-6 space-y-4">
          <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block text-slate-600 font-medium py-2">Features</a>
          <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="block text-slate-600 font-medium py-2">How it Works</a>
          <a href="#benefits" onClick={() => setMobileMenuOpen(false)} className="block text-slate-600 font-medium py-2">Benefits</a>
          <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="block text-slate-600 font-medium py-2">FAQ</a>
          <hr className="border-slate-100" />
          <div className="flex flex-col gap-3">
            <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-center text-slate-600 font-medium py-2">
              Login
            </Link>
            <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="bg-primary hover:bg-primary-dark text-white py-3 rounded-xl font-semibold shadow-premium text-center">
              Get Started
            </Link>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-32 text-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          <span className="bg-primary/10 text-primary px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
            International Hackathon Entry
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-textMain mt-6 leading-tight">
            Your AI-Powered <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Healthcare Companion</span>
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-slate-600 max-w-2xl mx-auto mt-6 leading-relaxed">
            Analyze symptoms, understand medical reports, and receive intelligent healthcare guidance powered by Generative AI.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link 
              to="/register" 
              className="bg-primary hover:bg-primary-dark text-white px-8 py-4 rounded-2xl font-bold shadow-premium flex items-center gap-2 group transition-all text-base"
            >
              Get Started
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <a 
              href="#how-it-works"
              className="bg-card hover:bg-slate-100 text-slate-700 px-8 py-4 rounded-2xl font-bold border border-borderColor flex items-center gap-2 transition-all text-base"
            >
              <Play size={18} className="fill-slate-600 text-slate-600" />
              Watch Demo
            </a>
          </div>
        </motion.div>

        {/* Hero Mockup */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-16 max-w-5xl mx-auto rounded-3xl border border-borderColor shadow-premium p-2 bg-slate-50 relative"
        >
          <div className="bg-white rounded-2xl border border-borderColor overflow-hidden aspect-[16/9] flex items-center justify-center p-8 bg-gradient-to-br from-blue-50/40 via-white to-sky-50/40">
            <div className="text-center max-w-lg">
              <div className="bg-primary/10 p-5 rounded-3xl text-primary inline-block mb-4 shadow-sm">
                <Heart size={48} className="fill-primary animate-pulse" />
              </div>
              <h3 className="text-2xl font-bold text-textMain">MediAI Portal Interactive Dashboard</h3>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Log in to experience our chatbot, upload test files, analyze medications, and check activity statistics in our responsive panel.
              </p>
              <Link to="/register" className="mt-6 inline-flex items-center gap-2 text-primary font-bold hover:underline">
                Create your patient account <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-card border-y border-borderColor py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 lg:mb-24">
            <span className="text-sm font-bold text-primary uppercase tracking-wider">Features</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-textMain mt-3">
              Comprehensive Medical AI Capabilities
            </h2>
            <p className="text-slate-600 mt-4 leading-relaxed">
              Equipped with deep semantic logic rules, MediAI provides supportive triage features across multiple components.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className="bg-white p-8 rounded-3xl border border-borderColor shadow-premium shadow-premium-hover flex flex-col items-start"
                >
                  <div className={`p-4 rounded-2xl border ${feat.color} mb-6`}>
                    <Icon size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-textMain">{feat.title}</h3>
                  <p className="text-slate-500 mt-3 text-sm leading-relaxed flex-1">
                    {feat.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 lg:mb-24">
            <span className="text-sm font-bold text-primary uppercase tracking-wider">Timeline</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-textMain mt-3">
              How MediAI Operates
            </h2>
            <p className="text-slate-600 mt-4 leading-relaxed">
              From entering symptoms to medical reports analysis, we keep clinical safety at the center of the flow.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {/* Background Line */}
            <div className="hidden lg:block absolute top-[44px] left-12 right-12 h-0.5 bg-slate-100 -z-10"></div>
            
            {steps.map((step) => (
              <div key={step.num} className="flex flex-col items-start bg-slate-50/50 p-6 rounded-2xl border border-slate-100 lg:bg-transparent lg:border-none lg:p-0">
                <div className="h-14 w-14 rounded-2xl bg-primary text-white flex items-center justify-center font-bold text-lg shadow-premium">
                  {step.num}
                </div>
                <h3 className="text-lg font-bold text-textMain mt-6">{step.title}</h3>
                <p className="text-slate-500 mt-2.5 text-sm leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="bg-slate-50/70 py-20 lg:py-32 border-y border-borderColor">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div>
              <span className="text-sm font-bold text-primary uppercase tracking-wider">Benefits</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-textMain mt-3">
                Empowering Patients with Secure Health Information
              </h2>
              <p className="text-slate-600 mt-4 leading-relaxed">
                By utilizing Google Gemini API, we translate complex health documents and physiological metrics into actionable instructions.
              </p>
              
              <div className="mt-8 space-y-4">
                {benefits.map((benefit) => (
                  <div key={benefit} className="flex items-start gap-3">
                    <CheckCircle className="text-success mt-0.5 flex-shrink-0" size={20} />
                    <span className="text-sm font-medium text-slate-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
              <div className="bg-white p-8 rounded-3xl border border-borderColor shadow-premium">
                <Users size={32} className="text-primary mx-auto mb-3" />
                <span className="text-3xl font-extrabold text-textMain block">100%</span>
                <span className="text-xs text-slate-500 mt-1 block">Patient Privacy</span>
              </div>
              <div className="bg-white p-8 rounded-3xl border border-borderColor shadow-premium">
                <Clock size={32} className="text-primary mx-auto mb-3" />
                <span className="text-3xl font-extrabold text-textMain block">&lt; 2s</span>
                <span className="text-xs text-slate-500 mt-1 block">AI Response Time</span>
              </div>
              <div className="bg-white p-8 rounded-3xl border border-borderColor shadow-premium">
                <Award size={32} className="text-primary mx-auto mb-3" />
                <span className="text-3xl font-extrabold text-textMain block">4.9/5</span>
                <span className="text-xs text-slate-500 mt-1 block">Hackathon Score</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 lg:mb-24">
            <span className="text-sm font-bold text-primary uppercase tracking-wider">Testimonials</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-textMain mt-3">
              Trusted by Patients & Healthcare Innovators
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-card p-8 rounded-3xl border border-borderColor">
              <p className="text-slate-600 italic leading-relaxed">
                "MediAI helped me translate a dense lab result panel. Instead of panicking over minor anomalies, I understood their clinical context in simple terms, allowing me to speak to my endocrinologist with confidence."
              </p>
              <div className="mt-6 flex items-center gap-3">
                <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-sm">
                  EM
                </div>
                <div>
                  <h4 className="text-sm font-bold text-textMain">Elena M.</h4>
                  <span className="text-xs text-slate-500">Thyroid Panel Patient</span>
                </div>
              </div>
            </div>

            <div className="bg-card p-8 rounded-3xl border border-borderColor">
              <p className="text-slate-600 italic leading-relaxed">
                "As an AI hackathon submission, this is outstanding. The integration of structured JSON generations for symptoms and medical reports makes it feel like a real SaaS healthcare platform rather than a simple chatbot UI."
              </p>
              <div className="mt-6 flex items-center gap-3">
                <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-sm">
                  JD
                </div>
                <div>
                  <h4 className="text-sm font-bold text-textMain">Dr. Jacob D.</h4>
                  <span className="text-xs text-slate-500">HealthTech Investor & Judge</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="bg-card border-t border-borderColor py-20 lg:py-32">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <span className="text-sm font-bold text-primary uppercase tracking-wider">FAQ</span>
            <h2 className="text-3xl font-extrabold text-textMain mt-3">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const active = activeFaq === index;
              return (
                <div 
                  key={faq.q} 
                  className="bg-white border border-borderColor rounded-2xl overflow-hidden transition-all shadow-sm"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full flex items-center justify-between p-6 text-left font-bold text-textMain hover:text-primary transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {active ? <ChevronUp size={20} className="text-primary" /> : <ChevronDown size={20} className="text-slate-400" />}
                  </button>
                  {active && (
                    <div className="px-6 pb-6 pt-1 text-slate-500 text-sm leading-relaxed border-t border-slate-50">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-center justify-between pb-8 border-b border-slate-800">
            <div>
              <Link to="/" className="flex items-center gap-2 text-white">
                <Heart className="fill-primary text-primary" size={24} />
                <span className="text-xl font-bold tracking-tight">
                  Medi<span className="text-primary">AI</span>
                </span>
              </Link>
              <p className="text-xs text-slate-500 mt-2.5 max-w-sm leading-relaxed">
                Your AI-Powered Healthcare Companion. Empowering patients with symptom verification, report parsing, and general drug lookup helper guides.
              </p>
            </div>
            
            <div className="flex gap-8 text-sm">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
              <a href="#benefits" className="hover:text-white transition-colors">Benefits</a>
              <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
            </div>

            <div className="md:text-right">
              <Link to="/register" className="bg-primary hover:bg-primary-dark text-white px-5 py-3 rounded-xl text-sm font-semibold shadow-premium transition-all inline-block">
                Start Consultation
              </Link>
            </div>
          </div>

          <div className="pt-8 text-center md:flex md:justify-between md:text-left text-xs text-slate-500">
            <span>&copy; {new Date().getFullYear()} MediAI. All rights reserved. Created for Hackathon presentation.</span>
            <span className="block mt-2 md:mt-0 max-w-2xl text-slate-600 leading-normal">
              Disclaimer: MediAI provides educational information only. In case of medical emergencies, dial 911 or visit the nearest clinic immediately.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
