import React, { useState } from 'react';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { InputSection } from './components/InputSection';
import { AnalysisResult, AnalysisStatus } from './types';
import { analyzeFeedbackData } from './services/geminiService';

export default function App() {
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAnalyze = async (data: string) => {
    setStatus(AnalysisStatus.ANALYZING);
    setErrorMsg(null);
    try {
      const analysis = await analyzeFeedbackData(data);
      setResult(analysis);
      setStatus(AnalysisStatus.COMPLETE);
    } catch (err: any) {
      console.error(err);
      setStatus(AnalysisStatus.ERROR);
      setErrorMsg(err.message || "An unexpected error occurred during analysis. Please check your data format and try again.");
    }
  };

  const handleReset = () => {
    setResult(null);
    setStatus(AnalysisStatus.IDLE);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
                  E
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  EduMetric AI
                </span>
              </div>
            </div>
            <div className="flex items-center">
               <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded">v1.0.0</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center py-10 px-4 sm:px-6">
        {status === AnalysisStatus.IDLE && (
          <InputSection onAnalyze={handleAnalyze} isLoading={false} />
        )}

        {status === AnalysisStatus.ANALYZING && (
          <InputSection onAnalyze={handleAnalyze} isLoading={true} />
        )}

        {status === AnalysisStatus.COMPLETE && result && (
          <AnalysisDashboard data={result} onReset={handleReset} />
        )}

        {status === AnalysisStatus.ERROR && (
           <div className="text-center space-y-4 max-w-md mx-auto">
             <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200">
                <h3 className="font-bold">Analysis Failed</h3>
                <p className="text-sm mt-1">{errorMsg}</p>
             </div>
             <button 
               onClick={handleReset}
               className="text-indigo-600 font-medium hover:underline"
             >
               Try Again
             </button>
           </div>
        )}
      </main>
      
      {/* Footer */}
       <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
          <p>© {new Date().getFullYear()} EduMetric AI. Powered by Google Gemini.</p>
        </div>
      </footer>
    </div>
  );
}
