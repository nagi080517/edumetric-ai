import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeFeedbackData = async (rawData: string): Promise<AnalysisResult> => {
  // Using gemini-3-flash-preview as it is the current recommended model for text tasks
  const model = "gemini-3-flash-preview";

  const prompt = `
    You are an AI Academic Feedback Analyzer.

    I have pasted tabular data below representing student feedback survey responses.
    The data is separated by tabs or commas and includes headers.

    Important:
    - The pasted content represents student feedback survey responses.
    - Treat the pasted data as the full dataset.
    - Do NOT assume missing data.

    ---------------------------------
    TASKS
    ---------------------------------

    1. PARSE THE DATA
    - Identify the column headers.
    - Convert the pasted table into a structured dataset.
    - Detect:
      • Subject Name column
      • Teacher Name column
      • Rating-based columns (numeric or scale)
      • Text feedback columns (if any)

    2. DATA CLEANING
    - Ignore empty cells.
    - Convert rating scales to numbers if required.
    - If responses use words (Excellent, Good, etc.), map them to numbers logically.
    - Mention assumptions clearly if mapping is used (internal logic).

    3. SCORING & GRADING
    For EACH subject and EACH teacher:
    - Compute:
      • Average rating per parameter
      • Overall rating (out of 5)
    - Assign grades:
      • Excellent (>= 4.5)
      • Very Good (4.0–4.49)
      • Good (3.5–3.99)
      • Average (3.0–3.49)
      • Needs Improvement (< 3.0)

    4. AI ANALYSIS
    - Identify strongest aspects per subject and teacher.
    - Identify weakest aspects.
    - Detect inconsistencies (high variation in ratings).
    - Highlight serious concerns if any score is critically low.

    5. TEXT FEEDBACK ANALYSIS (if present)
    - Perform sentiment analysis (Positive / Neutral / Negative).
    - Extract recurring student comments.
    - Summarize common praise.
    - Summarize common complaints.

    6. ACTIONABLE FEEDBACK (IMPORTANT)
    Generate professional feedback for:

    A) EACH SUBJECT
    - Overall performance summary
    - Strengths (bullet points)
    - Weak areas (bullet points)
    - AI-driven improvement suggestions

    B) EACH TEACHER
    - Overall rating
    - Student perception summary
    - Strengths
    - Areas to improve
    - Specific, actionable teaching recommendations

    7. OUTPUT FORMAT & RULES
    - Rank teachers from best to lowest based on Overall Rating.
    - Calculate the department average rating. Flag teachers whose overall rating is below this average (isBelowDeptAverage = true).
    - Suggest faculty development programs in the summary.
    - Generate a one-page management summary.
    - Base analysis strictly on pasted data.
    - Do not fabricate values.

    ---------------------------------
    RAW DATA TO ANALYZE
    ---------------------------------
    ${rawData}
  `;

  // Define the schema for structured output
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      teachers: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            subjects: { type: Type.ARRAY, items: { type: Type.STRING } },
            overallRating: { type: Type.NUMBER, description: "Rating out of 5" },
            grade: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvementAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
            actionPlan: { type: Type.STRING, description: "Specific actionable teaching recommendations" },
            studentPerceptionSummary: { type: Type.STRING, description: "Summary of student sentiment and perception" },
            isBelowDeptAverage: { type: Type.BOOLEAN, description: "True if rating is below the department average" }
          },
          required: ["name", "subjects", "overallRating", "grade", "strengths", "improvementAreas", "actionPlan", "studentPerceptionSummary", "isBelowDeptAverage"]
        }
      },
      subjects: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            overallRating: { type: Type.NUMBER },
            grade: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            overallPerformanceSummary: { type: Type.STRING, description: "Overall performance summary" }
          },
          required: ["name", "overallRating", "grade", "strengths", "weaknesses", "suggestions", "overallPerformanceSummary"]
        }
      },
      summary: {
        type: Type.OBJECT,
        properties: {
          topPerformingTeachers: { type: Type.ARRAY, items: { type: Type.STRING } },
          subjectsRequiringImprovement: { type: Type.ARRAY, items: { type: Type.STRING } },
          departmentInsights: { type: Type.ARRAY, items: { type: Type.STRING } },
          confidenceLevel: { type: Type.STRING, description: "High, Medium, or Low based on data quality" },
          facultyDevelopmentSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["topPerformingTeachers", "subjectsRequiringImprovement", "departmentInsights", "confidenceLevel", "facultyDevelopmentSuggestions"]
      }
    },
    required: ["teachers", "subjects", "summary"]
  };

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2, // Low temperature for consistent grading
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as AnalysisResult;
    } else {
      throw new Error("No response received from AI");
    }
  } catch (error) {
    console.error("Analysis Error:", error);
    throw error;
  }
};