export interface TeacherEvaluation {
  name: string;
  subjects: string[];
  overallRating: number;
  grade: string;
  strengths: string[];
  improvementAreas: string[];
  actionPlan: string;
  studentPerceptionSummary: string;
  isBelowDeptAverage: boolean;
}

export interface SubjectEvaluation {
  name: string;
  overallRating: number;
  grade: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  overallPerformanceSummary: string;
}

export interface OverallSummary {
  topPerformingTeachers: string[];
  subjectsRequiringImprovement: string[];
  departmentInsights: string[];
  confidenceLevel: string;
  facultyDevelopmentSuggestions: string[];
}

export interface AnalysisResult {
  teachers: TeacherEvaluation[];
  subjects: SubjectEvaluation[];
  summary: OverallSummary;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}
