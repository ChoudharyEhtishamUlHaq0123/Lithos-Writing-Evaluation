
import React, { useState, useRef } from 'react';
import { WritingCategory, EvaluationDepth, EvaluationRequest } from '../types';

interface EvaluationFormProps {
  onSubmit: (request: EvaluationRequest) => void;
  isLoading: boolean;
}

const EvaluationForm: React.FC<EvaluationFormProps> = ({ onSubmit, isLoading }) => {
  const [text, setText] = useState('');
  const [category, setCategory] = useState<WritingCategory>(WritingCategory.ACADEMIC);
  const [depth, setDepth] = useState<EvaluationDepth>(EvaluationDepth.BASIC);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSubmit({ text, category, depth });
  };

  const handleFileRead = async (file: File) => {
    setUploading(true);
    setUploadError(null);
    setFileInfo({ name: file.name, size: (file.size / 1024).toFixed(1) + ' KB' });

    try {
      const extension = file.name.split('.').pop()?.toLowerCase();
      let extractedText = '';

      if (extension === 'txt') {
        extractedText = await file.text();
      } else if (extension === 'docx') {
        const mammoth = await import('mammoth');
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        extractedText = result.value;
      } else if (extension === 'pdf') {
        // Using pdfjs-dist via dynamic import
        const pdfjsLib = await import('https://esm.sh/pdfjs-dist@4.0.379/build/pdf.mjs');
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://esm.sh/pdfjs-dist@4.0.379/build/pdf.worker.mjs';
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          fullText += content.items.map((item: any) => item.str).join(' ') + '\n';
        }
        extractedText = fullText;
      } else if (extension === 'doc') {
        throw new Error(".doc (Legacy Word) is not supported. Please use .docx or .txt.");
      } else {
        throw new Error("Unsupported file format. Please use .txt, .docx, or .pdf.");
      }

      if (!extractedText.trim()) {
        throw new Error("File appears to be empty or unreadable.");
      }

      setText(extractedText);
    } catch (err: any) {
      setUploadError(err.message || "Failed to read file.");
      setFileInfo(null);
    } finally {
      setUploading(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileRead(file);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileRead(file);
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-6 space-y-6">
        {/* File Upload Section */}
        <div 
          onDragOver={onDragOver}
          onDrop={onDrop}
          className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center hover:border-slate-400 transition-colors bg-slate-50/50"
        >
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={onFileChange}
            accept=".txt,.docx,.pdf"
            className="hidden" 
          />
          <div className="flex flex-col items-center gap-2">
            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <div className="text-sm font-medium text-slate-700">
              {uploading ? 'Extracting text...' : 'Drag and drop your manuscript here'}
            </div>
            <div className="text-xs text-slate-400">Supports .txt, .docx, and .pdf</div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-2 text-xs font-bold text-slate-900 uppercase tracking-widest border border-slate-300 px-4 py-2 rounded hover:bg-white transition-all"
            >
              Select File
            </button>
          </div>
          {fileInfo && (
            <div className="mt-4 p-2 bg-emerald-50 border border-emerald-100 rounded text-xs text-emerald-700 font-medium">
              Loaded: {fileInfo.name} ({fileInfo.size})
            </div>
          )}
          {uploadError && (
            <div className="mt-4 p-2 bg-rose-50 border border-rose-100 rounded text-xs text-rose-700 font-medium">
              Error: {uploadError}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Manuscript Text
            </label>
            <textarea
              className="w-full h-96 input-box-light focus:ring-1 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all resize-none font-mono text-sm leading-relaxed"
              placeholder="Paste text or upload a file above..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="mt-2 flex justify-between items-center text-xs text-slate-400">
              <span>Minimum 5,000 words recommended for expert depth.</span>
              <span>Current word count: <b className="text-slate-600">{wordCount.toLocaleString()}</b></span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Writing Category
              </label>
              <select
                className="w-full p-3 border border-slate-200 rounded-md bg-slate-50 focus:bg-white transition-colors cursor-pointer outline-none"
                value={category}
                onChange={(e) => setCategory(e.target.value as WritingCategory)}
              >
                {Object.values(WritingCategory).map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Evaluation Depth
              </label>
              <select
                className="w-full p-3 border border-slate-200 rounded-md bg-slate-50 focus:bg-white transition-colors cursor-pointer outline-none"
                value={depth}
                onChange={(e) => setDepth(e.target.value as EvaluationDepth)}
              >
                {Object.values(EvaluationDepth).map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={isLoading || !text}
              className={`w-full py-4 px-6 rounded-md font-bold text-sm uppercase tracking-widest transition-all ${
                isLoading || !text
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-slate-900 text-white hover:bg-black'
              }`}
            >
              {isLoading ? 'Processing Evaluation Engine...' : 'Initiate Manuscript Evaluation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EvaluationForm;
