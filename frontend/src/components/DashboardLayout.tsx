import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Activity, 
  FileText, 
  Pill, 
  TrendingUp, 
  User, 
  ShieldAlert, 
  LogOut, 
  Menu, 
  X,
  Heart
} from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Chatbot', href: '/chatbot', icon: MessageSquare },
    { name: 'Symptom Checker', href: '/symptom-checker', icon: Activity },
    { name: 'Report Analyzer', href: '/report-analyzer', icon: FileText },
    { name: 'Medicine Assistant', href: '/medicine-assistant', icon: Pill },
    { name: 'Health Advisor', href: '/health-advisor', icon: TrendingUp },
    { name: 'My Profile', href: '/profile', icon: User },
  ];

  if (isAdmin) {
    navigation.push({ name: 'Admin Panel', href: '/admin', icon: ShieldAlert });
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top Navbar */}
      <header className="bg-white border-b border-borderColor sticky top-0 z-40 h-16 flex items-center justify-between px-4 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden text-slate-600 hover:text-primary transition-colors focus:outline-none"
            aria-label="Toggle menu"
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="bg-primary/10 p-2 rounded-xl text-primary">
              <Heart className="fill-primary" size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight text-textMain">
              Medi<span className="text-primary">AI</span>
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-sm font-semibold text-textMain">{user?.name}</span>
            <span className="text-xs text-slate-500 capitalize">{user?.role} Account</span>
          </div>

          <div className="h-8 w-px bg-borderColor hidden sm:block"></div>

          <button
            onClick={handleLogout}
            className="text-slate-500 hover:text-danger flex items-center gap-1.5 text-sm font-medium transition-colors cursor-pointer"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex flex-1 relative">
        {/* Sidebar Overlay for Mobile */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          ></div>
        )}

        {/* Sidebar */}
        <aside className={`
          fixed lg:sticky top-16 left-0 bottom-0 z-30 w-64 border-r border-borderColor bg-card flex flex-col justify-between py-6 px-4
          transition-transform duration-300 transform lg:transform-none
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                    ${active 
                      ? 'bg-primary text-white shadow-premium' 
                      : 'text-slate-600 hover:bg-slate-100 hover:text-textMain'}
                  `}
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          <div className="bg-white p-4 rounded-2xl border border-borderColor shadow-premium text-center">
            <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
              AI Guardian
            </span>
            <p className="text-xs text-slate-500 mt-2.5 leading-relaxed">
              MediAI updates continuously to provide high quality answers.
            </p>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 flex flex-col justify-between bg-white">
          <div className="p-4 sm:p-6 lg:p-8 flex-1">
            {children}
          </div>

          {/* Global Disclaimer Footer */}
          <footer className="border-t border-borderColor bg-card py-4 px-6 text-center">
            <p className="text-xs text-slate-500 max-w-4xl mx-auto leading-relaxed">
              <strong>Disclaimer:</strong> This platform provides informational assistance only and does not replace professional medical advice, diagnosis, or treatment. Always consult a licensed healthcare professional for any health concerns or emergency symptoms.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
