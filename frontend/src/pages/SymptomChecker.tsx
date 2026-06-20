import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import {
  Activity,
  ChevronRight,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Info,
  Clock,
  User,
  Heart,
  Printer,
  FileText,
  ClipboardList,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

interface PossibleCondition {
  condition: string;
  probability: string;
  explanation: string;
}

interface AnalysisResult {
  _id?: string;
  age: number;
  gender: string;
  symptoms: string;
  duration: string;
  notes?: string;
  possibleConditions: PossibleCondition[];
  riskLevel: 'low' | 'medium' | 'high';
  recommendations: string[];
  isEmergency: boolean;
  createdAt: string;
  simulated?: boolean;
}

const SymptomChecker = () => {
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('male');
  const [symptoms, setSymptoms] = useState('');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');

  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoadingHistory(true);
      const response = await api.get('/api/symptom/history');

      if (response.data.success) {
        setHistory(response.data.history);
      }
    } catch (err) {
      console.error("Error fetching symptom checker history:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!age.trim() || !symptoms.trim() || !duration.trim()) {
      setError("Please specify Age, Symptoms description, and Duration.");
      return;
    }

    setError(null);
    setSubmitting(true);
    setResult(null);

    try {
      const payload = {
        age: Number(age),
        gender,
        symptoms: symptoms.trim(),
        duration: duration.trim(),
        notes: notes.trim()
      };

      const response = await api.post('/api/symptom/check', payload);

      if (response.data.success) {
        setResult(response.data.analysis);
        setSymptoms('');
        setDuration('');
        setNotes('');
        fetchHistory();
      }
    } catch (err: any) {
      console.error("Symptom Checker submit error:", err);
      setError(
        err.response?.data?.message ||
        "An error occurred while compiling your symptom analysis report."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getRiskDetails = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'low':
        return { 
          label: 'Low Risk Profile', 
          badgeColor: 'text-emerald-600 bg-emerald-50 border-emerald-200', 
          desc: 'Indicates symptoms associated with minor ailments. Continue monitoring.'
        };
      case 'medium':
        return { 
          label: 'Moderate Risk Profile', 
          badgeColor: 'text-amber-600 bg-amber-50 border-amber-200', 
          desc: 'Indicates symptoms that warrant medical evaluation if they persist or worsen.'
        };
      case 'high':
        return { 
          label: 'High Risk Profile', 
          badgeColor: 'text-red-600 bg-red-50 border-red-200 animate-pulse', 
          desc: 'Significant clinical indicators detected. Prompt evaluation by a physician is advised.'
        };
    }
  };

  const getProbabilityColor = (prob: string) => {
    const p = prob.toLowerCase();
    if (p.includes('high')) return 'text-red-600 bg-red-50 border-red-200';
    if (p.includes('moderate') || p.includes('medium')) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-emerald-600 bg-emerald-50 border-emerald-200';
  };

  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 print:p-0">
      {/* Header - Hidden on print */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-extrabold text-textMain tracking-tight">Symptom Checker</h1>
          <p className="text-slate-500 text-sm mt-0.5">Analyze clinical symptoms, evaluate risk thresholds, and review guidance.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print:block">
        
        {/* Form Column - Hidden on print */}
        <div className="bg-card p-6 sm:p-8 rounded-3xl border border-borderColor shadow-premium lg:col-span-2 space-y-6 print:hidden">
          <div className="flex items-center gap-2 pb-2 border-b border-borderColor">
            <ClipboardList className="text-primary" size={20} />
            <h3 className="text-lg font-bold text-textMain">Symptom Registration Form</h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-4 bg-danger/10 border border-danger/20 text-danger rounded-2xl text-sm flex gap-3 items-start animate-shake">
                <AlertTriangle size={18} className="flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-textMain flex items-center gap-1.5">
                  <User size={16} className="text-slate-400" /> Patient Age
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  max="125"
                  placeholder="e.g. 35"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="block w-full mt-2 px-4 py-3 border border-borderColor rounded-2xl text-textMain placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-textMain">Biological Sex</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="block w-full mt-2 px-4 py-3 border border-borderColor rounded-2xl text-textMain focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm bg-white"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-textMain flex items-center gap-1.5">
                <Activity size={16} className="text-slate-400" /> Describe Symptoms
              </label>
              <textarea
                required
                rows={3}
                placeholder="Describe your symptoms in detail (e.g. throbbing headache behind the eyes, sore throat, or sharp chest pain spreading to left arm)"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                className="block w-full mt-2 px-4 py-3 border border-borderColor rounded-2xl text-textMain placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-textMain flex items-center gap-1.5">
                  <Clock size={16} className="text-slate-400" /> Symptom Duration
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 3 days, 2 hours, 1 week"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="block w-full mt-2 px-4 py-3 border border-borderColor rounded-2xl text-textMain placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-textMain">Clinical Notes / Additional Context (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. history of asthma, allergy to aspirin"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="block w-full mt-2 px-4 py-3 border border-borderColor rounded-2xl text-textMain placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3.5 px-4 rounded-2xl shadow-premium flex items-center justify-center gap-2 disabled:opacity-50 transition-all cursor-pointer text-sm"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Processing Symptom Analysis...
                </>
              ) : (
                <>
                  <Activity size={16} /> Analyze Symptoms
                </>
              )}
            </button>
          </form>
        </div>

        {/* History Sidebar - Hidden on print */}
        <div className="bg-card p-6 rounded-3xl border border-borderColor shadow-premium h-[420px] overflow-y-auto flex flex-col print:hidden">
          <h3 className="font-bold text-textMain mb-4 flex items-center gap-1.5 text-sm uppercase tracking-wider">
            <Clock size={16} className="text-primary" /> Past Checks
          </h3>

          {loadingHistory ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="animate-spin text-primary" size={20} />
            </div>
          ) : history.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-center text-slate-400 text-xs px-4">
              No recent checks stored in your health record.
            </div>
          ) : (
            <div className="space-y-3 flex-1">
              {history.map((h) => (
                <button
                  key={h._id}
                  onClick={() => setResult(h)}
                  className="w-full bg-white p-3.5 border border-borderColor hover:border-primary/50 text-left transition-all shadow-sm rounded-2xl flex flex-col gap-1.5 group cursor-pointer"
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="text-[10px] font-bold text-slate-400">
                      {new Date(h.createdAt).toLocaleDateString()}
                    </span>
                    <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded border ${
                      h.riskLevel === 'high' ? 'text-red-600 bg-red-50 border-red-200' :
                      h.riskLevel === 'medium' ? 'text-amber-600 bg-amber-50 border-amber-200' :
                      'text-emerald-600 bg-emerald-50 border-emerald-200'
                    }`}>
                      {h.riskLevel}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-textMain truncate group-hover:text-primary transition-colors">
                    {h.symptoms}
                  </span>
                  <span className="text-[9px] text-slate-400">
                    Duration: {h.duration} • Age: {h.age}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Result Section */}
      {result && (
        <div className="bg-card p-6 sm:p-8 rounded-3xl border border-borderColor shadow-premium space-y-6 print:bg-white print:border-none print:shadow-none print:p-0 animate-fadeIn">
          
          {/* Diagnostic Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-borderColor pb-5 gap-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-sans">MediAI Clinical Telemetry</span>
              <h3 className="text-xl font-bold text-textMain mt-1">Symptom Analysis Report</h3>
              <p className="text-xs text-slate-500 mt-1">
                Patient: <strong>{result.age} yrs ({result.gender})</strong> • Audit Time: {new Date(result.createdAt).toLocaleString()}
                {result.simulated && (
                  <span className="ml-2 inline-block bg-primary/10 text-primary text-[9px] font-bold px-2 py-0.5 rounded-full border border-primary/20">
                    Offline Simulation Fallback
                  </span>
                )}
              </p>
            </div>
            
            <button
              onClick={triggerPrint}
              className="bg-slate-100 hover:bg-slate-200 border border-borderColor text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all self-start sm:self-auto cursor-pointer print:hidden"
            >
              <Printer size={14} /> Print Report / Export PDF
            </button>
          </div>

          {/* Emergency Flashing Red Alert */}
          {result.isEmergency && (
            <div className="p-5 bg-danger/10 border-2 border-danger/30 rounded-3xl flex flex-col sm:flex-row items-start gap-4 shadow-sm animate-pulse">
              <div className="bg-danger/20 p-2.5 rounded-2xl text-danger mt-1 sm:mt-0 flex-shrink-0">
                <ShieldAlert size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-danger text-lg uppercase tracking-wide">CRITICAL SAFETY EMERGENCY ALERT</h3>
                <p className="text-slate-800 text-sm leading-relaxed">
                  The clinical symptoms registered indicate high-risk cardiac or neurological emergencies. <strong>Please dial emergency medical services (911 or local emergency numbers) immediately</strong> or transport to the nearest emergency department. Do not drive yourself.
                </p>
              </div>
            </div>
          )}

          {/* Symptom Context Card */}
          <div className="bg-white p-5 border border-borderColor rounded-2xl space-y-2">
            <h4 className="font-bold text-textMain text-xs uppercase tracking-wider">Patient Logged Presentation</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm leading-relaxed">
              <p className="text-slate-600">
                <strong>Symptoms Documented:</strong> {result.symptoms}
              </p>
              <p className="text-slate-600">
                <strong>Reported Duration:</strong> {result.duration} {result.notes ? `• Notes: ${result.notes}` : ''}
              </p>
            </div>
          </div>

          {/* Risk Level assessment card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 border border-borderColor rounded-2xl md:col-span-1 flex flex-col justify-center items-center text-center space-y-2.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Calculated Risk Index</span>
              <span className={`text-xs font-bold px-3 py-1 rounded-full border uppercase ${getRiskDetails(result.riskLevel).badgeColor}`}>
                {getRiskDetails(result.riskLevel).label}
              </span>
              <p className="text-slate-500 text-xs leading-relaxed max-w-[200px]">
                {getRiskDetails(result.riskLevel).desc}
              </p>
            </div>

            {/* Possible Conditions Grid */}
            <div className="md:col-span-2 space-y-3.5">
              <h4 className="font-bold text-textMain text-xs uppercase tracking-wider">Possible Clinical Classifications</h4>
              <div className="grid grid-cols-1 gap-3">
                {result.possibleConditions && result.possibleConditions.map((cond, idx) => (
                  <div key={idx} className="bg-white p-4.5 border border-borderColor rounded-2xl flex flex-col sm:flex-row sm:items-start justify-between gap-4 shadow-sm hover:border-slate-300 transition-colors">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <h5 className="font-bold text-textMain text-sm">{cond.condition}</h5>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase ${getProbabilityColor(cond.probability)}`}>
                          {cond.probability} Probability
                        </span>
                      </div>
                      <p className="text-slate-500 text-xs leading-relaxed">{cond.explanation}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Actionable Recommendations Checklist */}
          {result.recommendations && result.recommendations.length > 0 && (
            <div className="space-y-4">
              <h4 className="font-bold text-textMain text-xs uppercase tracking-wider">Actionable Lifestyle Recommendations</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.recommendations.map((rec, idx) => (
                  <div key={idx} className="flex items-start gap-3 bg-white p-4 border border-borderColor rounded-2xl shadow-sm">
                    <CheckCircle2 className="text-success mt-0.5 flex-shrink-0" size={18} />
                    <span className="text-xs text-slate-700 leading-normal">{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Clinical Disclaimer */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] text-slate-400 leading-relaxed">
            <strong>Clinical Disclaimer:</strong> MediAI is an informational artificial intelligence guidance client, not a licensed medical diagnosis tool. Do not alter medicine prescriptions or avoid direct clinical counsel based on artificial intelligence telemetry assessments. In case of high severity warnings or active trauma, seek professional care immediately.
          </div>
        </div>
      )}
    </div>
  );
};

export default SymptomChecker;