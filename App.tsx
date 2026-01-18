
import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChevronRight, 
  ChevronLeft, 
  BookOpen, 
  GraduationCap, 
  Clock, 
  User, 
  CheckCircle2,
  CalendarDays,
  Sparkles,
  MessageCircle,
  X
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { AppStep, AppState, Level, CourseType, TimePreference } from './types.ts';
import { LEVELS, LANGUAGES, TIME_SLOTS, BASE_PRICE, EXAM_PRICE, WEEKS_PER_MONTH } from './constants.tsx';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.Level);
  const [data, setData] = useState<AppState>({
    level: null,
    courseType: 'general',
    hoursPerWeek: 4,
    language: null,
    name: '',
    timePreference: 'morning',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [isAiThinking, setIsAiThinking] = useState(false);

  useEffect(() => {
    const telegram = (window as any).Telegram;
    if (telegram?.WebApp) {
      telegram.WebApp.ready();
      telegram.WebApp.expand();
      telegram.WebApp.setHeaderColor('#ffffff');
      telegram.WebApp.enableClosingConfirmation();
    }
  }, []);

  const totalPrice = useMemo(() => {
    const rate = data.courseType === 'general' ? BASE_PRICE : EXAM_PRICE;
    return data.hoursPerWeek * WEEKS_PER_MONTH * rate;
  }, [data.courseType, data.hoursPerWeek]);

  const handleNext = () => setStep(prev => Math.min(prev + 1, AppStep.Success));
  const handleBack = () => setStep(prev => Math.max(prev - 1, AppStep.Level));

  const askAssistant = async (prompt: string) => {
    setIsAiThinking(true);
    setAiResponse("");
    try {
      const ai = new GoogleGenAI({ apiKey: (process as any).env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          systemInstruction: "Ты — консультант языковой школы IBS Leipzig. Твоя задача — помогать студентам выбрать уровень немецкого языка и рассказывать о преимуществах школы. Отвечай кратко, профессионально и дружелюбно на русском языке. Школа находится в Лейпциге, предлагает курсы от A1 до C2."
        }
      });
      setAiResponse(response.text || "Извините, я не смог сформулировать ответ.");
    } catch (error) {
      setAiResponse("Произошла ошибка при связи с ИИ. Попробуйте позже.");
    } finally {
      setIsAiThinking(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const result = { ...data, totalPrice, submittedAt: new Date().toISOString() };

    const telegram = (window as any).Telegram;
    if (telegram?.WebApp) {
      try {
        telegram.WebApp.sendData(JSON.stringify(result));
      } catch (e) { console.error('TG Send Error', e); }
    }

    await new Promise(resolve => setTimeout(resolve, 1000));
    setStep(AppStep.Success);
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Progress Bar */}
      {step !== AppStep.Success && (
        <div className="w-full h-1.5 bg-slate-100 sticky top-0 z-50 overflow-hidden">
          <div 
            className="h-full bg-emerald-500 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(16,185,129,0.5)]"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>
      )}

      <main className="flex-1 flex flex-col p-6 max-w-lg mx-auto w-full relative">
        
        {/* Header */}
        {step !== AppStep.Success && (
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-1">IBS LEIPZIG</p>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">
                {step === AppStep.Level && "Ваш уровень"}
                {step === AppStep.Type && "Программа"}
                {step === AppStep.Intensity && "Интенсивность"}
                {step === AppStep.Language && "Консультация"}
                {step === AppStep.Contact && "Завершение"}
              </h1>
            </div>
            <button 
              onClick={() => {
                setIsAiOpen(true);
                if (!aiResponse) askAssistant("Привет! Расскажи коротко, как выбрать уровень?");
              }}
              className="p-3 bg-emerald-50 text-emerald-600 rounded-full hover:bg-emerald-100 transition-colors shadow-sm active:scale-90"
            >
              <Sparkles size={20} />
            </button>
          </div>
        )}

        {/* Wizard Steps */}
        <div className="flex-1 step-enter">
          
          {step === AppStep.Level && (
            <div className="grid grid-cols-2 gap-3">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => { setData({ ...data, level: lvl as Level }); handleNext(); }}
                  className={`relative py-10 rounded-3xl border-2 transition-all group overflow-hidden
                    ${data.level === lvl 
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-xl shadow-emerald-100' 
                      : 'border-slate-100 hover:border-slate-200 text-slate-400'}`}
                >
                  <span className="text-4xl font-black relative z-10">{lvl}</span>
                  <div className={`absolute bottom-0 left-0 w-full h-1 transition-all ${data.level === lvl ? 'bg-emerald-500' : 'bg-transparent'}`} />
                </button>
              ))}
              <div className="col-span-2 mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-xs text-slate-500 leading-relaxed">
                  Не уверены? <span className="text-emerald-600 font-bold cursor-pointer" onClick={() => setIsAiOpen(true)}>Спросите нашего ИИ-ассистента</span> о разнице между уровнями.
                </p>
              </div>
            </div>
          )}

          {step === AppStep.Type && (
            <div className="space-y-4">
              <button
                onClick={() => { setData({ ...data, courseType: 'general' }); handleNext(); }}
                className={`w-full p-6 rounded-3xl border-2 transition-all flex items-center space-x-4
                  ${data.courseType === 'general' ? 'border-emerald-500 bg-emerald-50 shadow-lg' : 'border-slate-100'}`}
              >
                <div className={`p-4 rounded-2xl ${data.courseType === 'general' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  <BookOpen size={28} />
                </div>
                <div className="text-left flex-1">
                  <h3 className="font-bold text-lg">Общий курс</h3>
                  <p className="text-sm text-slate-500">Грамматика и разговорная практика</p>
                </div>
                <ChevronRight size={20} className="text-slate-300" />
              </button>
              <button
                onClick={() => { setData({ ...data, courseType: 'exam' }); handleNext(); }}
                className={`w-full p-6 rounded-3xl border-2 transition-all flex items-center space-x-4
                  ${data.courseType === 'exam' ? 'border-emerald-500 bg-emerald-50 shadow-lg' : 'border-slate-100'}`}
              >
                <div className={`p-4 rounded-2xl ${data.courseType === 'exam' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  <GraduationCap size={28} />
                </div>
                <div className="text-left flex-1">
                  <h3 className="font-bold text-lg">Экзаменационный</h3>
                  <p className="text-sm text-slate-500">Подготовка к TestDaF / Telc</p>
                </div>
                <ChevronRight size={20} className="text-slate-300" />
              </button>
            </div>
          )}

          {step === AppStep.Intensity && (
            <div className="space-y-10 py-2">
              <div className="bg-emerald-600 p-8 rounded-[40px] text-white shadow-2xl shadow-emerald-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
                <p className="text-emerald-100 text-sm font-medium mb-1 uppercase tracking-widest">Итого в месяц</p>
                <div className="text-6xl font-black mb-6">{totalPrice}€</div>
                <div className="grid grid-cols-2 gap-4 text-xs font-bold border-t border-emerald-400/30 pt-4 opacity-80 uppercase">
                  <div>{data.hoursPerWeek} ч/неделю</div>
                  <div className="text-right">{data.courseType === 'general' ? BASE_PRICE : EXAM_PRICE}€/час</div>
                </div>
              </div>

              <div className="space-y-8 px-2">
                <div className="flex justify-between items-end">
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Clock size={16} />
                    <span className="text-xs font-bold uppercase">Нагрузка</span>
                  </div>
                  <span className="text-4xl font-black text-emerald-600">{data.hoursPerWeek}</span>
                </div>
                <input
                  type="range" min="2" max="20" step="1"
                  value={data.hoursPerWeek}
                  onChange={(e) => setData({ ...data, hoursPerWeek: parseInt(e.target.value) })}
                  className="w-full h-3 bg-slate-100 rounded-full appearance-none cursor-pointer accent-emerald-500"
                />
                <div className="flex justify-between text-[10px] font-black text-slate-300 uppercase tracking-tighter">
                  <span className={data.hoursPerWeek === 2 ? 'text-emerald-500' : ''}>Минимум</span>
                  <span className={data.hoursPerWeek === 10 ? 'text-emerald-500 font-bold' : ''}>Оптимально (10ч)</span>
                  <span className={data.hoursPerWeek === 20 ? 'text-emerald-500' : ''}>Интенсив</span>
                </div>
              </div>
            </div>
          )}

          {step === AppStep.Language && (
            <div className="grid grid-cols-2 gap-3">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => { setData({ ...data, language: lang.code }); handleNext(); }}
                  className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center space-y-3
                    ${data.language === lang.code ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-lg' : 'border-slate-100'}`}
                >
                  <span className="text-4xl filter grayscale-[0.5] group-hover:grayscale-0">{lang.flag}</span>
                  <span className="font-bold text-sm tracking-tight">{lang.name}</span>
                </button>
              ))}
            </div>
          )}

          {step === AppStep.Contact && (
            <div className="space-y-6">
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Ваш выбор</p>
                <div className="space-y-3">
                  <div className="flex justify-between font-bold text-sm">
                    <span className="text-slate-400">Уровень & Тип:</span>
                    <span className="text-slate-700 uppercase">{data.level} • {data.courseType}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm">
                    <span className="text-slate-400">Часы:</span>
                    <span className="text-slate-700">{data.hoursPerWeek} ч/нед</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Ваше имя</label>
                <input
                  type="text" placeholder="Александр"
                  value={data.name}
                  onChange={(e) => setData({ ...data, name: e.target.value })}
                  className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-[24px] focus:border-emerald-500 focus:outline-none transition-all font-bold"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Удобное время</label>
                <div className="grid grid-cols-1 gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot.value}
                      onClick={() => setData({ ...data, timePreference: slot.value as TimePreference })}
                      className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all
                        ${data.timePreference === slot.value ? 'border-emerald-500 bg-emerald-50' : 'border-slate-100'}`}
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-xl">{slot.icon}</span>
                        <span className="font-bold text-sm">{slot.label}</span>
                      </div>
                      {data.timePreference === slot.value && <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center"><CheckCircle2 size={12} className="text-white" /></div>}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === AppStep.Success && (
            <div className="flex flex-col items-center justify-center text-center space-y-8 pt-10">
              <div className="relative">
                <div className="absolute inset-0 bg-emerald-500 blur-3xl opacity-20 animate-pulse" />
                <div className="w-28 h-28 bg-emerald-100 text-emerald-600 rounded-[40px] flex items-center justify-center relative rotate-12 shadow-inner">
                  <CheckCircle2 size={64} />
                </div>
              </div>
              <div>
                <h2 className="text-3xl font-black text-slate-800 mb-2">Заявка отправлена!</h2>
                <p className="text-slate-500 text-sm leading-relaxed px-4">
                  Менеджер IBS Leipzig свяжется с вами в течение часа для уточнения деталей.
                </p>
              </div>
              <button
                onClick={() => window.location.reload()}
                className="px-8 py-4 bg-slate-100 rounded-2xl text-slate-500 font-bold text-sm hover:bg-slate-200 transition-colors"
              >
                Вернуться в начало
              </button>
            </div>
          )}
        </div>

        {/* Floating AI Panel */}
        {isAiOpen && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-md rounded-[32px] overflow-hidden shadow-2xl animate-in slide-in-from-bottom-10 duration-500">
              <div className="p-6 bg-emerald-600 text-white flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <Sparkles size={24} />
                  <span className="font-black text-lg tracking-tight">IBS Assistant</span>
                </div>
                <button onClick={() => setIsAiOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>
              <div className="p-8 space-y-6">
                <div className="bg-slate-50 p-6 rounded-2xl min-h-[150px] relative">
                  {isAiThinking ? (
                    <div className="flex items-center space-x-2 text-slate-400 italic">
                      <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  ) : (
                    <p className="text-slate-600 text-sm leading-relaxed font-medium">
                      {aiResponse || "Я готов ответить на любой ваш вопрос о наших курсах или жизни в Лейпциге!"}
                    </p>
                  )}
                </div>
                <div className="flex space-x-2">
                  <input 
                    type="text" 
                    placeholder="Ваш вопрос..." 
                    className="flex-1 p-4 bg-slate-100 rounded-2xl border-none focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-sm"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const val = (e.target as HTMLInputElement).value;
                        if (val) {
                          askAssistant(val);
                          (e.target as HTMLInputElement).value = "";
                        }
                      }
                    }}
                  />
                  <button 
                    onClick={() => {
                      const input = document.querySelector('input[placeholder="Ваш вопрос..."]') as HTMLInputElement;
                      if (input.value) {
                        askAssistant(input.value);
                        input.value = "";
                      }
                    }}
                    className="p-4 bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-200"
                  >
                    <ChevronRight />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        {step !== AppStep.Success && (
          <footer className="mt-8 flex space-x-3 bg-white py-4 safe-area-bottom">
            {step > AppStep.Level && (
              <button
                onClick={handleBack}
                disabled={isSubmitting}
                className="p-5 rounded-[24px] bg-slate-100 text-slate-600 active:scale-95 transition-all"
              >
                <ChevronLeft size={24} />
              </button>
            )}
            
            <button
              onClick={step === AppStep.Contact ? handleSubmit : handleNext}
              disabled={
                isSubmitting ||
                (step === AppStep.Level && !data.level) ||
                (step === AppStep.Language && !data.language) ||
                (step === AppStep.Contact && !data.name)
              }
              className={`flex-1 p-5 rounded-[24px] font-black text-lg flex items-center justify-center space-x-2 transition-all shadow-xl
                ${isSubmitting || ((step === AppStep.Level && !data.level) || (step === AppStep.Language && !data.language))
                  ? 'bg-slate-100 text-slate-300 shadow-none cursor-not-allowed' 
                  : 'bg-emerald-500 text-white shadow-emerald-200 active:scale-[0.98]'}`}
            >
              {isSubmitting ? (
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>{step === AppStep.Contact ? "Записаться" : "Далее"}</span>
                  {step === AppStep.Contact ? <CheckCircle2 size={22} /> : <ChevronRight size={22} />}
                </>
              )}
            </button>
          </footer>
        )}
      </main>
    </div>
  );
};

export default App;
