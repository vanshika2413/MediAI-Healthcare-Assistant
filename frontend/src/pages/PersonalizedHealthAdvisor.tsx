import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { 
  TrendingUp, 
  Sparkles, 
  Utensils, 
  Activity, 
  Moon, 
  Droplet, 
  UserCheck, 
  Loader2, 
  ArrowRight,
  Info,
  Heart
} from 'lucide-react';

interface AdvisorPlan {
  diet: string[];
  exercise: string[];
  sleep: string;
  hydration: string;
  lifestyle: string[];
}

interface Profile {
  age: number;
  gender: string;
  height: number;
  weight: number;
  bmi: number;
  healthScore: number;
  activityLevel: string;
}

const PersonalizedHealthAdvisor: React.FC = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [plan, setPlan] = useState<AdvisorPlan | null>(null);
  
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoadingProfile(true);
      const response = await api.get('/api/profile');
      if (response.data.success) {
        setProfile(response.data.profile);
      }
    } catch (err) {
      console.error('Error fetching profile data:', err);
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleGeneratePlan = async () => {
    setGenerating(true);
    setError(null);
    setPlan(null);

    try {
      const response = await api.get('/api/profile/advisor');
      if (response.data.success) {
        setPlan(response.data.plan);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to generate advisory plan. Check server credentials.');
    } finally {
      setGenerating(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
        <span className="mt-3 text-slate-500 font-medium">Reading user health logs...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-textMain tracking-tight">AI Health Advisor</h1>
        <p className="text-slate-500 text-sm mt-0.5">Receive personalized lifestyle suggestions powered by Generative clinical reasoning.</p>
      </div>

      {profile ? (
        <div className="space-y-6">
          {/* Physical Metrics Overview Card */}
          <div className="bg-card p-6 sm:p-8 rounded-3xl border border-borderColor shadow-premium flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="bg-primary/10 p-4 rounded-2xl text-primary flex-shrink-0">
                <UserCheck size={32} />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-sans">Active Profile Data</span>
                <h3 className="text-lg font-bold text-textMain">Biometric Credentials</h3>
                <p className="text-xs text-slate-500">
                  {profile.age} Years • {profile.gender.toUpperCase()} • {profile.height} cm • {profile.weight} kg • Activity: {profile.activityLevel.replace('_', ' ')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 flex-wrap">
              <div className="bg-white px-4 py-2.5 rounded-2xl border border-borderColor shadow-sm text-center min-w-[100px]">
                <span className="text-xs text-slate-500 block">BMI Quotient</span>
                <span className="text-sm font-extrabold text-textMain block mt-0.5">{profile.bmi}</span>
              </div>
              <div className="bg-white px-4 py-2.5 rounded-2xl border border-borderColor shadow-sm text-center min-w-[100px]">
                <span className="text-xs text-slate-500 block">Health Score</span>
                <span className="text-sm font-extrabold text-primary block mt-0.5 flex items-center justify-center gap-1">
                  <Heart className="fill-primary" size={14} /> {profile.healthScore}
                </span>
              </div>
              <button
                onClick={handleGeneratePlan}
                disabled={generating}
                className="bg-primary hover:bg-primary-dark text-white font-bold text-sm px-6 py-3.5 rounded-2xl shadow-premium flex items-center gap-1.5 disabled:opacity-50 transition-all cursor-pointer"
              >
                {generating ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles size={16} /> Generate Wellness Plan
                  </>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-danger/10 border border-danger/20 text-danger rounded-2xl text-sm flex gap-3 items-start">
              <Info size={18} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Plan presentation layout */}
          {plan ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Diet */}
              <div className="bg-card p-6 rounded-3xl border border-borderColor shadow-premium space-y-4">
                <h4 className="font-bold text-textMain text-sm uppercase tracking-wider flex items-center gap-2">
                  <Utensils size={18} className="text-primary" /> Diet & Nutrition guidelines
                </h4>
                <div className="space-y-3">
                  {plan.diet.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 bg-white p-3.5 rounded-2xl border border-borderColor shadow-sm">
                      <div className="h-1.5 w-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-xs text-slate-600 leading-normal">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Exercise */}
              <div className="bg-card p-6 rounded-3xl border border-borderColor shadow-premium space-y-4">
                <h4 className="font-bold text-textMain text-sm uppercase tracking-wider flex items-center gap-2">
                  <Activity size={18} className="text-primary" /> Physical Exercise routines
                </h4>
                <div className="space-y-3">
                  {plan.exercise.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 bg-white p-3.5 rounded-2xl border border-borderColor shadow-sm">
                      <div className="h-1.5 w-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-xs text-slate-600 leading-normal">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sleep & Hydration */}
              <div className="space-y-6">
                {/* Sleep */}
                <div className="bg-card p-6 rounded-3xl border border-borderColor shadow-premium space-y-3">
                  <h4 className="font-bold text-textMain text-sm uppercase tracking-wider flex items-center gap-2">
                    <Moon size={18} className="text-primary" /> Sleep Recommendations
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed bg-white p-4 rounded-2xl border border-borderColor shadow-sm">
                    {plan.sleep}
                  </p>
                </div>

                {/* Hydration */}
                <div className="bg-card p-6 rounded-3xl border border-borderColor shadow-premium space-y-3">
                  <h4 className="font-bold text-textMain text-sm uppercase tracking-wider flex items-center gap-2">
                    <Droplet size={18} className="text-primary" /> Hydration Goals
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed bg-white p-4 rounded-2xl border border-borderColor shadow-sm">
                    {plan.hydration}
                  </p>
                </div>
              </div>

              {/* Lifestyle suggestions */}
              <div className="bg-card p-6 rounded-3xl border border-borderColor shadow-premium space-y-4">
                <h4 className="font-bold text-textMain text-sm uppercase tracking-wider flex items-center gap-2">
                  <TrendingUp size={18} className="text-primary" /> Lifestyle suggestions
                </h4>
                <div className="space-y-3">
                  {plan.lifestyle.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 bg-white p-3.5 rounded-2xl border border-borderColor shadow-sm">
                      <div className="h-1.5 w-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-xs text-slate-600 leading-normal">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Call to generate message */
            !generating && (
              <div className="text-center bg-slate-50 border border-slate-100 rounded-3xl p-12 max-w-xl mx-auto space-y-4">
                <Sparkles size={40} className="text-primary mx-auto" />
                <h4 className="font-bold text-textMain text-lg">Generate Wellness Guidance</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Let Google Gemini parse your age, physical dimensions, activity level, and medical details to structure customized wellness pathways.
                </p>
                <button
                  onClick={handleGeneratePlan}
                  className="bg-primary hover:bg-primary-dark text-white font-bold text-xs px-5 py-3 rounded-xl shadow-premium transition-all cursor-pointer"
                >
                  Create Plan Now
                </button>
              </div>
            )
          )}
        </div>
      ) : (
        /* Prompt to save profile */
        <div className="text-center bg-slate-50 border border-slate-100 rounded-3xl p-12 max-w-xl mx-auto space-y-4">
          <Info size={40} className="text-primary mx-auto" />
          <h4 className="font-bold text-textMain text-lg">Health Profile Required</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Please log your age, gender, height, and weight details first so we can calculate BMI values and compile nutritional plans.
          </p>
          <Link
            to="/profile"
            className="bg-primary hover:bg-primary-dark text-white font-bold text-xs px-5 py-3 rounded-xl shadow-premium transition-all inline-flex items-center gap-1.5"
          >
            Update Profile <ArrowRight size={14} />
          </Link>
        </div>
      )}
    </div>
  );
};

export default PersonalizedHealthAdvisor;
