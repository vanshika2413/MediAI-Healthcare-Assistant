import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  User, 
  Scale, 
  Ruler, 
  Activity, 
  FileText, 
  Save, 
  Loader2, 
  CheckCircle,
  Heart,
  TrendingUp
} from 'lucide-react';

interface ProfileData {
  age: number;
  gender: 'male' | 'female' | 'other';
  height: number;
  weight: number;
  activityLevel: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extra_active';
  bmi?: number;
  healthScore?: number;
  medicalNotes: string;
}

const HealthProfile: React.FC = () => {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [activityLevel, setActivityLevel] = useState<ProfileData['activityLevel']>('sedentary');
  const [medicalNotes, setMedicalNotes] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Live BMI calculation states
  const [liveBmi, setLiveBmi] = useState<number | null>(null);
  const [liveScore, setLiveScore] = useState<number | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  // Update live BMI and score calculations as height/weight/activity changes
  useEffect(() => {
    const h = Number(height);
    const w = Number(weight);
    if (h > 50 && w > 10) {
      const heightInMeters = h / 100;
      const calculatedBmi = parseFloat((w / (heightInMeters * heightInMeters)).toFixed(1));
      setLiveBmi(calculatedBmi);

      // Simple score simulation matching backend pre-save hook
      let score = 80;
      if (calculatedBmi < 18.5) score -= 10;
      else if (calculatedBmi > 25 && calculatedBmi <= 29.9) score -= 5;
      else if (calculatedBmi >= 30) score -= 15;

      if (activityLevel === 'sedentary') score -= 5;
      else if (activityLevel === 'moderately_active') score += 5;
      else if (activityLevel === 'very_active' || activityLevel === 'extra_active') score += 10;

      setLiveScore(Math.min(Math.max(score, 10), 100));
    } else {
      setLiveBmi(null);
      setLiveScore(null);
    }
  }, [height, weight, activityLevel]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/profile');
      if (response.data.success) {
        const p = response.data.profile;
        setProfile(p);
        setAge(p.age.toString());
        setGender(p.gender);
        setHeight(p.height.toString());
        setWeight(p.weight.toString());
        setActivityLevel(p.activityLevel);
        setMedicalNotes(p.medicalNotes || '');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);

    try {
      const response = await api.put('/api/profile', {
        age: Number(age),
        gender,
        height: Number(height),
        weight: Number(weight),
        activityLevel,
        medicalNotes
      });

      if (response.data.success) {
        setProfile(response.data.profile);
        setSuccessMsg('Your health profile has been successfully saved to our clinical ledger.');
        setTimeout(() => setSuccessMsg(null), 4000);
      }
    } catch (error) {
      console.error('Error updating health profile:', error);
    } finally {
      setSaving(false);
    }
  };

  const getBmiLabel = (bmi: number) => {
    if (bmi < 18.5) return { text: 'Underweight', color: 'text-amber-600' };
    if (bmi <= 24.9) return { text: 'Healthy Weight', color: 'text-emerald-600' };
    if (bmi <= 29.9) return { text: 'Overweight', color: 'text-amber-600' };
    return { text: 'Obesity', color: 'text-red-600' };
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
        <span className="mt-3 text-slate-500 font-medium">Loading biological profile logs...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-textMain tracking-tight">My Health Profile</h1>
        <p className="text-slate-500 text-sm mt-0.5">Manage biometrics, activity scores, and diagnostic chronic illness files.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card Edit Form */}
        <div className="bg-card p-6 sm:p-8 rounded-3xl border border-borderColor shadow-premium lg:col-span-2 space-y-6">
          <h3 className="text-lg font-bold text-textMain">Biometric Credentials</h3>

          {successMsg && (
            <div className="p-4 bg-success-light border border-success/30 text-success-dark rounded-2xl text-sm flex gap-3 items-start">
              <CheckCircle size={18} className="flex-shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-textMain">Age (Years)</label>
                <input
                  type="number"
                  required
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 28"
                  className="block w-full mt-2 px-4 py-3 border border-borderColor rounded-2xl text-textMain placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-textMain">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                  className="block w-full mt-2 px-4 py-3 border border-borderColor rounded-2xl text-textMain focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm bg-white"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-textMain flex items-center gap-1.5">
                  <Ruler size={16} className="text-slate-400" /> Height (cm)
                </label>
                <input
                  type="number"
                  required
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="e.g. 175"
                  className="block w-full mt-2 px-4 py-3 border border-borderColor rounded-2xl text-textMain placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-textMain flex items-center gap-1.5">
                  <Scale size={16} className="text-slate-400" /> Weight (kg)
                </label>
                <input
                  type="number"
                  required
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="e.g. 72"
                  className="block w-full mt-2 px-4 py-3 border border-borderColor rounded-2xl text-textMain placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-textMain flex items-center gap-1.5">
                <Activity size={16} className="text-slate-400" /> Physical Activity Class
              </label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value as any)}
                className="block w-full mt-2 px-4 py-3 border border-borderColor rounded-2xl text-textMain focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm bg-white"
              >
                <option value="sedentary">Sedentary (Little or no exercise)</option>
                <option value="lightly_active">Lightly Active (Light exercise 1-3 days/week)</option>
                <option value="moderately_active">Moderately Active (Moderate exercise 3-5 days/week)</option>
                <option value="very_active">Very Active (Hard exercise 6-7 days/week)</option>
                <option value="extra_active">Extra Active (Very hard daily exercise & physical job)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-textMain flex items-center gap-1.5">
                <FileText size={16} className="text-slate-400" /> Medical Notes & History
              </label>
              <textarea
                rows={3}
                value={medicalNotes}
                onChange={(e) => setMedicalNotes(e.target.value)}
                placeholder="Log any existing conditions, allergies, or medications (e.g. penicillin allergy, mild asthma)"
                className="block w-full mt-2 px-4 py-3 border border-borderColor rounded-2xl text-textMain placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm bg-white"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3.5 px-4 rounded-2xl shadow-premium flex items-center justify-center gap-2 disabled:opacity-50 transition-all cursor-pointer text-sm"
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving bio ledger...
                </>
              ) : (
                <>
                  <Save size={16} /> Save Profile Credentials
                </>
              )}
            </button>
          </form>
        </div>

        {/* Live Preview Sidebar */}
        <div className="space-y-6">
          {/* Live calculator indicators */}
          <div className="bg-card border border-borderColor p-6 rounded-3xl space-y-6 shadow-premium">
            <h3 className="font-bold text-textMain text-sm uppercase tracking-wider">Live Health Indexes</h3>
            
            {liveBmi !== null && liveScore !== null ? (
              <div className="space-y-5">
                {/* BMI Index */}
                <div className="bg-white p-4 rounded-2xl border border-borderColor shadow-sm flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-500">Calculated BMI</span>
                    <span className="text-2xl font-extrabold text-textMain block">{liveBmi}</span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider block mt-1 ${getBmiLabel(liveBmi).color}`}>
                      {getBmiLabel(liveBmi).text}
                    </span>
                  </div>
                  <div className="bg-primary/5 p-3 rounded-xl text-primary">
                    <Scale size={24} />
                  </div>
                </div>

                {/* Score Index */}
                <div className="bg-white p-4 rounded-2xl border border-borderColor shadow-sm flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-500">Predicted Health Score</span>
                    <span className="text-2xl font-extrabold text-textMain block">{liveScore}</span>
                    <span className="text-[10px] text-slate-400 font-bold block mt-1">
                      Target: 90+
                    </span>
                  </div>
                  <div className="bg-success/10 p-3 rounded-xl text-success">
                    <Heart className="fill-success" size={24} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-slate-400 text-xs py-8 text-center leading-relaxed">
                Provide height and weight in the form to generate live BMI predictions and safety indexes.
              </div>
            )}
          </div>

          {/* Guidelines info */}
          <div className="bg-slate-50 border border-slate-100 p-6 rounded-3xl text-xs text-slate-500 leading-relaxed space-y-2">
            <h4 className="font-bold text-slate-700 flex items-center gap-1">
              <TrendingUp size={14} className="text-primary" /> BMI Index Key:
            </h4>
            <ul className="space-y-1 pl-4 list-disc text-[11px]">
              <li>Underweight: &lt; 18.5</li>
              <li>Normal Range: 18.5 - 24.9</li>
              <li>Overweight: 25.0 - 29.9</li>
              <li>Obese: 30.0 or higher</li>
            </ul>
            <p className="pt-2 text-[10px] text-slate-400">
              Health score estimates are baseline indexes derived from standard health parameters and activity levels, used strictly for general wellness monitoring.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthProfile;
