
import React from 'react';
import { EvaluationReport } from '../types';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';

interface ReportViewProps {
  report: EvaluationReport;
}

const ReportView: React.FC<ReportViewProps> = ({ report }) => {
  const chartData = report.sections.map(section => ({
    subject: section.title,
    A: section.totalScore,
    fullMark: 100
  }));

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-700 bg-emerald-50 border-emerald-100';
    if (score >= 75) return 'text-blue-700 bg-blue-50 border-blue-100';
    if (score >= 60) return 'text-amber-700 bg-amber-50 border-amber-100';
    return 'text-rose-700 bg-rose-50 border-rose-100';
  };

  return (
    <div className="space-y-12 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Executive Summary Hero */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
        <div className="flex flex-col md:flex-row border-b border-slate-100">
          <div className="md:w-1/3 p-8 border-r border-slate-100 flex flex-col items-center justify-center text-center bg-slate-50/50">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Overall Score</span>
            <div className="text-7xl font-light text-slate-900 mb-2">{report.executiveSummary.overallScore}<span className="text-3xl text-slate-400">/100</span></div>
            <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border ${getScoreColor(report.executiveSummary.overallScore)}`}>
              {report.executiveSummary.classification}
            </div>
          </div>
          <div className="md:w-2/3 p-8">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Diagnostic Summary</h2>
            <p className="serif text-lg text-slate-700 italic leading-relaxed mb-6">"{report.executiveSummary.judgment}"</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
              <div>
                <h3 className="font-bold text-slate-900 mb-2 uppercase tracking-wider text-[11px]">Key Strengths</h3>
                <p className="text-slate-600 leading-relaxed">{report.executiveSummary.strengths}</p>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 mb-2 uppercase tracking-wider text-[11px]">Primary Defects</h3>
                <p className="text-slate-600 leading-relaxed">{report.executiveSummary.weaknesses}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dimensional Radar Breakdown */}
      <section>
        <div className="flex items-center gap-4 mb-8">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-[0.3em] whitespace-nowrap">Dimensional Quantification</h2>
          <div className="h-[1px] w-full bg-slate-200"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-1 bg-white p-6 border border-slate-200 rounded-lg shadow-sm h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fontWeight: 600, fill: '#64748b' }} />
                <Radar
                  name="Metric"
                  dataKey="A"
                  stroke="#0f172a"
                  fill="#0f172a"
                  fillOpacity={0.1}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.sections.map((section, idx) => (
              <div key={idx} className="bg-white p-5 border border-slate-200 rounded-lg shadow-sm flex items-start justify-between">
                <div className="flex-1 pr-4">
                  <h3 className="font-bold text-slate-900 text-sm mb-1">{section.title}</h3>
                  <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden mt-2">
                    <div className="bg-slate-900 h-full" style={{ width: `${section.totalScore}%` }}></div>
                  </div>
                </div>
                <div className="text-2xl font-light text-slate-900 leading-none">{section.totalScore}<span className="text-[10px] text-slate-400 font-bold ml-1">pts</span></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specialty Modules: Readability, Citations, Tone */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Readability Module */}
        <section className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden flex flex-col">
          <div className="bg-slate-50 px-4 py-2 border-b border-slate-200">
            <h3 className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">Complexity Analysis</h3>
          </div>
          <div className="p-6 flex-grow space-y-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Reading Level / Age</span>
              <div className="flex flex-col gap-1 mt-1">
                <span className="text-sm font-bold text-slate-900">
                  {report.readabilityAnalysis.fleschKincaidGrade || 'F-K Grade Level N/A'}
                </span>
                <span className="text-lg font-light text-slate-900">
                   {report.readabilityAnalysis.readingAge || 'Age Limit N/A'}
                </span>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-50">
              <span className="text-[10px] font-bold text-slate-900 uppercase tracking-tight block mb-1">Target Persona</span>
              <p className="text-xs text-slate-600 leading-relaxed">{report.readabilityAnalysis.audienceLevel}</p>
            </div>
            {report.readabilityAnalysis.complexSections.length > 0 && (
              <div className="pt-2">
                <span className="text-[10px] font-bold text-rose-500 uppercase tracking-tight block mb-1">High-Friction Segments</span>
                <ul className="text-[11px] text-slate-500 space-y-1 list-disc pl-4">
                  {report.readabilityAnalysis.complexSections.slice(0, 2).map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Citation & Source Verification */}
        <section className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden flex flex-col">
          <div className="bg-slate-50 px-4 py-2 border-b border-slate-200">
            <h3 className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">Academic Integrity</h3>
          </div>
          <div className="p-6 flex-grow space-y-4">
            <div>
               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Detected Style</span>
               <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">{report.citationAnalysis?.detectedStyle || 'Undetermined'}</span>
            </div>
            <div className="grid grid-cols-1 gap-4">
               <div>
                  <span className="text-[10px] font-bold text-slate-900 uppercase tracking-tight block mb-1">Structural Fidelity</span>
                  <div className="text-xs text-slate-600">
                    {report.citationAnalysis?.formattingIssues.length === 0 ? 'Optimal Formatting' : `${report.citationAnalysis?.formattingIssues.length} logical inconsistencies.`}
                  </div>
               </div>
               {report.citationAnalysis?.missingReferences && report.citationAnalysis.missingReferences.length > 0 && (
                 <div>
                   <span className="text-[10px] font-bold text-amber-600 uppercase tracking-tight block mb-1">Pending Citations</span>
                   <ul className="text-[11px] text-slate-500 space-y-1 list-disc pl-4">
                    {report.citationAnalysis.missingReferences.slice(0, 2).map((m, i) => <li key={i}>{m}</li>)}
                   </ul>
                 </div>
               )}
            </div>
          </div>
        </section>

        {/* Tone & Style Analysis */}
        <section className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden flex flex-col">
          <div className="bg-slate-50 px-4 py-2 border-b border-slate-200">
            <h3 className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">Stylistic Cohesion</h3>
          </div>
          <div className="p-6 flex-grow space-y-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Modalities</span>
              <div className="flex flex-wrap gap-2">
                {report.toneStyleAnalysis.detectedTones.map((tone, i) => (
                  <span key={i} className="px-2 py-0.5 bg-slate-100 text-[10px] font-bold text-slate-600 uppercase rounded">{tone}</span>
                ))}
              </div>
            </div>
            <div className="pt-2">
               <div className="flex justify-between items-center mb-1">
                 <span className="text-[10px] font-bold text-slate-900 uppercase tracking-tight">Consistency Metric</span>
                 <span className="text-xs font-mono font-bold text-slate-700">{report.toneStyleAnalysis.consistencyScore}%</span>
               </div>
               <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                 <div className="h-full bg-slate-900 rounded-full" style={{ width: `${report.toneStyleAnalysis.consistencyScore}%` }}></div>
               </div>
            </div>
            {report.toneStyleAnalysis.styleBreaks.length > 0 && (
              <div>
                <span className="text-[10px] font-bold text-slate-900 uppercase tracking-tight block mb-1">Stylistic Deviations</span>
                <p className="text-[11px] text-slate-500 leading-tight line-clamp-3 italic">"{report.toneStyleAnalysis.styleBreaks[0].description}"</p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Parameter Deep-Dive */}
      <section>
        <div className="flex items-center gap-4 mb-8">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-[0.3em] whitespace-nowrap">Parameter Analytics</h2>
          <div className="h-[1px] w-full bg-slate-200"></div>
        </div>
        <div className="space-y-6">
          {report.sections.map((section, idx) => (
            <div key={idx} className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex justify-between items-center">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest">{section.title}</h3>
                <span className="font-mono text-[10px] font-bold text-slate-400 uppercase">Weighting: {(100/report.sections.length).toFixed(1)}%</span>
              </div>
              <div className="divide-y divide-slate-100">
                {section.parameters.map((param, pIdx) => (
                  <div key={pIdx} className="p-6 flex flex-col md:flex-row md:items-start gap-4">
                    <div className="md:w-48 shrink-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xl font-light text-slate-900">{param.score}</span>
                        <div className="h-1 flex-1 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-slate-900 rounded-full" style={{ width: `${param.score}%` }}></div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-slate-900 uppercase tracking-tight leading-none">{param.name}</span>
                    </div>
                    <div className="flex-1 text-sm text-slate-600 leading-relaxed border-l border-slate-50 pl-6">
                      {param.explanation}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Improvement Guidance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <section>
          <div className="flex items-center gap-4 mb-8">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-[0.3em] whitespace-nowrap">Correction Blueprint</h2>
            <div className="h-[1px] w-full bg-slate-200"></div>
          </div>
          <div className="bg-slate-900 text-white p-8 rounded-lg shadow-xl">
            <ul className="space-y-6">
              {report.improvementBlueprint.map((step, idx) => (
                <li key={idx} className="flex gap-4 items-start">
                  <span className="font-mono text-slate-500 text-xs mt-1">[{idx + 1}]</span>
                  <p className="text-slate-300 leading-relaxed text-sm font-medium tracking-wide">
                    {step}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-4 mb-8">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-[0.3em] whitespace-nowrap">Manuscript Revisions</h2>
            <div className="h-[1px] w-full bg-slate-200"></div>
          </div>
          <div className="space-y-6">
            {report.rewritingGuidance.map((item, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
                <div className="p-4 bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-widest flex justify-between">
                  <span>Revision Module {idx + 1}</span>
                  <span className="text-[9px] text-slate-400">Structural Correction</span>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wider block mb-1">Source Text</span>
                    <p className="text-slate-500 text-sm italic">{item.original}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block mb-1">Optimal Revision</span>
                    <p className="text-slate-900 text-sm font-medium leading-relaxed">{item.revised}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-100">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Rationale</p>
                    <p className="text-xs text-slate-500 italic">{item.reasoning}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ReportView;
