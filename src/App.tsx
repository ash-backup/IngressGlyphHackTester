import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, Play, Database, Award, ArrowLeft, Plus, Check, X, Trash2, Download, Upload, GraduationCap, PenLine } from 'lucide-react';
import {
  generateExamQuestions,
  generateReversedExamQuestions,
  scoreExam,
  scoreReversedExam,
  EXAM_QUESTION_COUNT,
  EXAM_PREP_COUNTDOWN_MS,
  EXAM_QUESTION_TIME_MS,
  ExamQuestion,
  ExamAnswer,
  ReversedExamQuestion,
  ReversedExamAnswer,
} from './lib/examMode';
import GlyphCanvas from './components/GlyphCanvas';
import { edgesMatch, GlyphEdge, Glyph } from './lib/glyphNodes';
import { getAllGlyphs, getTestSequence, TestMode, GlyphPhrase, getAllPhrases, saveCustomPhrase, deleteCustomPhrase, saveCustomGlyph, deleteGlyph, restoreDefaultGlyphs, exportGlyphLibrary, importGlyphLibrary } from './lib/glyphLibrary';
import { cn } from './lib/utils';
import { useLocale } from './context/LocaleContext';
import { LOCALE_LABELS, type Locale } from './lib/i18n';

type AppScreen = "setup" | "editor" | "command" | "practice" | "result" | "exam" | "exam_result" | "reversed_exam" | "reversed_exam_result";
type SpeedMode = "simple" | "normal" | "complex";

interface PracticeResult {
  glyph: Glyph;
  drawnEdges: GlyphEdge[];
  success: boolean;
  timeMs: number;
}

export default function App() {
  const { t } = useLocale();
  const [screen, setScreen] = useState<AppScreen>("setup");
  const [glyphCount, setGlyphCount] = useState<number>(3);
  const [speed, setSpeed] = useState<SpeedMode>("normal");
  const [testMode, setTestMode] = useState<TestMode>("original");
  const [sequence, setSequence] = useState<Glyph[]>([]);
  const [results, setResults] = useState<PracticeResult[]>([]);
  const [examQuestions, setExamQuestions] = useState<ExamQuestion[]>([]);
  const [examAnswers, setExamAnswers] = useState<ExamAnswer[]>([]);
  const [examElapsedMs, setExamElapsedMs] = useState(0);
  const [reversedExamQuestions, setReversedExamQuestions] = useState<ReversedExamQuestion[]>([]);
  const [reversedExamAnswers, setReversedExamAnswers] = useState<ReversedExamAnswer[]>([]);
  const [reversedExamElapsedMs, setReversedExamElapsedMs] = useState(0);
  
  // Start practice
  const handleStart = () => {
    const seq = getTestSequence(glyphCount, testMode);
    if (seq.length === 0) {
      alert(t('alert.noGlyphs'));
      return;
    }
    setSequence(seq);
    setResults([]);
    setScreen("command");
  };

  const handleStartExam = () => {
    const questions = generateExamQuestions();
    if (questions.length < EXAM_QUESTION_COUNT) {
      alert(t('alert.insufficientGlyphs'));
      return;
    }
    setExamQuestions(questions);
    setExamAnswers([]);
    setExamElapsedMs(0);
    setScreen("exam");
  };

  const handleStartReversedExam = () => {
    const questions = generateReversedExamQuestions();
    if (questions.length < EXAM_QUESTION_COUNT) {
      alert(t('alert.insufficientGlyphs'));
      return;
    }
    setReversedExamQuestions(questions);
    setReversedExamAnswers([]);
    setReversedExamElapsedMs(0);
    setScreen("reversed_exam");
  };

  return (
    <div className="font-sans h-full min-h-0 max-h-full touch-none bg-[#000d11] text-[#a0f0ff] overflow-hidden select-none flex flex-col pt-10 px-4 pb-20 items-center">
      {screen === "setup" && (
        <SetupScreen 
          glyphCount={glyphCount} setGlyphCount={setGlyphCount}
          speed={speed} setSpeed={setSpeed}
          testMode={testMode} setTestMode={setTestMode}
          onStart={handleStart}
          onStartExam={handleStartExam}
          onStartReversedExam={handleStartReversedExam}
          onOpenEditor={() => setScreen("editor")}
        />
      )}
      
      {screen === "editor" && (
        <EditorScreen 
          onBack={() => setScreen("setup")}
        />
      )}

      {screen === "command" && (
        <CommandScreen 
          sequence={sequence}
          speed={speed}
          onComplete={() => setScreen("practice")}
        />
      )}

      {screen === "practice" && (
        <PracticeScreen 
          sequence={sequence}
          onComplete={(res) => {
            setResults(res);
            setScreen("result");
          }}
        />
      )}

      {screen === "result" && (
        <ResultScreen 
          results={results}
          speed={speed}
          onRestart={() => setScreen("setup")}
        />
      )}

      {screen === "exam" && (
        <ExamScreen
          questions={examQuestions}
          onComplete={(answers, elapsedMs) => {
            setExamAnswers(answers);
            setExamElapsedMs(elapsedMs);
            setScreen("exam_result");
          }}
        />
      )}

      {screen === "exam_result" && (
        <ExamResultScreen
          questions={examQuestions}
          answers={examAnswers}
          elapsedMs={examElapsedMs}
          onConfirm={() => setScreen("setup")}
        />
      )}

      {screen === "reversed_exam" && (
        <ReversedExamScreen
          questions={reversedExamQuestions}
          onComplete={(answers, elapsedMs) => {
            setReversedExamAnswers(answers);
            setReversedExamElapsedMs(elapsedMs);
            setScreen("reversed_exam_result");
          }}
        />
      )}

      {screen === "reversed_exam_result" && (
        <ReversedExamResultScreen
          questions={reversedExamQuestions}
          answers={reversedExamAnswers}
          elapsedMs={reversedExamElapsedMs}
          onConfirm={() => setScreen("setup")}
        />
      )}
    </div>
  );
}

// ==========================================
// SETUP SCREEN
// ==========================================
function SetupScreen({ glyphCount, setGlyphCount, speed, setSpeed, testMode, setTestMode, onStart, onStartExam, onStartReversedExam, onOpenEditor }: any) {
  const { locale, setLocale, t } = useLocale();
  const [stats, setStats] = useState({ totalHacks: 0, perfectHacks: 0 });
  useEffect(() => {
    const s = localStorage.getItem("ingress_stats");
    if (s) setStats(JSON.parse(s));
  }, []);

  const locales: Locale[] = ['zh', 'en', 'ja'];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md flex flex-col gap-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-[#00f2ff] tracking-widest uppercase mb-2">Glyph Hack</h1>
        <p className="text-sm text-[#00f2ff]/60">{t('setup.subtitle')}</p>
      </div>

      <div className="bg-[#001116] border border-[#003d4d] p-6 rounded relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#00f2ff] to-transparent opacity-50" />

        <div className="mb-4">
          <label className="block text-xs uppercase tracking-wider text-[#00f2ff] mb-2">{t('setup.language')}</label>
          <div className="grid grid-cols-3 gap-2">
            {locales.map((l) => (
              <button
                key={l}
                onClick={() => setLocale(l)}
                className={cn(
                  "p-2 text-center text-xs border uppercase transition-all",
                  locale === l ? "border-[#00f2ff] bg-[#00f2ff]/20 text-[#00f2ff]" : "border-[#002a33] text-[#a0f0ff]/60 hover:border-[#00f2ff] hover:text-[#00f2ff]"
                )}
              >
                <span className="font-bold">{LOCALE_LABELS[l]}</span>
              </button>
            ))}
          </div>
        </div>
        
        <div className="mb-4">
          <label className="block text-xs uppercase tracking-wider text-[#00f2ff] mb-2">{t('setup.testMode')}</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: "original", label: t('setup.modeOriginal') },
              { id: "chaos", label: t('setup.modeChaos') },
            ].map(m => (
              <button 
                key={m.id}
                onClick={() => setTestMode(m.id as any)}
                className={cn(
                  "p-2 text-center text-xs border uppercase transition-all",
                  testMode === m.id ? "border-[#00f2ff] bg-[#00f2ff]/20 text-[#00f2ff]" : "border-[#002a33] text-[#a0f0ff]/60 hover:border-[#00f2ff] hover:text-[#00f2ff]"
                )}
              >
                <span className="font-bold">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-xs uppercase tracking-wider text-[#00f2ff] mb-2">{t('setup.sequenceLength')}</label>
          <div className="flex justify-between">
            {[1, 2, 3, 4, 5].map(n => (
              <button 
                key={n}
                onClick={() => setGlyphCount(n)}
                className={cn(
                  "w-12 h-12 flex items-center justify-center border transition-all duration-200",
                  glyphCount === n ? "border-[#00f2ff] bg-[#00f2ff]/20 text-[#00f2ff]" : "border-[#002a33] text-[#a0f0ff]/60 hover:border-[#00f2ff] hover:text-[#00f2ff]"
                )}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <label className="block text-xs uppercase tracking-wider text-[#00f2ff] mb-2">{t('setup.commandOverride')}</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "simple", label: "SIMPLE", speed: "Slower" },
              { id: "normal", label: "NORMAL", speed: "Standard" },
              { id: "complex", label: "COMPLEX", speed: "Faster" },
            ].map(cmd => (
              <button 
                key={cmd.id}
                onClick={() => setSpeed(cmd.id as any)}
                className={cn(
                  "p-2 text-center text-xs border uppercase flex flex-col gap-1 transition-all",
                  speed === cmd.id ? "border-[#00f2ff] bg-[#00f2ff]/20 text-[#00f2ff]" : "border-[#002a33] text-[#a0f0ff]/60 hover:border-[#00f2ff] hover:text-[#00f2ff]"
                )}
              >
                <span className="font-bold">{cmd.label}</span>
              </button>
            ))}
          </div>
        </div>

        <button 
          onClick={onStart}
          className="w-full bg-[#00f2ff] hover:bg-[#a0f0ff] text-black font-bold py-4 uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
        >
          <Play size={18} /> {t('setup.initiateHack')}
        </button>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex gap-4">
          <button
            onClick={onStartExam}
            className="flex-1 bg-[#001a21] hover:bg-[#002a33] border border-[#003d4d] p-3 text-xs uppercase tracking-widest text-[#00f2ff] text-center flex items-center justify-center gap-2 transition-colors"
          >
            <GraduationCap size={16} /> {t('setup.examMode')}
          </button>
          <button
            onClick={onStartReversedExam}
            className="flex-1 bg-[#001a21] hover:bg-[#002a33] border border-[#003d4d] p-3 text-xs uppercase tracking-widest text-[#00f2ff] text-center flex items-center justify-center gap-2 transition-colors"
          >
            <PenLine size={16} /> {t('setup.reversedExamMode')}
          </button>
        </div>
        <button
          onClick={onOpenEditor}
          className="w-full bg-[#001a21] hover:bg-[#002a33] border border-[#003d4d] p-3 text-xs uppercase tracking-widest text-[#00f2ff] text-center flex items-center justify-center gap-2 transition-colors"
        >
          <Database size={16} /> {t('setup.glyphLibrary')}
        </button>
      </div>
      
      <div className="text-center text-xs text-[#a0f0ff]/60 flex justify-center gap-6">
        <span>{t('setup.total')}: {stats.totalHacks}</span>
        <span>{t('setup.perfect')}: {stats.perfectHacks}</span>
      </div>
    </motion.div>
  );
}

// ==========================================
// EDITOR SCREEN
// ==========================================
function EditorScreen({ onBack }: { onBack: () => void }) {
  const { t } = useLocale();
  const [activeTab, setActiveTab] = useState<"glyphs" | "phrases">("glyphs");
  const [view, setView] = useState<"list"|"create_glyph"|"create_phrase">("list");
  
  // Data
  const [glyphs, setGlyphs] = useState<Glyph[]>([]);
  const [phrases, setPhrases] = useState<GlyphPhrase[]>([]);
  
  // Create Glyph state
  const [newEdges, setNewEdges] = useState<GlyphEdge[]>([]);
  const [newName, setNewName] = useState("");
  
  // Create Phrase state
  const [selectedGlyphNames, setSelectedGlyphNames] = useState<string[]>([]);
  
  useEffect(() => refresh(), []);
  
  const refresh = () => {
    setGlyphs(getAllGlyphs());
    setPhrases(getAllPhrases());
  };

  const handleSaveGlyph = () => {
    if (newName.trim() === "" || newEdges.length === 0) return;
    saveCustomGlyph({
      id: "custom-glyph-" + Date.now(),
      name: newName.trim().toUpperCase(),
      edges: newEdges
    });
    setView("list");
    refresh();
  };

  const handleSavePhrase = () => {
    if (selectedGlyphNames.length === 0) return;
    saveCustomPhrase({
      id: "custom-phrase-" + Date.now(),
      name: selectedGlyphNames.join(" "),
      glyphNames: selectedGlyphNames
    });
    setView("list");
    refresh();
  };

  const handleDeleteGlyph = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteGlyph(id);
    refresh();
  };

  const handleDeletePhrase = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteCustomPhrase(id);
    refresh();
  };

  const handleRestoreDefaults = () => {
    restoreDefaultGlyphs();
    refresh();
  };

  const handleExport = () => {
    const data = exportGlyphLibrary();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'glyph_library.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json';
    fileInput.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        try {
          importGlyphLibrary(content);
          refresh();
        } catch (err) {
          alert(t('editor.importFailed'));
        }
      };
      reader.readAsText(file);
    };
    fileInput.click();
  };

  if (view === "create_glyph") {
    return (
      <div className="w-full max-w-md flex flex-col gap-4">
        <button onClick={() => setView("list")} className="flex gap-2 items-center text-[#00f2ff] hover:text-[#a0f0ff] transition-colors w-fit text-sm">
          <ArrowLeft size={16} /> {t('editor.abort')}
        </button>
        <div className="flex flex-col gap-4">
          <h2 className="text-lg text-[#00f2ff] uppercase tracking-widest pb-2 border-b border-[#00f2ff]/30">{t('editor.newGlyph')}</h2>
          <div className="flex justify-center border border-[#003d4d] bg-[#001a21] p-4">
             <GlyphCanvas key="create_glyph" mode="draw" edges={newEdges} width={300} height={300} onDrawComplete={e => setNewEdges(e)} />
          </div>
          <p className="text-xs text-center text-[#a0f0ff]/60">{t('editor.drawHint')}</p>
          <input 
            type="text" placeholder={t('editor.glyphNamePlaceholder')} 
            value={newName} onChange={e=>setNewName(e.target.value)}
            className="bg-transparent border border-[#003d4d] p-3 text-[#a0f0ff] uppercase text-center focus:outline-none focus:border-[#00f2ff]"
          />
          <button onClick={handleSaveGlyph} className="w-full bg-[#00f2ff] hover:bg-[#a0f0ff] text-black font-bold py-3 uppercase tracking-widest">
            {t('editor.saveGlyph')}
          </button>
        </div>
      </div>
    );
  }

  if (view === "create_phrase") {
    return (
      <div className="w-full max-w-md flex flex-col gap-4">
        <button onClick={() => setView("list")} className="flex gap-2 items-center text-[#00f2ff] hover:text-[#a0f0ff] transition-colors w-fit text-sm">
          <ArrowLeft size={16} /> {t('editor.abort')}
        </button>
        <div className="flex flex-col gap-4">
          <h2 className="text-lg text-[#00f2ff] uppercase tracking-widest pb-2 border-b border-[#00f2ff]/30">{t('editor.newPhrase')}</h2>
          
          <div className="border border-[#003d4d] bg-[#001a21] p-4 min-h-[100px] flex gap-2 overflow-x-auto items-center">
            {selectedGlyphNames.length === 0 ? (
               <span className="text-[#a0f0ff]/40 text-xs tracking-widest m-auto uppercase">{t('editor.emptySequence')}</span>
            ) : (
               selectedGlyphNames.map((name, idx) => {
                 const g = glyphs.find(gl => gl.name === name);
                 return (
                   <div key={idx} className="flex flex-col items-center gap-1 shrink-0 relative group">
                     {g ? <GlyphCanvas mode="view" edges={g.edges} width={40} height={40} /> : <div className="w-10 h-10 border border-dashed border-[#003d4d] rounded-full" />}
                     <span className="text-[9px] uppercase tracking-wider text-[#00f2ff]">{name}</span>
                     <button onClick={() => setSelectedGlyphNames(prev => prev.filter((_, i) => i !== idx))} className="absolute -top-1 -right-1 text-[#ff4444] bg-[#000d11] rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                       <X size={12}/>
                     </button>
                   </div>
                 );
               })
            )}
          </div>
          
          <h3 className="text-sm text-[#00f2ff] uppercase tracking-widest mt-2 border-b border-[#00f2ff]/10 pb-1">{t('editor.dictionary')}</h3>
          <div className="grid grid-cols-4 gap-2 h-[40vh] overflow-y-auto content-start">
             {glyphs.map(g => (
               <button 
                 key={g.id} 
                 onClick={() => setSelectedGlyphNames(prev => [...prev, g.name])}
                 className="border border-[#003d4d] bg-[#001116] hover:bg-[#002a33] p-1 flex flex-col items-center transition-colors rounded"
               >
                 <GlyphCanvas mode="view" edges={g.edges} width={40} height={40} />
                 <span className="text-[8px] text-[#a0f0ff]/80 tracking-wide mt-1 text-center truncate w-full">{g.name}</span>
               </button>
             ))}
          </div>

          <button onClick={handleSavePhrase} className="w-full bg-[#00f2ff] hover:bg-[#a0f0ff] text-black font-bold py-3 uppercase tracking-widest">
            {t('editor.savePhrase')}
          </button>
        </div>
      </div>
    );
  }

  // list view
  return (
    <div className="w-full max-w-md flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <button onClick={onBack} className="flex gap-2 items-center text-[#00f2ff] hover:text-[#a0f0ff] transition-colors text-sm">
          <ArrowLeft size={16} /> {t('editor.abort')}
        </button>
        <div className="flex bg-[#001116] border border-[#003d4d] rounded overflow-hidden">
          <button 
            onClick={() => setActiveTab("glyphs")} 
            className={cn("px-4 py-1 text-xs uppercase tracking-widest transition-colors", activeTab === "glyphs" ? "bg-[#00f2ff] text-black font-bold" : "text-[#00f2ff] hover:bg-[#002a33]")}
          >
            {t('editor.glyphs')}
          </button>
          <button 
            onClick={() => setActiveTab("phrases")} 
            className={cn("px-4 py-1 text-xs uppercase tracking-widest transition-colors", activeTab === "phrases" ? "bg-[#00f2ff] text-black font-bold" : "text-[#00f2ff] hover:bg-[#002a33]")}
          >
            {t('editor.phrases')}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center border-b border-[#003d4d] pb-2 flex-wrap gap-2">
          <h2 className="text-lg text-[#00f2ff] uppercase tracking-widest">
            {activeTab === "glyphs" ? t('setup.glyphLibrary') : t('editor.phraseLibrary')}
          </h2>
          <div className="flex gap-2 flex-wrap justify-end">
            {activeTab === "glyphs" && (
              <>
                <button onClick={handleImport} className="text-xs border border-[#003d4d] hover:bg-[#002a33] text-[#00f2ff] px-2 py-1 flex gap-1 items-center transition-colors" title={t('editor.importTitle')}>
                  <Upload size={14}/> {t('editor.import')}
                </button>
                <button onClick={handleExport} className="text-xs border border-[#003d4d] hover:bg-[#002a33] text-[#00f2ff] px-2 py-1 flex gap-1 items-center transition-colors" title={t('editor.exportTitle')}>
                  <Download size={14}/> {t('editor.export')}
                </button>
                <button onClick={handleRestoreDefaults} className="text-xs border border-[#003d4d] hover:bg-[#002a33] text-[#00f2ff] px-2 py-1 flex gap-1 items-center transition-colors">
                  {t('editor.reset')}
                </button>
              </>
            )}
            <button 
              onClick={() => {
                if (activeTab === "glyphs") {
                  setNewEdges([]); setNewName(""); setView("create_glyph");
                } else {
                  setSelectedGlyphNames([]); setView("create_phrase");
                }
              }} 
              className="text-xs border border-[#003d4d] hover:bg-[#002a33] text-[#00f2ff] px-2 py-1 flex gap-1 items-center transition-colors"
            >
              <Plus size={14}/> {t('editor.add')}
            </button>
          </div>
        </div>
        
        {activeTab === "glyphs" ? (
          <div className="grid grid-cols-2 gap-4 h-[60vh] overflow-y-auto">
             {glyphs.map(g => (
               <div key={g.id} className="border border-[#003d4d] bg-[#001a21] p-2 flex flex-col items-center relative group">
                  <button 
                    onClick={(e) => handleDeleteGlyph(g.id, e)}
                    className="absolute top-2 right-2 text-[#ff4444]/70 hover:text-[#ff4444] p-2 bg-[#000d11] rounded hover:bg-[#ff4444]/20 border border-[#ff4444]/30 hover:border-[#ff4444]/50 transition-colors"
                    title={t('editor.deleteGlyph')}
                  >
                    <Trash2 size={14} />
                  </button>
                  <GlyphCanvas mode="view" edges={g.edges} width={120} height={120} />
                  <span className="text-xs text-[#a0f0ff]/80 tracking-widest mt-2 text-center">{g.name}</span>
               </div>
             ))}
          </div>
        ) : (
          <div className="flex flex-col gap-4 h-[60vh] overflow-y-auto">
             {phrases.map(p => (
               <div key={p.id} className="border border-[#003d4d] bg-[#001a21] p-3 flex flex-col relative group">
                  <button 
                    onClick={(e) => handleDeletePhrase(p.id, e)}
                    className="absolute top-2 right-2 text-[#ff4444]/70 hover:text-[#ff4444] p-2 bg-[#000d11] rounded hover:bg-[#ff4444]/20 border border-[#ff4444]/30 hover:border-[#ff4444]/50 transition-colors"
                    title={t('editor.deletePhrase')}
                  >
                    <Trash2 size={14} />
                  </button>
                  <div className="text-xs text-[#00f2ff] tracking-widest font-bold mb-3 pr-8">{p.name}</div>
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {p.glyphNames.map((n, i) => {
                       const g = glyphs.find(gl => gl.name === n);
                       return (
                         <div key={i} className="flex flex-col items-center gap-1 shrink-0">
                           {g ? <GlyphCanvas mode="view" edges={g.edges} width={40} height={40} /> : <div className="w-10 h-10 border border-[#003d4d] flex items-center justify-center text-[10px] text-[#ff4444]">?</div>}
                           <span className="text-[8px] text-[#a0f0ff]/60 uppercase">{n}</span>
                         </div>
                       )
                    })}
                  </div>
               </div>
             ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// COMMAND SCREEN (Incoming Sequence)
// ==========================================
function CommandScreen({ sequence, speed, onComplete }: any) {
  const { t } = useLocale();
  const [phase, setPhase] = useState<"ready" | "showing" | "done">("ready");
  const [idx, setIdx] = useState(0);

  // Timeings
  const speedMap = { simple: 2000, normal: 1200, complex: 600 };
  const showTime = speedMap[speed as SpeedMode];

  useEffect(() => {
    if (phase === "ready") {
      const t = setTimeout(() => setPhase("showing"), 1500);
      return () => clearTimeout(t);
    }
    
    if (phase === "showing") {
      if (idx < sequence.length) {
        const t = setTimeout(() => setIdx(i => i + 1), showTime);
        return () => clearTimeout(t);
      } else {
        setPhase("done");
      }
    }

    if (phase === "done") {
      const t = setTimeout(() => onComplete(), 1500);
      return () => clearTimeout(t);
    }
  }, [phase, idx, showTime, sequence.length, onComplete]);

  return (
    <div className="flex flex-col items-center justify-center flex-1 w-full">
       <AnimatePresence mode="wait">
          {phase === "ready" && (
            <motion.div key="ready" initial={{ opacity: 0 }} animate={{ opacity: 1, scale: [1, 1.1, 1] }} exit={{ opacity: 0 }}>
               <h2 className="text-[#00f2ff] text-xl tracking-[0.2em] uppercase animate-blink">{t('command.incomingGlyph')}</h2>
            </motion.div>
          )}

          {phase === "showing" && (
            <motion.div key="showing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative w-[300px] h-[360px] mt-6">
              <AnimatePresence>
                {idx < sequence.length && (
                  <motion.div 
                    key={idx} 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }} 
                    transition={{ duration: 0.15 }}
                    className="absolute inset-0 flex flex-col items-center"
                  >
                    <GlyphCanvas mode="view" edges={sequence[idx].edges} width={300} height={300} />
                    <div className="h-6 mt-4 opacity-50 select-none text-[#a0f0ff] font-bold tracking-[0.3em] uppercase">{sequence[idx].name}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {phase === "done" && (
            <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
               <h2 className="text-[#00f2ff] text-xl tracking-[0.2em] uppercase animate-blink">{t('command.channelOpen')}</h2>
            </motion.div>
          )}
       </AnimatePresence>
    </div>
  );
}

// ==========================================
// PRACTICE SCREEN (User Draw)
// ==========================================
function PracticeScreen({ sequence, onComplete }: { sequence: Glyph[], onComplete: (res: PracticeResult[])=>void }) {
  const { t } = useLocale();
  const [phase, setPhase] = useState<"drawing" | "waiting" | "reviewing">("drawing");
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<PracticeResult[]>([]);
  const [startTime, setStartTime] = useState(Date.now());
  const [reviewResult, setReviewResult] = useState<"pass"|"fail"|null>(null);
  
  const timeLimits: { [key: number]: number } = { 1: 20000, 2: 20000, 3: 18000, 4: 16000, 5: 15000 };
  const maxTime = timeLimits[sequence.length] || 15000;
  
  const [overallStartTime] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState(maxTime);

  useEffect(() => {
    if (phase !== "drawing") return;
    
    const interval = setInterval(() => {
      const elapsed = Date.now() - overallStartTime;
      const remaining = Math.max(0, maxTime - elapsed);
      setTimeLeft(remaining);
      
      if (remaining === 0) {
        clearInterval(interval);
        setResults(prev => {
            const currentResults = [...prev];
            for (let i = currentResults.length; i < sequence.length; i++) {
                currentResults.push({
                    glyph: sequence[i],
                    drawnEdges: [],
                    success: false,
                    timeMs: maxTime
                });
            }
            return currentResults;
        });
        setPhase("waiting");
      }
    }, 50);
    
    return () => clearInterval(interval);
  }, [phase, overallStartTime, maxTime, sequence]);

  const handleDraw = (drawnEdges: GlyphEdge[]) => {
    if (phase !== "drawing") return;
    const timeMs = Date.now() - startTime;
    const target = sequence[idx];
    const success = edgesMatch(drawnEdges, target.edges);
    
    setResults(prev => {
      const newRes = { glyph: target, drawnEdges, success, timeMs };
      const nextResults = [...prev, newRes];
      
      if (idx + 1 < sequence.length) {
        setIdx(idx + 1);
        setStartTime(Date.now());
      } else {
        setPhase("waiting");
      }
      return nextResults;
    });
  };

  const handleUndo = () => {
    if (phase !== "drawing") return;
    if (idx > 0) {
      setIdx(idx - 1);
      setResults(prev => prev.slice(0, -1));
      setStartTime(Date.now());
    }
  };

  useEffect(() => {
    if (phase === "waiting") {
      const t = setTimeout(() => {
        setPhase("reviewing");
        setIdx(0);
      }, 2000);
      return () => clearTimeout(t);
    }
    
    if (phase === "reviewing") {
      if (idx < sequence.length) {
        const success = results[idx]?.success;
        setReviewResult(success ? "pass" : "fail");
        
        const t = setTimeout(() => {
          setReviewResult(null);
          setIdx(i => i + 1);
        }, 1200);
        return () => clearTimeout(t);
      } else {
        onComplete(results);
      }
    }
  }, [phase, idx, sequence.length, results, onComplete]);

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const ms100 = Math.floor((ms % 1000) / 10);
    return `${s}.${ms100.toString().padStart(2, '0')}`;
  };

  const isLowTime = timeLeft < 5000;

  return (
    <div className="flex flex-col items-center justify-center flex-1 w-full relative">
       {phase === "drawing" && (
         <>
           <div className={cn("absolute top-2 w-full text-center text-xl font-mono font-bold tracking-widest", isLowTime ? "text-[#ff4444]" : "text-[#00f2ff]")}>
             {formatTime(timeLeft)}
           </div>
           <div className="absolute top-12 flex w-full justify-center gap-2">
             {sequence.map((_, i) => (
               <div key={i} className={cn("h-1 w-8 transition-colors", i < idx ? "bg-[#00f2ff]/30" : i === idx ? "bg-[#00f2ff]" : "bg-[#003d4d]")} />
             ))}
           </div>
         </>
       )}

       {phase === "reviewing" && (
         <div className="absolute top-4 flex w-full justify-center gap-4 z-20">
           {sequence.map((target, i) => {
             let wordColor = "text-[#a0f0ff]/50";
             let currentClass = "opacity-50 blur-[1px]";
             if (i < idx) {
               wordColor = results[i].success ? "text-[#ffd700]" : "text-[#ff4444]";
               currentClass = "opacity-100 blur-0";
             } else if (i === idx) {
               if (reviewResult) {
                 wordColor = reviewResult === "pass" ? "text-[#ffd700]" : "text-[#ff4444]";
               }
               currentClass = "opacity-100 blur-0 ring-1 ring-[#00f2ff] ring-offset-2 ring-offset-[#000d11] rounded-[4px]";
             }
             
             return (
               <div key={i} className="flex flex-col items-center gap-2">
                 <div className={cn("transition-all duration-300 p-1", currentClass)}>
                    <GlyphCanvas mode="view" edges={target.edges} width={40} height={40} />
                 </div>
                 <div className={cn("text-[9px] font-bold uppercase tracking-wider transition-colors", wordColor)}>
                   {target.name}
                 </div>
               </div>
             )
           })}
         </div>
       )}

       {phase === "drawing" && idx > 0 && (
         <button 
           onClick={handleUndo}
           className="absolute top-24 px-4 py-1 text-xs border border-[#00f2ff]/50 text-[#00f2ff]/80 hover:bg-[#00f2ff]/20 hover:text-[#00f2ff] transition-colors tracking-widest uppercase rounded"
         >
           {t('practice.undo')}
         </button>
       )}
       
       <div className="relative flex flex-col items-center w-[300px] h-[360px] mt-6">
         {phase === "drawing" && (
           <GlyphCanvas key={idx} mode="draw" edges={[]} width={300} height={300} onDrawComplete={handleDraw} />
         )}

         {phase === "waiting" && (
           <div className="w-[300px] h-[360px] flex flex-col items-center">
             <div className="w-[300px] h-[300px] flex items-center justify-center">
               <div className="text-[#a0f0ff] tracking-[0.3em] uppercase animate-pulse">{t('practice.processing')}</div>
             </div>
           </div>
         )}

         {phase === "reviewing" && idx < sequence.length && (
           <div className="absolute inset-0 flex flex-col items-center">
             <AnimatePresence>
               <motion.div
                 key={`review-${idx}`}
                 initial={{ opacity: 0 }} 
                 animate={{ opacity: 1 }} 
                 exit={{ opacity: 0 }} 
                 transition={{ duration: 0.15 }}
                 className="absolute inset-0 flex flex-col items-center"
               >
                 <GlyphCanvas mode="view" edges={results[idx]?.drawnEdges || []} width={300} height={300} />
                 <div className="h-6 mt-4 opacity-70 select-none text-[#a0f0ff] font-bold tracking-[0.3em] uppercase">{sequence[idx].name}</div>
               </motion.div>
             </AnimatePresence>
             
             <AnimatePresence>
               {reviewResult && (
                 <motion.div 
                   initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                   className={cn(
                     "absolute inset-0 flex items-center justify-center font-bold text-4xl tracking-widest z-10 bg-[#000d11]/80 backdrop-blur-sm",
                     reviewResult === "pass" ? "text-[#ffd700]" : "text-[#ff4444]"
                   )}
                 >
                   {reviewResult === "pass" ? t('practice.success') : t('practice.failed')}
                 </motion.div>
               )}
             </AnimatePresence>
           </div>
         )}
       </div>
    </div>
  );
}

// ==========================================
// RESULT SCREEN
// ==========================================
function ResultScreen({ results, speed, onRestart }: any) {
  const { t } = useLocale();
  const correct = results.filter((r:any) => r.success).length;
  const total = results.length;
  const time = results.reduce((acc:number, r:any) => acc + r.timeMs, 0) / 1000;
  
  // Calculate fake AP or score
  const score = Math.round((correct / total) * 1000 + (total === correct ? (30 - time) * 10 : 0));
  
  // Save stats
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem("ingress_stats") || '{"totalHacks":0,"perfectHacks":0}');
      s.totalHacks += 1;
      if (correct === total) s.perfectHacks += 1;
      localStorage.setItem("ingress_stats", JSON.stringify(s));
    } catch(e) {}
  }, []);

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md flex flex-col gap-6">
      <div className="text-center mb-4">
        <h2 className="text-[#00f2ff] text-xl tracking-[0.2em] mb-2 uppercase">{t('result.hackComplete')}</h2>
        <div className="text-5xl font-bold tracking-widest text-[#00f2ff]">{correct}<span className="text-[#00f2ff]/50 text-3xl"> / </span>{total}</div>
        <p className="text-sm text-[#a0f0ff]/60 mt-2 tracking-widest uppercase">{t('result.glyphsCorrect')}</p>
      </div>

      <div className="bg-[#001d24] border border-[#003d4d] rounded p-6">
        <div className="flex justify-between border-b border-[#002a33] pb-2 mb-2 text-sm">
          <span className="text-[#a0f0ff]/60 uppercase">{t('result.totalTime')}</span>
          <span className="text-[#bb00ff] font-bold">{time.toFixed(1)}s</span>
        </div>
        <div className="flex justify-between border-b border-[#002a33] pb-2 mb-2 text-sm">
          <span className="text-[#a0f0ff]/60 uppercase">{t('result.speedBonus')}</span>
          <span className="text-[#00f2ff] font-bold">{total === correct && time < 15 ? t('result.speedActive') : t('result.speedNone')}</span>
        </div>
        <div className="flex justify-between pt-2 text-lg">
          <span className="text-[#a0f0ff]/60 tracking-wider">{t('result.apReceived')}</span>
          <span className="text-[#00f2ff] font-bold">+{Math.max(score, 0)}</span>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {results.map((r:any, i:number) => (
          <div key={i} className="flex flex-col items-center shrink-0 border border-[#003d4d] p-2 bg-[#001d24]">
             <GlyphCanvas mode="view" edges={r.drawnEdges} width={60} height={60} />
             <div className="text-[10px] text-[#a0f0ff]/80 tracking-widest mt-2">{r.glyph.name}</div>
             {r.success ? <Check size={14} className="text-[#00f2ff] mt-1"/> : <X size={14} className="text-[#ff4444] mt-1"/>}
          </div>
        ))}
      </div>

      <button onClick={onRestart} className="bg-[#00f2ff] hover:bg-[#a0f0ff] text-black font-bold py-4 uppercase tracking-[0.2em] w-full mt-4">
        {t('result.acknowledge')}
      </button>
    </motion.div>
  );
}

// ==========================================
// EXAM SCREEN
// ==========================================
function ExamScreen({
  questions,
  onComplete,
}: {
  questions: ExamQuestion[];
  onComplete: (answers: ExamAnswer[], elapsedMs: number) => void;
}) {
  const { t } = useLocale();
  const [phase, setPhase] = useState<"countdown" | "active" | "finishing">("countdown");
  const [countdownSec, setCountdownSec] = useState(EXAM_PREP_COUNTDOWN_MS / 1000);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<ExamAnswer[]>([]);
  const [questionTimeLeft, setQuestionTimeLeft] = useState(EXAM_QUESTION_TIME_MS);
  const [elapsedMs, setElapsedMs] = useState(0);

  const examStartRef = useRef<number | null>(null);
  const questionStartRef = useRef<number | null>(null);
  const answeredRef = useRef(false);
  const answersRef = useRef<ExamAnswer[]>([]);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const ms100 = Math.floor((ms % 1000) / 10);
    return `${s}.${ms100.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (phase !== "countdown") return;

    if (countdownSec <= 1) {
      const t = setTimeout(() => {
        examStartRef.current = Date.now();
        questionStartRef.current = Date.now();
        setPhase("active");
      }, 1000);
      return () => clearTimeout(t);
    }

    const t = setTimeout(() => setCountdownSec((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, countdownSec]);

  const submitAnswer = (selectedName: string | null, timedOut: boolean) => {
    if (answeredRef.current || phase !== "active") return;

    const question = questions[questionIndex];
    if (!question) return;

    answeredRef.current = true;

    const newAnswer: ExamAnswer = {
      questionIndex,
      selectedName,
      correct: !timedOut && selectedName === question.correctName,
      timedOut,
    };

    const nextAnswers = [...answersRef.current, newAnswer];
    answersRef.current = nextAnswers;
    setAnswers(nextAnswers);

    const isLast = questionIndex + 1 >= questions.length;

    advanceTimerRef.current = setTimeout(() => {
      advanceTimerRef.current = null;
      if (isLast) {
        const totalElapsed = examStartRef.current ? Date.now() - examStartRef.current : 0;
        setPhase("finishing");
        onComplete(nextAnswers, totalElapsed);
      } else {
        setQuestionIndex((i) => i + 1);
        setQuestionTimeLeft(EXAM_QUESTION_TIME_MS);
        questionStartRef.current = Date.now();
        answeredRef.current = false;
      }
    }, 300);
  };

  useEffect(() => {
    if (phase !== "active") return;

    const interval = setInterval(() => {
      if (examStartRef.current) {
        setElapsedMs(Date.now() - examStartRef.current);
      }
      if (questionStartRef.current && !answeredRef.current) {
        const remaining = Math.max(0, EXAM_QUESTION_TIME_MS - (Date.now() - questionStartRef.current));
        setQuestionTimeLeft(remaining);
        if (remaining === 0) {
          submitAnswer(null, true);
        }
      }
    }, 50);

    return () => clearInterval(interval);
  }, [phase, questionIndex, questions]);

  const question = questions[questionIndex];
  const questionSec = Math.ceil(questionTimeLeft / 1000);
  const isLowTime = questionTimeLeft < 2000;

  if (phase === "countdown") {
    return (
      <div className="flex flex-col items-center justify-center flex-1 w-full">
        <motion.div
          key={countdownSec}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-7xl font-bold text-[#00f2ff] tracking-widest"
        >
          {countdownSec}
        </motion.div>
        <p className="text-sm text-[#a0f0ff]/60 mt-4 uppercase tracking-widest">{t('exam.countdownHint')}</p>
      </div>
    );
  }

  if (phase === "finishing" || !question) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 w-full">
        <div className="text-[#a0f0ff] tracking-[0.3em] uppercase animate-pulse">{t('exam.processing')}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center flex-1 w-full max-w-md gap-4">
      <div className="w-full flex justify-between items-center text-xs uppercase tracking-widest">
        <span className="text-[#a0f0ff]/60">
          {t('exam.question')} <span className="text-[#00f2ff] font-bold">{questionIndex + 1}</span> / {questions.length}
        </span>
        <span className="text-[#a0f0ff]/60">
          {t('exam.elapsed')} <span className="text-[#bb00ff] font-mono font-bold">{formatTime(elapsedMs)}</span>
        </span>
      </div>

      <div className={cn(
        "w-full text-center text-2xl font-mono font-bold tracking-widest transition-colors",
        isLowTime ? "text-[#ff4444]" : "text-[#00f2ff]"
      )}>
        {questionSec}s
      </div>

      <div className="w-full h-1 bg-[#003d4d] rounded overflow-hidden">
        <div
          className={cn("h-full transition-all duration-100", isLowTime ? "bg-[#ff4444]" : "bg-[#00f2ff]")}
          style={{ width: `${(questionTimeLeft / EXAM_QUESTION_TIME_MS) * 100}%` }}
        />
      </div>

      <div className="flex justify-center border border-[#003d4d] bg-[#001a21] p-4 w-full">
        <GlyphCanvas mode="view" edges={question.glyph.edges} width={260} height={260} />
      </div>

      <div className="grid grid-cols-2 gap-3 w-full">
        {question.options.map((option) => (
          <button
            key={option}
            onClick={() => submitAnswer(option, false)}
            className="border border-[#003d4d] bg-[#001116] hover:bg-[#002a33] hover:border-[#00f2ff] p-4 text-sm uppercase tracking-wider text-[#a0f0ff] transition-colors text-center"
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// EXAM RESULT SCREEN
// ==========================================
function ExamResultScreen({
  questions,
  answers,
  elapsedMs,
  onConfirm,
}: {
  questions: ExamQuestion[];
  answers: ExamAnswer[];
  elapsedMs: number;
  onConfirm: () => void;
}) {
  const { t } = useLocale();
  const score = scoreExam(answers);
  const correctCount = answers.filter((a) => a.correct).length;
  const totalQuestions = answers.length;

  const wrongItems = answers
    .filter((a) => !a.correct)
    .map((a) => ({ answer: a, question: questions[a.questionIndex] }))
    .filter((item): item is { answer: ExamAnswer; question: ExamQuestion } => !!item.question);

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const ms100 = Math.floor((ms % 1000) / 10);
    return `${s}.${ms100.toString().padStart(2, "0")}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-md flex flex-col flex-1 min-h-0 gap-4"
    >
      <div className="text-center shrink-0">
        <h2 className="text-[#00f2ff] text-xl tracking-[0.2em] mb-2 uppercase">{t('examResult.title')}</h2>
        <div className="text-5xl font-bold tracking-widest text-[#00f2ff]">
          {score}
          <span className="text-[#00f2ff]/50 text-3xl"> / 100</span>
        </div>
        <p className="text-sm text-[#a0f0ff]/60 mt-2 tracking-widest uppercase">
          {t('examResult.correctCount', { correct: correctCount, total: totalQuestions })}
        </p>
      </div>

      <div className="bg-[#001d24] border border-[#003d4d] rounded p-4 shrink-0">
        <div className="flex justify-between text-sm">
          <span className="text-[#a0f0ff]/60 uppercase">{t('examResult.totalTime')}</span>
          <span className="text-[#bb00ff] font-bold font-mono">{formatTime(elapsedMs)}</span>
        </div>
      </div>

      {wrongItems.length > 0 ? (
        <div className="flex flex-col flex-1 min-h-0 gap-2">
          <h3 className="text-xs uppercase tracking-widest text-[#ff4444] shrink-0">
            {t('examResult.wrongReview', { count: wrongItems.length })}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto touch-auto overscroll-contain space-y-3 pr-1">
            {wrongItems.map(({ answer, question }) => (
              <div
                key={answer.questionIndex}
                className="flex items-center gap-4 border border-[#003d4d] bg-[#001116] p-3 rounded"
              >
                <div className="shrink-0 border border-[#003d4d] bg-[#001a21] p-2">
                  <GlyphCanvas mode="view" edges={question.glyph.edges} width={72} height={72} />
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-[10px] uppercase tracking-widest text-[#a0f0ff]/50">{t('examResult.correctAnswer')}</span>
                  <span className="text-sm font-bold uppercase tracking-wider text-[#00f2ff] truncate">
                    {question.correctName}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center text-sm text-[#00f2ff]/60 uppercase tracking-widest shrink-0">
          {t('examResult.allCorrect')}
        </div>
      )}

      <button
        onClick={onConfirm}
        className="bg-[#00f2ff] hover:bg-[#a0f0ff] text-black font-bold py-4 uppercase tracking-[0.2em] w-full shrink-0"
      >
        {t('examResult.confirm')}
      </button>
    </motion.div>
  );
}

// ==========================================
// REVERSED EXAM SCREEN (word → draw glyph)
// ==========================================
function ReversedExamScreen({
  questions,
  onComplete,
}: {
  questions: ReversedExamQuestion[];
  onComplete: (answers: ReversedExamAnswer[], elapsedMs: number) => void;
}) {
  const { t } = useLocale();
  const [phase, setPhase] = useState<"countdown" | "active" | "finishing">("countdown");
  const [countdownSec, setCountdownSec] = useState(EXAM_PREP_COUNTDOWN_MS / 1000);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [questionTimeLeft, setQuestionTimeLeft] = useState(EXAM_QUESTION_TIME_MS);
  const [elapsedMs, setElapsedMs] = useState(0);

  const examStartRef = useRef<number | null>(null);
  const questionStartRef = useRef<number | null>(null);
  const answeredRef = useRef(false);
  const answersRef = useRef<ReversedExamAnswer[]>([]);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const ms100 = Math.floor((ms % 1000) / 10);
    return `${s}.${ms100.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (phase !== "countdown") return;

    if (countdownSec <= 1) {
      const timer = setTimeout(() => {
        examStartRef.current = Date.now();
        questionStartRef.current = Date.now();
        setPhase("active");
      }, 1000);
      return () => clearTimeout(timer);
    }

    const timer = setTimeout(() => setCountdownSec((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, countdownSec]);

  const submitDraw = (drawnEdges: GlyphEdge[], timedOut: boolean) => {
    if (answeredRef.current || phase !== "active") return;

    const question = questions[questionIndex];
    if (!question) return;

    answeredRef.current = true;

    const newAnswer: ReversedExamAnswer = {
      questionIndex,
      drawnEdges: timedOut ? [] : drawnEdges,
      correct: !timedOut && edgesMatch(drawnEdges, question.glyph.edges),
      timedOut,
    };

    const nextAnswers = [...answersRef.current, newAnswer];
    answersRef.current = nextAnswers;

    const isLast = questionIndex + 1 >= questions.length;

    advanceTimerRef.current = setTimeout(() => {
      advanceTimerRef.current = null;
      if (isLast) {
        const totalElapsed = examStartRef.current ? Date.now() - examStartRef.current : 0;
        setPhase("finishing");
        onComplete(nextAnswers, totalElapsed);
      } else {
        setQuestionIndex((i) => i + 1);
        setQuestionTimeLeft(EXAM_QUESTION_TIME_MS);
        questionStartRef.current = Date.now();
        answeredRef.current = false;
      }
    }, 300);
  };

  useEffect(() => {
    if (phase !== "active") return;

    const interval = setInterval(() => {
      if (examStartRef.current) {
        setElapsedMs(Date.now() - examStartRef.current);
      }
      if (questionStartRef.current && !answeredRef.current) {
        const remaining = Math.max(0, EXAM_QUESTION_TIME_MS - (Date.now() - questionStartRef.current));
        setQuestionTimeLeft(remaining);
        if (remaining === 0) {
          submitDraw([], true);
        }
      }
    }, 50);

    return () => clearInterval(interval);
  }, [phase, questionIndex, questions]);

  const question = questions[questionIndex];
  const questionSec = Math.ceil(questionTimeLeft / 1000);
  const isLowTime = questionTimeLeft < 2000;

  if (phase === "countdown") {
    return (
      <div className="flex flex-col items-center justify-center flex-1 w-full">
        <motion.div
          key={countdownSec}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-7xl font-bold text-[#00f2ff] tracking-widest"
        >
          {countdownSec}
        </motion.div>
        <p className="text-sm text-[#a0f0ff]/60 mt-4 uppercase tracking-widest">{t('exam.countdownHint')}</p>
      </div>
    );
  }

  if (phase === "finishing" || !question) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 w-full">
        <div className="text-[#a0f0ff] tracking-[0.3em] uppercase animate-pulse">{t('exam.processing')}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center flex-1 w-full max-w-md gap-4">
      <div className="w-full flex justify-between items-center text-xs uppercase tracking-widest">
        <span className="text-[#a0f0ff]/60">
          {t('exam.question')} <span className="text-[#00f2ff] font-bold">{questionIndex + 1}</span> / {questions.length}
        </span>
        <span className="text-[#a0f0ff]/60">
          {t('exam.elapsed')} <span className="text-[#bb00ff] font-mono font-bold">{formatTime(elapsedMs)}</span>
        </span>
      </div>

      <div className={cn(
        "w-full text-center text-2xl font-mono font-bold tracking-widest transition-colors",
        isLowTime ? "text-[#ff4444]" : "text-[#00f2ff]"
      )}>
        {questionSec}s
      </div>

      <div className="w-full h-1 bg-[#003d4d] rounded overflow-hidden">
        <div
          className={cn("h-full transition-all duration-100", isLowTime ? "bg-[#ff4444]" : "bg-[#00f2ff]")}
          style={{ width: `${(questionTimeLeft / EXAM_QUESTION_TIME_MS) * 100}%` }}
        />
      </div>

      <div className="w-full text-center border border-[#003d4d] bg-[#001a21] p-6">
        <p className="text-[10px] uppercase tracking-widest text-[#a0f0ff]/50 mb-2">{t('exam.drawPrompt')}</p>
        <p className="text-3xl font-bold uppercase tracking-[0.2em] text-[#00f2ff]">{question.displayName}</p>
      </div>

      <div className="flex justify-center border border-[#003d4d] bg-[#001a21] p-4 w-full">
        <GlyphCanvas
          key={questionIndex}
          mode="draw"
          edges={[]}
          width={260}
          height={260}
          onDrawComplete={(drawn) => submitDraw(drawn, false)}
        />
      </div>
    </div>
  );
}

// ==========================================
// REVERSED EXAM RESULT SCREEN
// ==========================================
function ReversedExamResultScreen({
  questions,
  answers,
  elapsedMs,
  onConfirm,
}: {
  questions: ReversedExamQuestion[];
  answers: ReversedExamAnswer[];
  elapsedMs: number;
  onConfirm: () => void;
}) {
  const { t } = useLocale();
  const score = scoreReversedExam(answers);
  const correctCount = answers.filter((a) => a.correct).length;
  const totalQuestions = answers.length;

  const wrongItems = answers
    .filter((a) => !a.correct)
    .map((a) => ({ answer: a, question: questions[a.questionIndex] }))
    .filter((item): item is { answer: ReversedExamAnswer; question: ReversedExamQuestion } => !!item.question);

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const ms100 = Math.floor((ms % 1000) / 10);
    return `${s}.${ms100.toString().padStart(2, "0")}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-md flex flex-col flex-1 min-h-0 gap-4"
    >
      <div className="text-center shrink-0">
        <h2 className="text-[#00f2ff] text-xl tracking-[0.2em] mb-2 uppercase">{t('examResult.title')}</h2>
        <div className="text-5xl font-bold tracking-widest text-[#00f2ff]">
          {score}
          <span className="text-[#00f2ff]/50 text-3xl"> / 100</span>
        </div>
        <p className="text-sm text-[#a0f0ff]/60 mt-2 tracking-widest uppercase">
          {t('examResult.correctCount', { correct: correctCount, total: totalQuestions })}
        </p>
      </div>

      <div className="bg-[#001d24] border border-[#003d4d] rounded p-4 shrink-0">
        <div className="flex justify-between text-sm">
          <span className="text-[#a0f0ff]/60 uppercase">{t('examResult.totalTime')}</span>
          <span className="text-[#bb00ff] font-bold font-mono">{formatTime(elapsedMs)}</span>
        </div>
      </div>

      {wrongItems.length > 0 ? (
        <div className="flex flex-col flex-1 min-h-0 gap-2">
          <h3 className="text-xs uppercase tracking-widest text-[#ff4444] shrink-0">
            {t('examResult.wrongReview', { count: wrongItems.length })}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto touch-auto overscroll-contain space-y-3 pr-1">
            {wrongItems.map(({ answer, question }) => (
              <div
                key={answer.questionIndex}
                className="border border-[#003d4d] bg-[#001116] p-3 rounded space-y-3"
              >
                <p className="text-sm font-bold uppercase tracking-wider text-[#00f2ff]">{question.displayName}</p>
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <span className="text-[10px] uppercase tracking-widest text-[#a0f0ff]/50">{t('examResult.yourAnswer')}</span>
                    {answer.timedOut ? (
                      <span className="text-xs text-[#ff4444] uppercase tracking-widest py-6">{t('examResult.timedOut')}</span>
                    ) : (
                      <div className="border border-[#003d4d] bg-[#001a21] p-2">
                        <GlyphCanvas mode="view" edges={answer.drawnEdges} width={72} height={72} />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <span className="text-[10px] uppercase tracking-widest text-[#a0f0ff]/50">{t('examResult.correctAnswer')}</span>
                    <div className="border border-[#003d4d] bg-[#001a21] p-2">
                      <GlyphCanvas mode="view" edges={question.glyph.edges} width={72} height={72} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center text-sm text-[#00f2ff]/60 uppercase tracking-widest shrink-0">
          {t('examResult.allCorrect')}
        </div>
      )}

      <button
        onClick={onConfirm}
        className="bg-[#00f2ff] hover:bg-[#a0f0ff] text-black font-bold py-4 uppercase tracking-[0.2em] w-full shrink-0"
      >
        {t('examResult.confirm')}
      </button>
    </motion.div>
  );
}

