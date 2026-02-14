
import React, { useState, useEffect } from 'react';
import { processMedicalRecord } from './services/geminiService';
import { ProcessedRecord } from './types';
import { 
  FileText, 
  History, 
  Plus, 
  Activity, 
  CheckCircle2, 
  Loader2,
  Trash2,
  ChevronRight,
  ClipboardList
} from 'lucide-react';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [history, setHistory] = useState<ProcessedRecord[]>([]);
  const [activeRecord, setActiveRecord] = useState<ProcessedRecord | null>(null);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('medical_records_history');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('medical_records_history', JSON.stringify(history));
  }, [history]);

  const handleProcess = async () => {
    if (!inputText.trim() || isProcessing) return;

    setIsProcessing(true);
    try {
      const result = await processMedicalRecord(inputText);
      const newRecord: ProcessedRecord = {
        ...result,
        id: crypto.randomUUID(),
        originalText: inputText,
        timestamp: Date.now(),
      };
      setHistory(prev => [newRecord, ...prev]);
      setActiveRecord(newRecord);
      setInputText('');
    } catch (error) {
      alert(error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.');
    } finally {
      setIsProcessing(false);
    }
  };

  const deleteRecord = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory(prev => prev.filter(r => r.id !== id));
    if (activeRecord?.id === id) setActiveRecord(null);
  };

  const clearNewRecord = () => {
    setActiveRecord(null);
    setInputText('');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar: History */}
      <aside className="w-80 bg-white border-r border-slate-200 flex flex-col hidden md:flex">
        <div className="p-6 border-bottom border-slate-200 bg-slate-50/50">
          <div className="flex items-center gap-2 mb-1">
            <ClipboardList className="w-6 h-6 text-blue-600" />
            <h1 className="text-lg font-bold text-slate-800">의료 기록 분석</h1>
          </div>
          <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Diagnosis History</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <button 
            onClick={clearNewRecord}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all shadow-sm font-medium"
          >
            <Plus className="w-5 h-5" />
            새 분석 시작하기
          </button>
          
          <div className="pt-4 space-y-2">
            {history.length === 0 ? (
              <div className="text-center py-10">
                <History className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                <p className="text-sm text-slate-400">저장된 기록이 없습니다.</p>
              </div>
            ) : (
              history.map(record => (
                <div 
                  key={record.id}
                  onClick={() => setActiveRecord(record)}
                  className={`group relative p-4 rounded-xl border cursor-pointer transition-all ${
                    activeRecord?.id === record.id 
                      ? 'bg-blue-50 border-blue-200 shadow-sm' 
                      : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-[10px] font-bold text-blue-500 uppercase tracking-tighter">
                      {new Date(record.timestamp).toLocaleDateString()}
                    </span>
                    <button 
                      onClick={(e) => deleteRecord(record.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 truncate mb-1">
                    {record.diagnosis}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {record.summary}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto flex flex-col relative">
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-100 p-1.5 rounded-lg">
              <Activity className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                {activeRecord ? '분석 결과' : '진료 기록 입력'}
              </h2>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">
                AI Diagnostic Support System
              </p>
            </div>
          </div>
          {activeRecord && (
            <button 
              onClick={clearNewRecord}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              새로고침
            </button>
          )}
        </header>

        <div className="max-w-5xl mx-auto w-full p-8 space-y-8">
          {!activeRecord ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
                <label className="block text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <FileText className="w-6 h-6 text-blue-500" />
                  영문 진료 기록 입력
                </label>
                <textarea 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="분석할 영문 의료 기록이나 증상을 상세히 입력해 주세요. (예: Patient reports persistent cough for 2 months...)"
                  className="w-full h-80 p-6 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-slate-700 leading-relaxed resize-none"
                />
                <div className="mt-6 flex items-center justify-between">
                  <p className="text-sm text-slate-400 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    Gemini 2.0 Flash AI 가 정밀 분석을 제공합니다.
                  </p>
                  <button 
                    onClick={handleProcess}
                    disabled={!inputText.trim() || isProcessing}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-blue-200 active:scale-95 min-w-[180px] justify-center"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        분석 중...
                      </>
                    ) : (
                      <>
                        <Activity className="w-5 h-5" />
                        기록 분석하기
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Tips Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { title: "자동 번역", desc: "영문 진료 기록을 한국어로 자연스럽게 번역합니다." },
                  { title: "핵심 요약", desc: "환자의 증상과 상태를 한눈에 파악할 수 있게 요약합니다." },
                  { title: "진단 보조", desc: "추정되는 병명과 근거 키워드를 실시간으로 추출합니다." }
                ].map((tip, i) => (
                  <div key={i} className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100">
                    <h4 className="font-bold text-blue-900 text-sm mb-1">{tip.title}</h4>
                    <p className="text-xs text-blue-700/80 leading-relaxed">{tip.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              {/* Top Result Card: Summary & Diagnosis */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <section className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
                    <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                      <div className="w-2 h-6 bg-blue-600 rounded-full" />
                      번역 및 요약
                    </h3>
                    <div className="space-y-6">
                      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Translation</span>
                        <p className="text-slate-800 leading-relaxed">{activeRecord.translation}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Summary</span>
                        <p className="text-slate-600 leading-relaxed">{activeRecord.summary}</p>
                      </div>
                    </div>
                  </section>

                  <section className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
                    <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                      <div className="w-2 h-6 bg-blue-600 rounded-full" />
                      원본 데이터
                    </h3>
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 italic text-slate-500 font-serif whitespace-pre-wrap leading-relaxed">
                      {activeRecord.originalText}
                    </div>
                  </section>
                </div>

                <div className="space-y-8">
                  <section className="bg-blue-600 rounded-3xl p-8 text-white shadow-xl shadow-blue-200">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2 opacity-90">
                      <Activity className="w-5 h-5" />
                      추정 진단명
                    </h3>
                    <div className="mb-8">
                      <p className="text-3xl font-black mb-2 leading-tight">
                        {activeRecord.diagnosis}
                      </p>
                      <div className="w-12 h-1 bg-white/30 rounded-full" />
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold text-blue-100 uppercase tracking-widest mb-3">Key Evidence</h4>
                      <div className="flex flex-wrap gap-2">
                        {activeRecord.keywords.map((kw, i) => (
                          <span key={i} className="px-3 py-1.5 bg-white/10 rounded-lg text-xs font-semibold backdrop-blur-sm border border-white/10">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  </section>

                  <div className="bg-emerald-50 rounded-3xl p-6 border border-emerald-100">
                    <h4 className="flex items-center gap-2 text-emerald-800 font-bold text-sm mb-3">
                      <CheckCircle2 className="w-4 h-4" />
                      유의사항
                    </h4>
                    <p className="text-xs text-emerald-700 leading-relaxed">
                      이 분석 결과는 AI를 통해 생성된 보조 자료입니다. 실제 진단이나 의학적 결정은 반드시 전문 의료인과 상담하시기 바랍니다.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Footer info */}
        <footer className="mt-auto py-8 text-center text-slate-400 text-[10px] uppercase tracking-widest font-medium">
          Powered by Gemini 2.0 Flash &copy; 2024 AI Medical Analytics Support
        </footer>
      </main>
    </div>
  );
};

export default App;
