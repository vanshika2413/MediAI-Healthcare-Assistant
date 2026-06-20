import React, { useState, useEffect, useRef } from 'react';
import api from '../utils/api';
import { 
  FileText, 
  Upload, 
  Loader2, 
  Printer, 
  CheckCircle, 
  AlertCircle, 
  Activity,
  ChevronRight,
  Clock
} from 'lucide-react';

interface Finding {
  parameter: string;
  value: string;
  referenceRange: string;
  status: 'normal' | 'high' | 'low' | 'critical' | 'unspecified';
  explanation: string;
}

interface TermExplanation {
  term: string;
  definition: string;
}

interface ReportResult {
  _id?: string;
  fileName: string;
  fileType: string;
  summary: string;
  findings: Finding[];
  explanations: TermExplanation[];
  recommendations: string[];
  createdAt: string;
}

const ReportAnalyzer: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [history, setHistory] = useState<ReportResult[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<ReportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoadingHistory(true);
      const response = await api.get('/api/report/history');
      if (response.data.success) {
        setHistory(response.data.history);
      }
    } catch (err) {
      console.error('Error fetching report logs:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      validateAndSetFile(droppedFile);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    const allowed = ['pdf', 'png', 'jpg', 'jpeg'];
    const ext = selectedFile.name.split('.').pop()?.toLowerCase();
    
    if (ext && allowed.includes(ext)) {
      setFile(selectedFile);
      setError(null);
    } else {
      setError('Invalid file type. Only PDF and images (PNG, JPG, JPEG) are supported.');
      setFile(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setError(null);
    setAnalyzing(true);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/api/report/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        setResult(response.data.report);
        setFile(null);
        fetchHistory();
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Report analysis failed. Check server log configurations.');
    } finally {
      setAnalyzing(false);
    }
  };

  const getStatusBadge = (status: Finding['status']) => {
    switch (status) {
      case 'normal':
        return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'high':
        return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'low':
        return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'critical':
        return 'text-red-600 bg-red-50 border-red-200 animate-pulse';
      default:
        return 'text-slate-500 bg-slate-50 border-slate-200';
    }
  };

  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 print:p-0">
      {/* Header - hide on print */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-extrabold text-textMain tracking-tight">Medical Report Analyzer</h1>
          <p className="text-slate-500 text-sm mt-0.5">Upload blood test sheets or health panel summaries to translate biomarkers.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print:block">
        {/* Upload Container - hide on print */}
        <div className="bg-card p-6 rounded-3xl border border-borderColor shadow-premium lg:col-span-2 space-y-6 print:hidden">
          <h3 className="text-lg font-bold text-textMain">Report Document Upload</h3>
          
          {error && (
            <div className="p-4 bg-danger/10 border border-danger/20 text-danger rounded-2xl text-sm flex gap-3 items-start">
              <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Drag & Drop Area */}
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-200 hover:border-primary rounded-3xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all bg-white group"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,.png,.jpg,.jpeg"
              className="hidden"
            />
            
            <div className="bg-primary/5 p-4 rounded-2xl text-primary group-hover:bg-primary/10 transition-colors mb-4">
              <Upload size={32} />
            </div>
            
            <h4 className="font-bold text-textMain text-base">Drag and drop file here</h4>
            <p className="text-xs text-slate-400 mt-1">Accepts PDF, PNG, JPG, or JPEG (Max 10MB)</p>
            <span className="mt-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-xl transition-all">
              Browse Files
            </span>
          </div>

          {/* Selected File Details */}
          {file && (
            <div className="bg-white p-4 border border-borderColor rounded-2xl flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3 truncate mr-4">
                <div className="bg-primary/10 p-2.5 rounded-xl text-primary">
                  <FileText size={20} />
                </div>
                <div className="truncate">
                  <h4 className="text-sm font-bold text-textMain truncate">{file.name}</h4>
                  <span className="text-xs text-slate-400">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                </div>
              </div>

              <button
                onClick={handleAnalyze}
                disabled={analyzing}
                className="bg-primary hover:bg-primary-dark text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-premium flex items-center gap-1.5 disabled:opacity-50 transition-all cursor-pointer flex-shrink-0"
              >
                {analyzing ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  'Start Analysis'
                )}
              </button>
            </div>
          )}
        </div>

        {/* History Sidebar - hide on print */}
        <div className="bg-card p-6 rounded-3xl border border-borderColor shadow-premium h-[395px] overflow-y-auto flex flex-col print:hidden">
          <h3 className="font-bold text-textMain mb-4 flex items-center gap-1.5 text-sm uppercase tracking-wider">
            <Clock size={16} className="text-primary" /> Past Uploads
          </h3>

          {loadingHistory ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="animate-spin text-primary" size={20} />
            </div>
          ) : history.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-center text-slate-400 text-xs">
              No medical report logs in this account yet.
            </div>
          ) : (
            <div className="space-y-3 flex-1">
              {history.map((h) => (
                <button
                  key={h._id}
                  onClick={() => setResult(h)}
                  className="w-full bg-white p-3.5 border border-borderColor hover:border-primary/50 text-left transition-all shadow-sm rounded-2xl flex flex-col gap-1.5 group cursor-pointer"
                >
                  <span className="text-[10px] font-bold text-slate-400">
                    {new Date(h.createdAt).toLocaleDateString()}
                  </span>
                  <span className="text-sm font-semibold text-textMain truncate group-hover:text-primary transition-colors">
                    {h.fileName}
                  </span>
                  <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-md text-slate-500 uppercase font-bold self-start">
                    {h.fileType}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Analysis Output Layout */}
      {result && (
        <div className="bg-card p-6 sm:p-8 rounded-3xl border border-borderColor shadow-premium space-y-6 print:bg-white print:border-none print:shadow-none print:p-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-borderColor pb-5 gap-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">MediAI Clinic Report</span>
              <h3 className="text-xl font-bold text-textMain mt-1">Laboratory Panel Summary</h3>
              <p className="text-xs text-slate-500 mt-1">Document: <strong>{result.fileName}</strong> • Log Date: {new Date(result.createdAt).toLocaleDateString()}</p>
            </div>
            
            <button
              onClick={triggerPrint}
              className="bg-slate-100 hover:bg-slate-200 border border-borderColor text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all self-start sm:self-auto cursor-pointer print:hidden"
            >
              <Printer size={14} /> Print / Export PDF
            </button>
          </div>

          {/* High-level Summary */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-textMain text-sm uppercase tracking-wider">Report Summary</h4>
            <p className="text-sm text-slate-600 leading-relaxed bg-white p-5 border border-borderColor rounded-2xl">{result.summary}</p>
          </div>

          {/* Laboratory Findings Table */}
          <div className="space-y-4">
            <h4 className="font-bold text-textMain text-sm uppercase tracking-wider">Lab Findings & Parameters</h4>
            <div className="border border-borderColor rounded-2xl overflow-hidden bg-white shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-borderColor text-xs font-bold text-slate-500 uppercase">
                    <th className="py-3 px-4">Test Parameter</th>
                    <th className="py-3 px-4">Value</th>
                    <th className="py-3 px-4">Reference Range</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Biomarker Explanation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderColor text-sm text-slate-600">
                  {result.findings.map((find, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-textMain">{find.parameter}</td>
                      <td className="py-3.5 px-4 font-semibold">{find.value}</td>
                      <td className="py-3.5 px-4 text-xs text-slate-500">{find.referenceRange}</td>
                      <td className="py-3.5 px-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${getStatusBadge(find.status)}`}>
                          {find.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs leading-normal max-w-xs">{find.explanation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Medical Terms Glossary */}
          {result.explanations && result.explanations.length > 0 && (
            <div className="space-y-4">
              <h4 className="font-bold text-textMain text-sm uppercase tracking-wider">Medical Vocabulary Explanation</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.explanations.map((exp, idx) => (
                  <div key={idx} className="bg-white p-5 border border-borderColor rounded-2xl space-y-1">
                    <span className="font-bold text-textMain text-sm block">{exp.term}</span>
                    <p className="text-xs text-slate-500 leading-relaxed">{exp.definition}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actionable Recommendations */}
          <div className="space-y-4">
            <h4 className="font-bold text-textMain text-sm uppercase tracking-wider">Lifestyle Recommendations</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {result.recommendations.map((rec, idx) => (
                <div key={idx} className="flex items-start gap-3 bg-white p-4 border border-borderColor rounded-2xl">
                  <CheckCircle className="text-success mt-0.5 flex-shrink-0" size={18} />
                  <span className="text-sm text-slate-700 leading-normal">{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportAnalyzer;
