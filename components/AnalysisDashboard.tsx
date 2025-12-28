import React, { useState } from 'react';
import { AnalysisResult, TeacherEvaluation, SubjectEvaluation } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Award, BookOpen, TrendingUp, AlertTriangle, CheckCircle, Download, ChevronRight, ChevronDown } from 'lucide-react';

interface AnalysisDashboardProps {
  data: AnalysisResult;
  onReset: () => void;
}

const GRADE_COLORS: Record<string, string> = {
  'Excellent': '#22c55e', // green-500
  'Very Good': '#3b82f6', // blue-500
  'Good': '#6366f1', // indigo-500
  'Average': '#eab308', // yellow-500
  'Needs Improvement': '#ef4444', // red-500
};

const GradeBadge = ({ grade }: { grade: string }) => {
  const color = GRADE_COLORS[grade] || '#9ca3af';
  return (
    <span style={{ backgroundColor: `${color}20`, color: color }} className="px-2 py-1 rounded-md text-xs font-bold border border-current whitespace-nowrap">
      {grade}
    </span>
  );
};

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ data, onReset }) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'teachers' | 'subjects'>('summary');

  return (
    <div className="w-full max-w-7xl mx-auto p-4 space-y-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Award className="w-6 h-6 text-indigo-600" />
            Academic Feedback Report
          </h1>
          <p className="text-slate-500 text-sm mt-1">AI-generated analysis based on survey data</p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
           <button 
            onClick={onReset}
            className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            New Analysis
          </button>
          <button 
            onClick={() => window.print()}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Export Report
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 overflow-x-auto">
        {(['summary', 'teachers', 'subjects'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === tab 
                ? 'border-indigo-600 text-indigo-600' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="min-h-[60vh]">
        {activeTab === 'summary' && <SummaryView summary={data.summary} teachers={data.teachers} />}
        {activeTab === 'teachers' && <TeachersView teachers={data.teachers} />}
        {activeTab === 'subjects' && <SubjectsView subjects={data.subjects} />}
      </div>
    </div>
  );
};

/* --- Sub-Components --- */

const SummaryView = ({ summary, teachers }: { summary: AnalysisResult['summary'], teachers: TeacherEvaluation[] }) => {
  // Sort teachers for chart - assuming API returns sorted, but ensuring here for visualization safety
  const sortedTeachers = [...teachers].sort((a, b) => b.overallRating - a.overallRating);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-600" /> Management Summary
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Chart Section */}
          <div className="md:col-span-2 space-y-6">
             <div>
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">Faculty Rankings</h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={sortedTeachers} layout="vertical" margin={{ left: 40, right: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={true} />
                      <XAxis type="number" domain={[0, 5]} hide />
                      <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
                      <Tooltip 
                        cursor={{fill: '#f1f5f9'}}
                        contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                      />
                      <Bar dataKey="overallRating" radius={[0, 4, 4, 0]} barSize={20}>
                        {sortedTeachers.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={GRADE_COLORS[entry.grade] || '#6366f1'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
             </div>

             <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
                <h3 className="text-lg font-semibold text-indigo-900 mb-3 flex items-center gap-2">
                  <BookOpen className="w-5 h-5" /> Department Insights
                </h3>
                <ul className="space-y-2">
                  {summary.departmentInsights.map((insight, idx) => (
                    <li key={idx} className="text-sm text-indigo-800 flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 bg-indigo-500 rounded-full flex-shrink-0" />
                      {insight}
                    </li>
                  ))}
                </ul>
             </div>
          </div>

          {/* Key Metrics Section */}
          <div className="space-y-6">
            <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Top Performers</p>
              <ul className="space-y-2">
                {summary.topPerformingTeachers.map((t, i) => (
                  <li key={i} className="text-sm font-medium text-green-700 flex items-center gap-2 bg-white px-3 py-2 rounded border border-slate-100 shadow-sm">
                    <Award className="w-4 h-4 text-green-500" /> {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Priority Attention</p>
              <ul className="space-y-2">
                {summary.subjectsRequiringImprovement.map((s, i) => (
                  <li key={i} className="text-sm font-medium text-red-700 flex items-center gap-2 bg-white px-3 py-2 rounded border border-slate-100 shadow-sm">
                    <AlertTriangle className="w-4 h-4 text-red-500" /> {s}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-amber-50 p-5 rounded-lg border border-amber-100">
               <p className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-3">Faculty Development</p>
               <ul className="space-y-2">
                 {summary.facultyDevelopmentSuggestions.map((sug, idx) => (
                   <li key={idx} className="text-xs text-amber-900 flex items-start gap-2">
                     <span className="mt-1 w-1 h-1 bg-amber-500 rounded-full flex-shrink-0" />
                     {sug}
                   </li>
                 ))}
               </ul>
            </div>
            
            <div className="text-center text-xs text-slate-400">
               Confidence Level: <span className="font-medium text-slate-600">{summary.confidenceLevel}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TeachersView = ({ teachers }: { teachers: TeacherEvaluation[] }) => {
  return (
    <div className="grid grid-cols-1 gap-6">
      {teachers.map((teacher, idx) => (
        <div key={idx} className={`bg-white rounded-xl shadow-sm border ${teacher.isBelowDeptAverage ? 'border-red-300 ring-1 ring-red-100' : 'border-slate-200'} overflow-hidden transition-all hover:shadow-md`}>
          <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h3 className="text-xl font-bold text-slate-800">{teacher.name}</h3>
                <GradeBadge grade={teacher.grade} />
                {teacher.isBelowDeptAverage && (
                   <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-600 uppercase tracking-wide border border-red-200 flex items-center gap-1">
                     <TrendingUp className="w-3 h-3 rotate-180" /> Below Avg
                   </span>
                )}
              </div>
              <p className="text-slate-500 text-sm mt-1">{teacher.subjects.join(', ')}</p>
            </div>
            <div className="text-right">
                <p className="text-sm text-slate-500">Overall Rating</p>
                <p className="text-3xl font-bold text-slate-900">{teacher.overallRating.toFixed(2)}<span className="text-base text-slate-400 font-normal">/5</span></p>
            </div>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
               <h4 className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-2">
                 <BookOpen className="w-3 h-3" /> Student Perception
               </h4>
               <p className="text-sm text-slate-700 italic">"{teacher.studentPerceptionSummary}"</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" /> Strengths
                </h4>
                <ul className="space-y-2">
                  {teacher.strengths.map((str, i) => (
                    <li key={i} className="text-sm text-slate-600 bg-green-50 px-3 py-2 rounded-lg border border-green-100">
                      {str}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" /> Improvement Areas
                </h4>
                <ul className="space-y-2">
                  {teacher.improvementAreas.map((imp, i) => (
                    <li key={i} className="text-sm text-slate-600 bg-amber-50 px-3 py-2 rounded-lg border border-amber-100">
                      {imp}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-500" /> AI Action Plan
                </h4>
                <div className="text-sm text-slate-600 bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                  {teacher.actionPlan}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const SubjectsView = ({ subjects }: { subjects: SubjectEvaluation[] }) => {
  return (
    <div className="grid grid-cols-1 gap-6">
      {subjects.map((subject, idx) => (
        <div key={idx} className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
             <div>
               <h3 className="text-xl font-bold text-slate-800">{subject.name}</h3>
               <div className="flex items-center gap-2 mt-1">
                 <GradeBadge grade={subject.grade} />
               </div>
             </div>
             <div className="text-right">
                <span className="text-3xl font-bold text-slate-900">{subject.overallRating.toFixed(2)}</span>
                <span className="text-slate-400 text-sm ml-1">/5</span>
             </div>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
               <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Performance Summary</h4>
               <p className="text-sm text-slate-700">{subject.overallPerformanceSummary}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Strengths</p>
                <div className="flex flex-wrap gap-2">
                  {subject.strengths.map((s, i) => (
                    <span key={i} className="text-xs font-medium text-green-700 bg-green-50 px-2.5 py-1.5 rounded-md border border-green-100">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Weaknesses</p>
                <div className="flex flex-wrap gap-2">
                  {subject.weaknesses.map((w, i) => (
                    <span key={i} className="text-xs font-medium text-red-700 bg-red-50 px-2.5 py-1.5 rounded-md border border-red-100">
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            </div>

             <div className="bg-indigo-50 p-5 rounded-lg border border-indigo-100">
                <p className="text-xs font-bold text-indigo-800 uppercase mb-2 flex items-center gap-2">
                  <TrendingUp className="w-3 h-3" /> Improvement Suggestions
                </p>
                <ul className="list-disc list-inside space-y-1">
                   {subject.suggestions.map((s, i) => (
                     <li key={i} className="text-sm text-indigo-900">{s}</li>
                   ))}
                </ul>
             </div>
          </div>
        </div>
      ))}
    </div>
  );
};
