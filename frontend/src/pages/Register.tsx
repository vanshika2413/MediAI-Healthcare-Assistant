import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Heart, User, Mail, Lock, ArrowLeft, Loader2, AlertCircle, ShieldAlert } from 'lucide-react';

const Register: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const role = isAdmin ? 'admin' : 'user';
      await register(name, email, password, role);
      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Registration failed. Try a different email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Graphic */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-3xl pointer-events-none -z-10"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-3xl pointer-events-none -z-10"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        <Link to="/" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-primary transition-colors text-sm font-semibold mb-6">
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="flex items-center gap-2 mb-2">
          <div className="bg-primary/10 p-2 rounded-xl text-primary">
            <Heart className="fill-primary" size={24} />
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-textMain">
            Medi<span className="text-primary">AI</span>
          </span>
        </div>
        <h2 className="text-3xl font-extrabold text-textMain tracking-tight">
          Create account
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Get started with your personal health dashboard portal.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-4 border border-borderColor shadow-premium rounded-3xl sm:px-10">
          {error && (
            <div className="mb-6 p-4 bg-danger/10 border border-danger/20 rounded-2xl flex items-start gap-3 text-danger text-sm">
              <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-textMain">
                Full Name
              </label>
              <div className="mt-2.5 relative rounded-2xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User size={18} />
                </div>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="block w-full pl-10 pr-4 py-3 border border-borderColor rounded-2xl text-textMain placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-textMain">
                Email Address
              </label>
              <div className="mt-2.5 relative rounded-2xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail size={18} />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="block w-full pl-10 pr-4 py-3 border border-borderColor rounded-2xl text-textMain placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-textMain">
                Password
              </label>
              <div className="mt-2.5 relative rounded-2xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock size={18} />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="•••••••• (Min. 6 chars)"
                  className="block w-full pl-10 pr-4 py-3 border border-borderColor rounded-2xl text-textMain placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm transition-all"
                />
              </div>
            </div>

            {/* Admin Toggle */}
            <div className="bg-slate-50 border border-borderColor p-4 rounded-2xl flex items-start gap-3">
              <input
                id="is-admin"
                name="is-admin"
                type="checkbox"
                checked={isAdmin}
                onChange={(e) => setIsAdmin(e.target.checked)}
                className="h-4.5 w-4.5 mt-0.5 text-primary border-borderColor rounded focus:ring-primary cursor-pointer"
              />
              <div className="text-sm">
                <label htmlFor="is-admin" className="font-bold text-textMain flex items-center gap-1.5 cursor-pointer">
                  <ShieldAlert size={16} className="text-primary" /> Register as administrator
                </label>
                <p className="text-xs text-slate-500 mt-1">
                  Enables access to the Admin Dashboard Panel to view global activity metrics.
                </p>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-2xl shadow-premium text-sm font-bold text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Creating account...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <span className="text-sm text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-primary hover:underline">
                Sign in instead
              </Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
