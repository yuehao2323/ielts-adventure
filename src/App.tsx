/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Star, 
  Trophy, 
  Volume2, 
  Mic, 
  CheckCircle2, 
  XCircle, 
  Play, 
  RotateCcw, 
  ChevronRight,
  BookOpen,
  Languages,
  PenTool,
  Mic2,
  Ear,
  Map as MapIcon,
  Award
} from 'lucide-react';

// --- Types & Data ---

type GameStatus = 'start' | 'selection' | 'playing' | 'level-up' | 'gameOver' | 'win';

interface Question {
  id: number;
  type: 'vocab' | 'reading' | 'listening' | 'writing' | 'speaking';
  text?: string; 
  instruction: string;
  options?: string[];
  answer?: string;
  audioText?: string;
}

const LEVEL_DATA: Record<number, Question[]> = {
  1: [
    { id: 101, type: 'vocab', instruction: 'Which word describes something that is present or found everywhere?', options: ['Transient', 'Ubiquitous', 'Obscure', 'Sparse'], answer: 'Ubiquitous' },
    { id: 102, type: 'vocab', instruction: 'Choose the best synonym for "to mitigate":', options: ['To aggravate', 'To alleviate', 'To initiate', 'To ponder'], answer: 'To alleviate' },
    { id: 103, type: 'vocab', instruction: 'What is the meaning of "Pragmatic"?', options: ['Idealistic', 'Practical', 'Theoretical', 'Impulsive'], answer: 'Practical' },
    { id: 104, type: 'vocab', instruction: 'A "Paradigm Shift" refers to a fundamental change in...', options: ['Physical location', 'Basic assumptions or approach', 'Financial status', 'Climatic conditions'], answer: 'Basic assumptions or approach' },
    { id: 105, type: 'vocab', instruction: 'If a resource is "Finite", it is...', options: ['Infinite', 'Plentiful', 'Limited', 'Eternal'], answer: 'Limited' },
    { id: 106, type: 'vocab', instruction: 'Which term describes an "inherent" quality?', options: ['Acquired', 'Intrinsic', 'External', 'Fortuitous'], answer: 'Intrinsic' },
    { id: 107, type: 'vocab', instruction: 'The word "Equivocal" most nearly means:', options: ['Clear and direct', 'Ambitious', 'Ambiguous or uncertain', 'Decisive'], answer: 'Ambiguous or uncertain' },
    { id: 108, type: 'vocab', instruction: 'Identify the antonym of "Ephemeral":', options: ['Fleeting', 'Short-lived', 'Enduring', 'Incidental'], answer: 'Enduring' },
    { id: 109, type: 'vocab', instruction: 'What does it mean if a policy is "Stringent"?', options: ['Flexible', 'Strict and precise', 'Ineffective', 'Outdated'], answer: 'Strict and precise' },
    { id: 110, type: 'vocab', instruction: 'A "Cognitive" process relates to...', options: ['Physical strength', 'Social status', 'Mental action or thinking', 'Environmental change'], answer: 'Mental action or thinking' },
  ],
  2: [
    { 
      id: 201, 
      type: 'reading', 
      text: 'The Anthropocene is a proposed geological epoch dating from the commencement of significant human impact on Earth\'s geology and ecosystems. Proponents suggest that human activity has effectively altered the planet\'s atmosphere and biodiversity to the extent that it justifies a new classification, distinct from the Holocene.', 
      instruction: 'According to the text, what is the primary justification for the proposed "Anthropocene" epoch?', 
      options: ['Natural climate cycles', 'Extensive human impact on ecosystems', 'A decrease in global biodiversity', 'Technological advancements alone'], 
      answer: 'Extensive human impact on ecosystems' 
    },
    { 
      id: 202, 
      type: 'reading', 
      text: 'Economic "protectionism" refers to government policies that restrict international trade to help domestic industries. Common tools include tariffs on imported goods, restrictive quotas, and a variety of other government regulations. While some argue this saves jobs, critics claim it leads to higher prices for consumers and reduced global efficiency.', 
      instruction: 'What is a cited negative consequence of protectionism?', 
      options: ['Lower prices for domestic goods', 'Increased international cooperation', 'Higher costs for consumers', 'Enhanced global market efficiency'], 
      answer: 'Higher costs for consumers' 
    },
    { 
      id: 203, 
      type: 'reading', 
      text: 'Biophilia suggests that humans possess an innate tendency to seek connections with nature and other forms of life. Edward O. Wilson introduced the term in his book in 1984, arguing that our evolutionary history has hard-wired us to prefer natural environments over sterile, artificial ones. This concept has significant implications for modern urban design and mental health therapy.', 
      instruction: 'What does "Biophilia" imply about human nature?', 
      options: ['We prefer artificial environments', 'We have a natural bond with living systems', 'Nature has no effect on mental health', 'Evolution has made us fear the wild'], 
      answer: 'We have a natural bond with living systems' 
    },
    { 
      id: 204, 
      type: 'reading', 
      text: 'Quantum Entanglement is a physical phenomenon that occurs when pairs or groups of particles are generated, interact, or share spatial proximity in such a way that the quantum state of each particle cannot be described independently of the state of the others. This remains true even when the particles are separated by large distances, a concept Einstein famously described as "spooky action at a distance."', 
      instruction: 'What characterizes entangled particles even when they are miles apart?', 
      options: ['They act completely independently', 'Their states remain linked', 'The link only works in a vacuum', 'They lose their quantum properties'], 
      answer: 'Their states remain linked' 
    }
  ],
  3: [
    { id: 301, type: 'listening', audioText: 'The contemporary urban landscape is increasingly defined by sustainable architecture and green spaces.', instruction: 'What defines the contemporary urban landscape according to the clip?', options: ['Industrial expansion', 'Sustainable architecture', 'Traffic congestion', 'Historical preservation'], answer: 'Sustainable architecture' },
    { id: 302, type: 'listening', audioText: 'Despite the prevailing skepticism, recent data indicates a significant upward trend in renewable energy adoption.', instruction: 'What does the recent data indicate?', options: ['Energy prices are falling', 'Skepticism is justified', 'Rise in renewable energy use', 'Traditional energy is more efficient'], answer: 'Rise in renewable energy use' },
  ],
  4: [
    { id: 401, type: 'writing', instruction: 'Discuss the impact of artificial intelligence on the modern workforce. (Write at least 10 words)', answer: 'MIN_LENGTH_10' },
    { id: 402, type: 'writing', instruction: 'To what extent do you agree that global travel contributes to cultural understanding? (Write at least 10 words)', answer: 'MIN_LENGTH_10' }
  ],
  5: [
    { id: 501, type: 'speaking', instruction: 'Describe an environmental problem in your country and suggest how it could be solved.', answer: 'MIN_LENGTH_5' },
    { id: 502, type: 'speaking', instruction: 'The importance of preserving traditional languages in a globalized world. Share your thoughts.', answer: 'MIN_LENGTH_5' }
  ]
};

const LEVEL_CONFIG = [
  { id: 1, title: 'Vocabulary', icon: Languages, color: 'bg-blue-500', desc: 'Master Academic Lexicon' },
  { id: 2, title: 'Reading', icon: BookOpen, color: 'bg-green-500', desc: 'Critical Analysis' },
  { id: 3, title: 'Listening', icon: Ear, color: 'bg-purple-500', desc: 'Audio Comprehension' },
  { id: 4, title: 'Writing', icon: PenTool, color: 'bg-amber-500', desc: 'Logical Expression' },
  { id: 5, title: 'Speaking', icon: Mic2, color: 'bg-red-500', desc: 'Oral Fluency' }
];

// --- Components ---

const BattleArena = ({ playerStatus, monsterStatus, monsterType }: { playerStatus: string, monsterStatus: string, monsterType: number }) => {
  return (
    <div className="relative w-full h-48 bg-gradient-to-b from-blue-50 to-white rounded-[3rem] border-4 border-orange-100 overflow-hidden shadow-inner flex items-center justify-around p-4 mb-6">
      {/* Background Decor */}
      <div className="absolute bottom-0 w-full h-1/3 bg-green-50/50" />
      <div className="absolute top-4 left-10 w-12 h-6 bg-white rounded-full opacity-40 blur-sm animate-pulse" />
      <div className="absolute top-10 right-20 w-16 h-8 bg-white rounded-full opacity-40 blur-sm animate-pulse" />

      {/* Player Hero */}
      <motion.div 
        animate={
          playerStatus === 'attack' ? { x: [0, 100, 0], scale: [1, 1.2, 1] } : 
          playerStatus === 'hit' ? { rotate: [0, -10, 10, -10, 0], x: [-5, 5, -5, 0] } : 
          { y: [0, -5, 0] }
        }
        transition={{ duration: playerStatus === 'attack' ? 0.4 : 0.2, repeat: playerStatus === 'idle' ? Infinity : 0 }}
        className="relative z-10"
      >
        <div className="bg-white p-4 rounded-2xl shadow-lg border-2 border-orange-200">
          <Award size={48} className="text-orange-500" />
        </div>
        <div className="mt-2 text-center text-[10px] font-black uppercase text-gray-400">YOU</div>
      </motion.div>

      {/* Versus Icon */}
      <div className="text-4xl font-black italic text-orange-200 select-none">VS</div>

      {/* Monster */}
      <motion.div 
        animate={
          monsterStatus === 'attack' ? { x: [0, -100, 0], scale: [1, 1.2, 1] } : 
          monsterStatus === 'hit' ? { rotate: [0, 10, -10, 10, 0], x: [5, -5, 5, 0], opacity: [1, 0.5, 1] } : 
          { y: [0, 5, 0] }
        }
        transition={{ duration: monsterStatus === 'attack' ? 0.4 : 0.2, repeat: monsterStatus === 'idle' ? Infinity : 0 }}
        className="relative z-10"
      >
        <div className={`p-4 rounded-full shadow-lg border-2 border-gray-200 bg-white`}>
          <div className="text-4xl">
            {['👾', '👻', '👺', '🐲', '🧟'][monsterType % 5]}
          </div>
        </div>
        <div className="mt-2 text-center text-[10px] font-black uppercase text-gray-400">LEVEL BOSS</div>
      </motion.div>

      {/* Attack VFX */}
      <AnimatePresence>
        {playerStatus === 'attack' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0, x: 50 }}
            animate={{ opacity: 1, scale: 2, x: 150 }}
            exit={{ opacity: 0, scale: 0 }}
            className="absolute z-20 text-yellow-400"
          >
            💥
          </motion.div>
        )}
        {monsterStatus === 'attack' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0, x: -50 }}
            animate={{ opacity: 1, scale: 2, x: -150 }}
            exit={{ opacity: 0, scale: 0 }}
            className="absolute z-20 text-red-500"
          >
            ⚡
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ProgressBar = ({ current, total }: { current: number; total: number }) => (
  <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden mb-4 border border-gray-100 flex">
    {[...Array(total)].map((_, i) => (
      <div 
        key={i} 
        className={`flex-1 h-full border-r border-white last:border-r-0 transition-colors duration-500 ${i < current ? 'bg-orange-500' : 'bg-gray-200'}`} 
      />
    ))}
  </div>
);

const FeedbackOverlay = ({ type, text }: { type: 'correct' | 'wrong', text: string }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.5, y: 20 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.8, y: -20 }}
    className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
  >
    <div className={`px-10 py-6 rounded-3xl shadow-2xl flex flex-col items-center gap-3 ${type === 'correct' ? 'bg-green-600' : 'bg-red-600'} text-white`}>
      {type === 'correct' ? <CheckCircle2 size={72} /> : <XCircle size={72} />}
      <h2 className="text-4xl font-black uppercase tracking-tighter">{text}</h2>
    </div>
  </motion.div>
);

export default function App() {
  const [status, setStatus] = useState<GameStatus>('start');
  const [currentLevel, setCurrentLevel] = useState(1);
  const [currentStep, setCurrentStep] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(0);
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'wrong', text: string } | null>(null);
  const [writingInput, setWritingInput] = useState('');
  const [recognizing, setRecognizing] = useState(false);
  const [transcription, setTranscription] = useState('');
  
  // Battle state
  const [playerStatus, setPlayerStatus] = useState<'idle' | 'attack' | 'hit'>('idle');
  const [monsterStatus, setMonsterStatus] = useState<'idle' | 'attack' | 'hit'>('idle');

  const currentQuestions = LEVEL_DATA[currentLevel] || [];
  const activeQuestion = currentQuestions[currentStep];

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  };

  const startRecognition = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Speech Recognition not supported. Please type.");
      return;
    }
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onstart = () => setRecognizing(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setTranscription(transcript);
      setWritingInput(transcript);
    };
    recognition.onend = () => setRecognizing(false);
    recognition.start();
  };

  const processAnswer = (isCorrect: boolean, feedbackText?: string) => {
    if (isCorrect) {
      // Trigger Attack Animation
      setPlayerStatus('attack');
      setMonsterStatus('hit');
      setTimeout(() => {
        setPlayerStatus('idle');
        setMonsterStatus('idle');
      }, 500);

      const points = 100 + (combo >= 2 ? 50 : 0);
      setScore(s => s + points);
      setCombo(c => c + 1);
      setFeedback({ type: 'correct', text: feedbackText || (combo >= 2 ? 'Mastery! +150' : 'Correct! +100') });
      
      setTimeout(() => {
        setFeedback(null);
        if (currentStep + 1 < currentQuestions.length) {
          setCurrentStep(s => s + 1);
        } else {
          setStatus('level-up');
        }
      }, 1200);
    } else {
      // Trigger Damaged Animation
      setMonsterStatus('attack');
      setPlayerStatus('hit');
      setTimeout(() => {
        setMonsterStatus('idle');
        setPlayerStatus('idle');
      }, 500);

      const newLives = lives - 1;
      setLives(newLives);
      setCombo(0);
      setFeedback({ type: 'wrong', text: 'Error! -1 Life' });
      
      setTimeout(() => {
        setFeedback(null);
        if (newLives <= 0) setStatus('gameOver');
      }, 1200);
    }
  };

  const selectModule = (id: number) => {
    setCurrentLevel(id);
    setCurrentStep(0);
    setWritingInput('');
    setTranscription('');
    setStatus('playing');
  };

  const resetGame = () => {
    setScore(0);
    setLives(3);
    setCombo(0);
    setStatus('start');
  };

  const renderLevelContent = () => {
    if (!activeQuestion) return null;

    if (['vocab', 'reading', 'listening'].includes(activeQuestion.type)) {
      return (
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-3xl shadow-xl space-y-4 border-2 border-orange-50">
            {activeQuestion.type === 'reading' && (
              <div className="bg-orange-50/50 p-6 rounded-2xl border-l-8 border-orange-400 font-serif leading-relaxed text-lg text-gray-700 italic mb-6">
                "{activeQuestion.text}"
              </div>
            )}
            {activeQuestion.type === 'listening' && (
              <button 
                onClick={() => speak(activeQuestion.audioText || '')}
                className="flex items-center gap-3 bg-orange-500 text-white px-6 py-4 rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-lg group"
              >
                <Volume2 className="animate-pulse" />
                <span className="font-bold text-lg">Hear Instruction</span>
              </button>
            )}
            <h3 className="text-2xl font-black text-gray-800 leading-tight">{activeQuestion.instruction}</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeQuestion.options?.map((option, idx) => (
              <motion.button
                key={idx}
                whileHover={{ y: -4, shadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }}
                whileTap={{ scale: 0.98 }}
                onClick={() => processAnswer(option === activeQuestion.answer)}
                className="p-6 bg-white border-4 border-gray-100 rounded-[2rem] text-left hover:border-orange-400 transition-all font-bold text-gray-700 flex items-center justify-between group"
              >
                <span className="text-lg">{option}</span>
                <div className="w-8 h-8 rounded-full border-4 border-gray-100 group-hover:border-orange-400 group-hover:bg-orange-50 transition-all shrink-0 ml-4" />
              </motion.button>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="bg-white p-8 rounded-3xl shadow-xl border-2 border-orange-50">
          <h3 className="text-2xl font-black text-gray-800 mb-6">{activeQuestion.instruction}</h3>
          <textarea 
            value={writingInput}
            onChange={(e) => setWritingInput(e.target.value)}
            placeholder="Express your thoughts here..."
            className="w-full h-48 p-6 rounded-2xl bg-gray-50 border-2 border-transparent focus:bg-white focus:border-orange-400 focus:outline-none transition-all resize-none text-lg font-medium"
          />
          {activeQuestion.type === 'speaking' && (
            <div className="mt-6 flex items-center gap-4">
              <button 
                onClick={startRecognition}
                className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-lg transition-all shadow-md ${recognizing ? 'bg-red-500 text-white animate-pulse' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
              >
                <Mic size={24} />
                {recognizing ? 'Recording...' : 'Voice Record'}
              </button>
              {transcription && <p className="text-sm font-bold text-blue-500 bg-blue-50 px-4 py-2 rounded-lg">Transcribed: {transcription}</p>}
            </div>
          )}
        </div>
        
        <button
          onClick={() => {
            const words = writingInput.trim().split(/\s+/).filter(w => w.length > 0).length;
            if (words >= 10) {
              processAnswer(true, 'Impressive Sentence!');
            } else {
              alert('IELTS expects at least 10 words for this challenge! Keep writing.');
            }
          }}
          className="w-full py-6 bg-gray-900 text-white rounded-[2rem] font-black text-2xl shadow-2xl hover:translate-y-[-2px] hover:bg-black active:translate-y-[4px] transition-all flex items-center justify-center gap-3 group"
        >
          Submit Answer <ChevronRight className="group-hover:translate-x-2 transition-transform" />
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#FDFCF8] text-gray-900 selection:bg-orange-200 overflow-x-hidden">
      <AnimatePresence>
        {feedback && <FeedbackOverlay type={feedback.type} text={feedback.text} />}
      </AnimatePresence>

      {/* --- Start Screen --- */}
      {status === 'start' && (
        <div className="min-h-screen flex items-center justify-center p-8 bg-[radial-gradient(circle_at_50%_0%,_#fed7aa_0%,_#fdfcf8_70%)]">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-xl w-full text-center space-y-10">
            <div className="inline-block p-6 bg-orange-500 text-white rounded-[3rem] shadow-2xl rotate-[-4deg] animate-float relative">
              <Trophy size={84} />
              <div className="absolute -top-2 -right-2 bg-yellow-400 text-xs font-black p-2 rounded-full border-4 border-white text-gray-900">NEW</div>
            </div>
            <div className="space-y-2">
              <h1 className="text-8xl font-black tracking-tight leading-[0.8] uppercase flex flex-col italic">
                <span>IELTS</span>
                <span className="text-orange-500">ADVENTURE</span>
              </h1>
              <p className="text-gray-500 text-xl font-bold max-w-sm mx-auto">Escape the mundane. Transform your English through a heroic saga of tests.</p>
            </div>
            <button 
              onClick={() => setStatus('selection')}
              className="w-full py-8 bg-gray-900 text-white rounded-[2.5rem] font-black text-3xl shadow-[0_15px_0_0_rgba(0,0,0,0.2)] hover:translate-y-[2px] hover:shadow-[0_13px_0_0_rgba(0,0,0,0.2)] active:translate-y-[8px] active:shadow-[0_7px_0_0_rgba(0,0,0,0.2)] transition-all flex items-center justify-center gap-4"
            >
              <MapIcon size={32} /> ENTER MAP
            </button>
          </motion.div>
        </div>
      )}

      {/* --- Module Selection --- */}
      {status === 'selection' && (
        <div className="min-h-screen p-8 max-w-4xl mx-auto space-y-12 flex flex-col justify-center">
          <div className="text-center space-y-2">
            <h2 className="text-5xl font-black tracking-tighter uppercase italic">Select Your <span className="text-orange-500">Trial</span></h2>
            <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">Every skill conquered brings you closer to the trophy</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {LEVEL_CONFIG.map((level) => (
              <motion.button
                key={level.id}
                whileHover={{ scale: 1.05, y: -8 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => selectModule(level.id)}
                className="p-8 bg-white border-4 border-gray-100 rounded-[2.5rem] text-left hover:border-orange-400 hover:shadow-2xl transition-all group flex flex-col justify-between h-64 relative overflow-hidden"
              >
                <div className={`absolute top-0 right-0 p-12 translate-x-1/3 -translate-y-1/3 rounded-full opacity-10 ${level.color}`} />
                <div className={`w-16 h-16 ${level.color} text-white rounded-2xl flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform`}>
                  <level.icon size={32} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-gray-900 uppercase leading-none">{level.title}</h3>
                  <p className="text-gray-400 text-sm font-bold mt-2 uppercase tracking-wide">{level.desc}</p>
                </div>
              </motion.button>
            ))}
          </div>
          <button onClick={() => setStatus('start')} className="mx-auto text-gray-400 font-black flex items-center gap-2 hover:text-black transition-colors uppercase tracking-widest text-xs">
            <RotateCcw size={14} /> Back to Title
          </button>
        </div>
      )}

      {/* --- Playing --- */}
      {status === 'playing' && (
        <div className="max-w-3xl mx-auto p-6 md:p-12 space-y-8">
          <div className="flex items-center justify-between sticky top-0 bg-[#FDFCF8]/90 backdrop-blur-lg z-20 py-6 border-b-4 border-gray-100">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                {[...Array(3)].map((_, i) => (
                  <motion.div key={i} animate={{ scale: i < lives ? 1 : 0.8, opacity: i < lives ? 1 : 0.2 }}>
                    <Heart className={i < lives ? "fill-red-500 text-red-500" : "text-gray-200"} size={32} />
                  </motion.div>
                ))}
              </div>
              <div className="flex items-center gap-2 bg-yellow-100 px-4 py-2 rounded-xl text-yellow-700 font-black shadow-inner">
                <Star className="fill-yellow-500 text-yellow-500" size={20} />
                <span className="text-2xl tracking-tighter">{score}</span>
              </div>
            </div>

            <div className="text-right flex flex-col items-end">
              <button 
                onClick={() => setStatus('selection')} 
                className="text-[10px] font-black uppercase tracking-widest bg-gray-100 px-3 py-1 rounded-full text-gray-500 hover:bg-orange-500 hover:text-white transition-all mb-2"
              >
                Change Trial
              </button>
              <h2 className="text-2xl font-black text-gray-900 uppercase italic leading-none">{LEVEL_CONFIG[currentLevel-1].title}</h2>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Question {currentStep + 1} of {currentQuestions.length}</span>
            </div>
          </div>

          <motion.div key={`${currentLevel}-${currentStep}`} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }}>
            <BattleArena 
              playerStatus={playerStatus} 
              monsterStatus={monsterStatus} 
              monsterType={currentLevel}
            />
            <ProgressBar current={currentStep} total={currentQuestions.length} />
            {renderLevelContent()}
          </motion.div>
        </div>
      )}

      {/* --- Level Up / Success --- */}
      {status === 'level-up' && (
        <div className="min-h-screen flex items-center justify-center p-8 bg-green-50">
          <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} className="max-w-md w-full bg-white p-10 rounded-[3rem] shadow-2xl text-center space-y-8">
            <div className="w-32 h-32 bg-green-500 text-white rounded-[2rem] flex items-center justify-center mx-auto rotate-6 shadow-xl">
              <Award size={64} />
            </div>
            <div className="space-y-2">
              <h2 className="text-5xl font-black uppercase tracking-tighter italic">Trial Won!</h2>
              <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">Level {currentLevel} Conquered</p>
            </div>
            
            <div className="bg-orange-50 p-6 rounded-3xl text-orange-700">
              <span className="text-xs font-black uppercase tracking-widest opacity-60">Current Rank</span>
              <div className="text-4xl font-black mt-1">Intermediate Knight</div>
            </div>

            <button 
              onClick={() => setStatus('selection')}
              className="w-full py-6 bg-gray-900 text-white rounded-[2rem] font-black text-2xl hover:bg-black transition-all shadow-xl"
            >
              CHOOSE NEW TRIAL
            </button>
          </motion.div>
        </div>
      )}

      {/* --- Rest of result screens (GameOver, Win) remain similar but with updated styling --- */}
      {status === 'gameOver' && (
        <div className="min-h-screen flex items-center justify-center p-8 bg-red-50">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full bg-white p-10 rounded-[3rem] shadow-2xl text-center space-y-8">
            <XCircle size={96} className="text-red-500 mx-auto" />
            <h2 className="text-5xl font-black uppercase tracking-tighter italic">Defeated</h2>
            <div className="space-y-2">
              <span className="text-xs font-black uppercase tracking-widest text-gray-400">Survival Report</span>
              <div className="flex justify-around bg-gray-50 p-8 rounded-[2rem]">
                <div><span className="block text-4xl font-black tracking-tighter">{score}</span><span className="text-[10px] uppercase font-black opacity-30">Score</span></div>
                <div><span className="block text-4xl font-black tracking-tighter">{currentLevel}</span><span className="text-[10px] uppercase font-black opacity-30">Trial</span></div>
              </div>
            </div>
            <button onClick={resetGame} className="w-full py-6 bg-red-600 text-white rounded-[2rem] font-black text-2xl hover:bg-red-700 transition-all shadow-lg">RETRY QUEST</button>
          </motion.div>
        </div>
      )}
    </div>
  );
}

