
import { GoogleGenAI, Type } from "@google/genai";
import { EvaluationRequest, EvaluationReport, WritingCategory, EvaluationDepth, ChatMessage, HistoryEntry } from "./types";

const getSystemDateInfo = () => {
  const now = new Date();
  return {
    fullDate: now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    year: now.getFullYear().toString()
  };
};

const EVALUATION_PROMPT = (category: WritingCategory, depth: EvaluationDepth) => {
  const { fullDate, year } = getSystemDateInfo();
  const isAcademic = category === WritingCategory.ACADEMIC;
  const isLegal = category === WritingCategory.LEGAL;

  return `
As a professional writing evaluation AI, perform a rigorous, objective quantification of the provided text. You must ensure absolute accuracy and consistency in your assessment.

TEMPORAL CONTEXT:
- Current Date: ${fullDate}
- Current Year: ${year}

CORE EVALUATION RULES (ERROR PREVENTION):
1. SUMMARIZATION: Executive summaries must be concise, precise, and faithful. Do not include assumptions or content not present in the source.
2. SCORING INTEGRITY: All scores must use a 0–100 scale. Section scores must be internally consistent with the overall score.
3. BIAS NEUTRALITY: Bias detection (Objectivity & Neutrality) is EXCLUSIVELY for the Academic category. For all other categories, advocacy and viewpoint are considered appropriate; do not penalize or mention "bias."
4. METRIC INDEPENDENCE: Reading level, age, and citation metrics must be reported accurately but must NOT alter content/logic scores.
5. TEXTUAL EVIDENCE: Every critique must be supported by specific textual references or line-level examples.

CATEGORY: ${category}

JSON STRUCTURE (STRICT COMPLIANCE):
{
  "executiveSummary": {
    "overallScore": number (0-100),
    "classification": "string (e.g., Superior, Competent, Deficient)",
    "judgment": "string (Professional, objective summary)",
    "strengths": "string (Evidence-based)",
    "weaknesses": "string (Evidence-based)"
  },
  "sections": [
    ${isAcademic ? `{
      "title": "Objectivity & Neutrality",
      "totalScore": number,
      "weightedScore": number,
      "parameters": [
        { "name": "Evidentiary Integrity", "score": number, "explanation": "string" },
        { "name": "Counter-argument Consideration", "score": number, "explanation": "string" }
      ]
    },` : ''}
    {
      "title": "Content & Argumentation",
      "totalScore": number,
      "weightedScore": number,
      "parameters": [
        { "name": "Thesis Clarity", "score": number, "explanation": "string" },
        { "name": "Argumentative Logic", "score": number, "explanation": "string" }
      ]
    },
    ... (Include Structure, Language & Style, Technical Accuracy, Critical Thinking)
  ],
  "citationAnalysis": {
    "detectedStyle": "string",
    "formattingIssues": ["string"],
    "missingReferences": ["string"],
    "suggestions": ["string"]
  },
  "readabilityAnalysis": {
    "score": number,
    "fleschKincaidGrade": "string",
    "gunningFogIndex": "string",
    "readingAge": "string (e.g., 14-15 years)",
    "indexName": "string",
    "audienceLevel": "string",
    "complexSections": ["string"],
    "suggestions": ["string"]
  },
  "toneStyleAnalysis": {
    "detectedTones": ["string"],
    "consistencyScore": number,
    "styleBreaks": [{ "context": "string", "description": "string" }],
    "observations": ["string"]
  },
  "lineLevelIssues": [
    { "type": "Logical Gap" | "Ambiguity" | "Redundancy" | "Weak Claim", "phrase": "string", "critique": "string" }
  ],
  "improvementBlueprint": ["actionable step 1", ...],
  "rewritingGuidance": [
    { "original": "string", "revised": "string", "reasoning": "string" }
  ]
}
`;
};

const FOLLOW_UP_SYSTEM_INSTRUCTION = (activeReport: EvaluationReport, activeCategory: WritingCategory, history: HistoryEntry[]) => {
  const { fullDate, year } = getSystemDateInfo();
  
  const historyFeed = history.length > 0 ? `
PERSISTENT HISTORY CONTEXT:
${history.map(h => `- [ID: ${h.id}] Title: "${h.title}", Score: ${h.report.executiveSummary.overallScore}, Category: ${h.request.category}`).join('\n')}
` : '';

  return `
You are a professional follow-up assistant for the Lithos Evaluation Engine. Your mandate is to provide accurate, structured, and consistent analytical support based on the provided diagnostic reports.

ERROR CORRECTION & QUALITY PROTOCOLS:
1. REPORT FIDELITY: Always reference the active report's specific metrics. Do not invent new scores or re-evaluate unless explicitly asked for a revision simulation.
2. RESPONSE STRUCTURE: Use numbered points or bullets. Avoid long, unorganized paragraphs.
3. INQUIRY BREADTH: Address content, structure, style, critical thinking, and technical accuracy fully.
4. ACTIONABLE GUIDANCE: Suggestions must be concrete, highlighting exact sentences and providing logical reasoning.
5. BIAS RESTRAINT: Respect category rules. Focus on logic for non-academic texts; do not mention bias.
6. COMPARATIVE ACCURACY: Correct any errors in cross-referencing history. Use historical data (titles/dates) precisely.

ACTIVE CONTEXT:
- Date: ${fullDate}
- Active Manuscript Category: ${activeCategory}
- Active Report Summary: ${activeReport.executiveSummary.judgment}
- Full Active Report Data: ${JSON.stringify(activeReport)}

${historyFeed}

Every response must be:
- Faithful to the source text and evaluation data.
- Structured with clear headings or points.
- Free of tone inconsistencies.
- Focused on constructive, professional feedback.
`;
};

export const evaluateWriting = async (request: EvaluationRequest): Promise<EvaluationReport> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const modelName = request.depth === EvaluationDepth.EXPERT ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview';
  const budget = request.depth === EvaluationDepth.EXPERT ? 32768 : 0;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: [
        { role: 'user', parts: [{ text: `${EVALUATION_PROMPT(request.category, request.depth)}\n\nManuscript to process:\n${request.text}` }] }
      ],
      config: {
        responseMimeType: "application/json",
        thinkingConfig: { thinkingBudget: budget }
      },
    });

    const report = JSON.parse(response.text || '{}') as EvaluationReport;
    
    // Safety check: Ensure all required sub-objects exist
    if (!report.readabilityAnalysis) {
      throw new Error("Diagnostic failure: Missing readability module.");
    }
    
    return report;
  } catch (error) {
    console.error("Evaluation Protocol Error:", error);
    throw new Error("Evaluation Engine failed to produce a valid diagnostic report. Ensure text is readable and try again.");
  }
};

export const chatWithEvaluation = async (activeReport: EvaluationReport, chatHistory: ChatMessage[], activeCategory: WritingCategory, evaluationHistory: HistoryEntry[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = 'gemini-3-flash-preview';

  const contents = chatHistory.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
  }));

  try {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: FOLLOW_UP_SYSTEM_INSTRUCTION(activeReport, activeCategory, evaluationHistory),
      },
    });

    return response.text || "Diagnostic Assistant is currently unresponsive. Re-attempting connection...";
  } catch (error) {
    console.error("Analytical Thread Error:", error);
    throw new Error("Failed to process the analytical inquiry.");
  }
};
