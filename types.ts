
export enum WritingCategory {
  ACADEMIC = 'Academic',
  ANALYTICAL = 'Analytical',
  CRITICAL = 'Critical',
  LEGAL = 'Legal',
  OPINION_EDITORIAL = 'Opinion/Editorial',
  CREATIVE_NON_FICTION = 'Creative Non-fiction',
  POLITICAL_COMMENTARY = 'Political Commentary'
}

export enum EvaluationDepth {
  BASIC = 'Basic',
  ADVANCED = 'Advanced',
  EXPERT = 'Expert'
}

export interface ScoreParameter {
  name: string;
  score: number;
  explanation: string;
}

export interface EvaluationSection {
  title: string;
  totalScore: number;
  weightedScore: number;
  parameters: ScoreParameter[];
}

export interface LineLevelIssue {
  type: 'Logical Gap' | 'Ambiguity' | 'Redundancy' | 'Weak Claim';
  phrase: string;
  critique: string;
}

export interface CitationAnalysis {
  detectedStyle: string;
  formattingIssues: string[];
  missingReferences: string[];
  suggestions: string[];
}

export interface ReadabilityAnalysis {
  score: number;
  fleschKincaidGrade: string;
  gunningFogIndex: string;
  readingAge: string;
  indexName: string;
  audienceLevel: string;
  complexSections: string[];
  suggestions: string[];
}

export interface ToneStyleAnalysis {
  detectedTones: string[];
  consistencyScore: number;
  styleBreaks: Array<{ context: string; description: string }>;
  observations: string[];
}

export interface EvaluationReport {
  executiveSummary: {
    overallScore: number;
    classification: string;
    judgment: string;
    strengths: string;
    weaknesses: string;
  };
  sections: EvaluationSection[];
  lineLevelIssues: LineLevelIssue[];
  citationAnalysis?: CitationAnalysis;
  readabilityAnalysis: ReadabilityAnalysis;
  toneStyleAnalysis: ToneStyleAnalysis;
  improvementBlueprint: string[];
  rewritingGuidance: Array<{
    original: string;
    revised: string;
    reasoning: string;
  }>;
}

export interface EvaluationRequest {
  text: string;
  category: WritingCategory;
  depth: EvaluationDepth;
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  title: string;
  report: EvaluationReport;
  request: EvaluationRequest;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}
