import React, { useState } from 'react';
import { FileText, Play, Loader2, Info } from 'lucide-react';

interface InputSectionProps {
  onAnalyze: (data: string) => void;
  isLoading: boolean;
}

export const InputSection: React.FC<InputSectionProps> = ({ onAnalyze, isLoading }) => {
  const [inputText, setInputText] = useState('');

  const handlePasteDemo = () => {
    const demoData = `Timestamp,Student ID,Subject,Teacher Name,Content Quality (1-5),Teaching Style (1-5),Responsiveness (1-5),Comments
2023-10-01,101,Advanced Calculus,Dr. Smith,5,4,5,"Great explanations but moves a bit fast."
2023-10-01,102,Advanced Calculus,Dr. Smith,5,5,5,"Excellent teacher. Very supportive."
2023-10-01,103,Advanced Calculus,Dr. Smith,4,3,4,"Hard to follow sometimes."
2023-10-01,104,Software Engineering,Prof. Johnson,3,2,3,"Lectures are boring. Just reading slides."
2023-10-01,105,Software Engineering,Prof. Johnson,2,2,2,"Not engaging at all. Needs more practical examples."
2023-10-01,106,Software Engineering,Prof. Johnson,4,3,3,"Content is good but delivery is dry."
2023-10-01,107,Data Structures,Mrs. Davis,5,5,5,"Best teacher ever! Makes coding fun."
2023-10-01,108,Data Structures,Mrs. Davis,5,5,4,"Very clear concepts."`;
    setInputText(demoData);
  };

  return (
    <div className="w-full max-w-3xl mx-auto p-6 bg-white rounded-2xl shadow-xl border border-slate-100 animate-in slide-in-from-bottom-4 duration-700">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-indigo-100 mb-4">
          <FileText className="w-6 h-6 text-indigo-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Academic Feedback Analyzer</h2>
        <p className="text-slate-500 mt-2">
          Paste your student feedback data from Excel/CSV below. 
          The AI will grade faculty, identify trends, and suggest improvements.
        </p>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <textarea
            className="w-full h-64 p-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none font-mono text-sm text-slate-700"
            placeholder="Paste your Excel/CSV data here...&#10;Columns should include: Subject, Teacher Name, Ratings, Comments"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isLoading}
          />
          <div className="absolute bottom-4 right-4 flex gap-2">
             <button
              onClick={handlePasteDemo}
              className="text-xs text-slate-500 hover:text-indigo-600 font-medium px-3 py-1.5 rounded-md bg-white border border-slate-200 shadow-sm transition-colors"
              disabled={isLoading}
             >
               Paste Demo Data
             </button>
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 flex gap-3 items-start">
           <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
           <div className="text-sm text-blue-800">
             <strong>Analysis Strategy:</strong> The AI will auto-detect columns. Ensure your data has a "Teacher Name", "Subject", and at least one numerical rating or feedback text column.
           </div>
        </div>

        <button
          onClick={() => onAnalyze(inputText)}
          disabled={!inputText.trim() || isLoading}
          className={`w-full py-4 rounded-xl font-semibold text-lg flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl ${
            !inputText.trim() || isLoading
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-[0.99]'
          }`}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing Data...
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-current" />
              Generate Report
            </>
          )}
        </button>
      </div>
    </div>
  );
};
