import React, { useState } from 'react';
import api from '../utils/api';
import {
  Heart,
  Search,
  Loader2,
  AlertOctagon,
  CheckCircle,
  ShieldAlert,
  Info,
  Calendar
} from 'lucide-react';

interface MedicineDetails {
  name: string;
  purpose: string;
  uses: string[];
  sideEffects: string[];
  precautions: string[];
  storage: string;
  warnings: string[];
}

const MedicineAssistant: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [medicine, setMedicine] = useState<MedicineDetails | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setMedicine(null);

    try {
      const response = await api.post('/api/medicine/info', { name: query });
      if (response.data.success) {
        setMedicine(response.data.medicine);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to find drug information. Verify server connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-textMain tracking-tight">Medicine Assistant</h1>
        <p className="text-slate-500 text-sm mt-0.5">Find active components, category classifications, and critical safety precautions.</p>
      </div>

      {/* Search Input Bar */}
      <div className="bg-card p-6 rounded-3xl border border-borderColor shadow-premium max-w-3xl">
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1 rounded-2xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search size={18} />
            </div>
            <input
              type="text"
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter generic or brand name (e.g. Metformin, Aspirin, Ibuprofen)"
              className="block w-full pl-10 pr-4 py-3.5 border border-borderColor rounded-2xl text-textMain placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm bg-white transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="bg-primary hover:bg-primary-dark text-white font-bold px-6 py-3.5 rounded-2xl shadow-premium flex items-center gap-1.5 disabled:opacity-50 transition-all cursor-pointer flex-shrink-0 text-sm"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Searching...
              </>
            ) : (
              'Search Medicine'
            )}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-4 bg-danger/10 border border-danger/20 text-danger rounded-2xl text-sm flex gap-3 items-start">
            <AlertOctagon size={18} className="flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Medicine Info Display Cards */}
      {medicine && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info Columns */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title / Class Card */}
            <div className="bg-card p-6 rounded-3xl border border-borderColor shadow-premium flex items-start gap-4">
              <div className="bg-primary/10 p-4 rounded-2xl text-primary flex-shrink-0">
                <Heart size={32} />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Pharmacology File</span>
                <h2 className="text-2xl font-extrabold text-textMain">{medicine.name}</h2>
                <p className="text-slate-500 text-sm leading-relaxed mt-1">
                  <strong>Drug Category & Purpose:</strong> {medicine.purpose}
                </p>
              </div>
            </div>

            {/* Indicated Uses Card */}
            <div className="bg-card p-6 rounded-3xl border border-borderColor shadow-premium space-y-4">
              <h3 className="font-bold text-textMain text-sm uppercase tracking-wider">Primary Uses & Indications</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {medicine.uses.map((use, idx) => (
                  <div key={idx} className="flex items-start gap-3 bg-white p-4 border border-borderColor rounded-2xl shadow-sm">
                    <CheckCircle className="text-success mt-0.5 flex-shrink-0" size={18} />
                    <span className="text-sm text-slate-700 leading-normal">{use}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Side Effects Card */}
            <div className="bg-card p-6 rounded-3xl border border-borderColor shadow-premium space-y-4">
              <h3 className="font-bold text-textMain text-sm uppercase tracking-wider">Side Effects (Monitor closely)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {medicine.sideEffects.map((effect, idx) => (
                  <div key={idx} className="flex items-start gap-3 bg-white p-4 border border-borderColor rounded-2xl shadow-sm">
                    <div className="h-1.5 w-1.5 bg-danger rounded-full mt-2.5 flex-shrink-0"></div>
                    <span className="text-sm text-slate-700 leading-normal">{effect}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar Info column */}
          <div className="space-y-6">
            {/* Critical Warnings */}
            {medicine.warnings && medicine.warnings.length > 0 && (
              <div className="bg-danger-light border border-danger/20 p-6 rounded-3xl space-y-4 shadow-sm">
                <h3 className="font-bold text-danger text-sm uppercase tracking-wider flex items-center gap-1.5">
                  <AlertOctagon size={18} /> Critical Warnings
                </h3>
                <div className="space-y-3">
                  {medicine.warnings.map((warning, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed font-semibold">
                      <ShieldAlert size={16} className="text-danger flex-shrink-0 mt-0.5" />
                      <span>{warning}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Precautions */}
            <div className="bg-card border border-borderColor p-6 rounded-3xl space-y-4 shadow-premium">
              <h3 className="font-bold text-textMain text-sm uppercase tracking-wider flex items-center gap-1.5">
                <Info size={16} className="text-primary" /> Safety Precautions
              </h3>
              <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
                {medicine.precautions.map((prec, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <div className="h-1.5 w-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                    <span>{prec}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Storage */}
            <div className="bg-card border border-borderColor p-6 rounded-3xl space-y-2 shadow-premium">
              <h3 className="font-bold text-textMain text-sm uppercase tracking-wider flex items-center gap-1.5">
                <Calendar size={16} className="text-primary" /> Storage Guidelines
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed pt-1.5">{medicine.storage}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicineAssistant;
