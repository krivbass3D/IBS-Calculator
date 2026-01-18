
import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChevronRight, 
  ChevronLeft, 
  BookOpen, 
  GraduationCap, 
  Clock, 
  Globe2, 
  User, 
  CheckCircle2,
  CalendarDays
} from 'lucide-react';
import { AppStep, AppState, Level, CourseType, TimePreference } from './types';
import { LEVELS, LANGUAGES, TIME_SLOTS, BASE_PRICE, EXAM_PRICE, WEEKS_PER_MONTH } from './constants';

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

  // Initialize Telegram WebApp
  useEffect(() => {
    // Fix: Cast window to any to access the Telegram WebApp API without TypeScript errors
    const telegram = (window as any).Telegram;
    if (telegram?.WebApp) {
      telegram.WebApp.ready();
      telegram.WebApp.expand();
      telegram.WebApp.setHeaderColor('#ffffff');
    }
  }, []);

  const totalPrice = useMemo(() => {
    const rate = data.courseType === 'general' ? BASE_PRICE : EXAM_PRICE;
    return data.hoursPerWeek * WEEKS_PER_MONTH * rate;
  }, [data.courseType, data.hoursPerWeek]);

  const handleNext = () => setStep(prev => Math.min(prev + 1, AppStep.Success));
  const handleBack = () => setStep(prev => Math.max(prev - 1, AppStep.Level));

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const result = {
      ...data,
      totalPrice,
      submittedAt: new Date().toISOString(),
    };

    console.log('Sending data to Telegram:', result);

    // Mock delay for UX
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Fix: Access Telegram WebApp through any-casting to send data safely to the bot
    const telegram = (window as any).Telegram;
    if (telegram?.WebApp) {
      try {
        telegram.WebApp.sendData(JSON.stringify(result));
      } catch (e) {
        console.error('Failed to send data to Telegram', e);
      }
    }

    setStep(AppStep.Success);
    setIsSubmitting(false);
  };

  const renderProgress = () => {
    if (step === AppStep.Success) return null;
    const progress = ((step) / (AppStep.Contact)) * 100;
    return (
      <div className="w-full h-1 bg-slate-100 sticky top-0 z-50">
        <div 
          className="h-full bg-emerald-500 transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {renderProgress()}

      <main className="flex-1 flex flex-col p-6 max-w-md mx-auto w-full">
        {/* Step Indicator */}
        {step !== AppStep.Success && (
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-xl font-bold text-slate-800">
              {step === AppStep.Level && "Ваш уровень"}
              {step === AppStep.Type && "Тип обучения"}
              {step === AppStep.Intensity && "Интенсивность"}
              {step === AppStep.Language && "Язык консультации"}
              {step === AppStep.Contact && "Контакты"}
            </h1>
            <span className="text-sm font-medium text-slate-400">Шаг {step + 1} / 5</span>
          </div>
        )}

        {/* Step Content */}
        <div className="flex-1 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* STEP 0: Level */}
          {step === AppStep.Level && (
            <div className="grid grid-cols-2 gap-4">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => {
                    setData({ ...data, level: lvl as Level });
                    handleNext();
                  }}
                  className={`py-8 rounded-2xl border-2 transition-all flex flex-col items-center justify-center space-y-2
                    ${data.level === lvl 
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                      : 'border-slate-100 hover:border-slate-200 text-slate-600'}`}
                >
                  <span className="text-3xl font-black">{lvl}</span>
                  <span className="text-xs uppercase tracking-widest font-bold opacity-60">уровень</span>
                </button>
              ))}
            </div>
          )}

          {/* STEP 1: Course Type */}
          {step === AppStep.Type && (
            <div className="space-y-4">
              <button
                onClick={() => setData({ ...data, courseType: 'general' })}
                className={`w-full p-6 rounded-2xl border-2 transition-all flex items-start space-x-4
                  ${data.courseType === 'general' 
                    ? 'border-emerald-500 bg-emerald-50' 
                    : 'border-slate-100 text-slate-600'}`}
              >
                <div className={`p-3 rounded-xl ${data.courseType === 'general' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100'}`}>
                  <BookOpen size={24} />
                </div>
                <div className="text-left">
                  <h3 className="font-bold text-lg">Общий курс</h3>
                  <p className="text-sm text-slate-500">Базовый немецкий для жизни и общения. {BASE_PRICE}€/час.</p>
                </div>
              </button>
              <button
                onClick={() => setData({ ...data, courseType: 'exam' })}
                className={`w-full p-6 rounded-2xl border-2 transition-all flex items-start space-x-4
                  ${data.courseType === 'exam' 
                    ? 'border-emerald-500 bg-emerald-50' 
                    : 'border-slate-100 text-slate-600'}`}
              >
                <div className={`p-3 rounded-xl ${data.courseType === 'exam' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100'}`}>
                  <GraduationCap size={24} />
                </div>
                <div className="text-left">
                  <h3 className="font-bold text-lg">Подготовка к экзаменам</h3>
                  <p className="text-sm text-slate-500">TestDaF, Goethe-Zertifikat, Telc. {EXAM_PRICE}€/час.</p>
                </div>
              </button>
            </div>
          )}

          {/* STEP 2: Intensity */}
          {step === AppStep.Intensity && (
            <div className="space-y-8 py-4">
              <div className="bg-emerald-600 p-8 rounded-3xl text-white shadow-xl shadow-emerald-200">
                <p className="text-emerald-100 text-sm font-medium mb-1">Стоимость в месяц</p>
                <div className="text-5xl font-black mb-4">{totalPrice}€</div>
                <div className="flex justify-between text-emerald-100 text-xs border-t border-emerald-500/30 pt-4">
                  <span>{data.hoursPerWeek} ч/нед</span>
                  <span>{WEEKS_PER_MONTH} недели</span>
                  <span>{data.courseType === 'general' ? BASE_PRICE : EXAM_PRICE}€/ч</span>
                </div>
              </div>

              <div className="space-y-6 px-2">
                <div className="flex justify-between items-center">
                  <label className="text-slate-700 font-bold flex items-center space-x-2">
                    <Clock size={20} className="text-emerald-500" />
                    <span>Часов в неделю:</span>
                  </label>
                  <span className="text-2xl font-black text-emerald-600">{data.hoursPerWeek}</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="20"
                  step="1"
                  value={data.hoursPerWeek}
                  onChange={(e) => setData({ ...data, hoursPerWeek: parseInt(e.target.value) })}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-slate-400 font-medium uppercase tracking-tighter">
                  <span>Минимум (2ч)</span>
                  <span>Максимум (20ч)</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Language */}
          {step === AppStep.Language && (
            <div className="grid grid-cols-2 gap-4">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setData({ ...data, language: lang.code })}
                  className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center space-y-3
                    ${data.language === lang.code 
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                      : 'border-slate-100 text-slate-600'}`}
                >
                  <span className="text-4xl">{lang.flag}</span>
                  <span className="font-bold text-sm">{lang.name}</span>
                </button>
              ))}
            </div>
          )}

          {/* STEP 4: Lead Form */}
          {step === AppStep.Contact && (
            <div className="space-y-8">
              <div className="space-y-2">
                <label className="text-slate-700 font-bold flex items-center space-x-2">
                  <User size={18} className="text-emerald-500" />
                  <span>Ваше имя</span>
                </label>
                <input
                  type="text"
                  placeholder="Введите имя"
                  value={data.name}
                  onChange={(e) => setData({ ...data, name: e.target.value })}
                  className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-emerald-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-3">
                <label className="text-slate-700 font-bold flex items-center space-x-2">
                  <CalendarDays size={18} className="text-emerald-500" />
                  <span>Удобное время для звонка</span>
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot.value}
                      onClick={() => setData({ ...data, timePreference: slot.value as TimePreference })}
                      className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all
                        ${data.timePreference === slot.value 
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                          : 'border-slate-100 text-slate-600'}`}
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-xl">{slot.icon}</span>
                        <span className="font-semibold text-sm">{slot.label}</span>
                      </div>
                      {data.timePreference === slot.value && <CheckCircle2 size={18} />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Success */}
          {step === AppStep.Success && (
            <div className="flex flex-col items-center justify-center text-center space-y-6 pt-12 animate-in zoom-in-95 duration-500">
              <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 size={64} />
              </div>
              <h2 className="text-3xl font-black text-slate-800">Заявка принята!</h2>
              <p className="text-slate-500 max-w-xs mx-auto">
                Спасибо, <strong>{data.name}</strong>! Мы свяжемся с вами в ближайшее время на <strong>{LANGUAGES.find(l => l.code === data.language)?.name}</strong> языке.
              </p>
              <div className="bg-slate-50 p-6 rounded-2xl w-full border border-dashed border-slate-200">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Курс:</span>
                  <span className="font-bold text-slate-700">{data.level} - {data.courseType === 'general' ? 'Общий' : 'Экзамен'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Стоимость:</span>
                  <span className="font-bold text-emerald-600">{totalPrice}€ / мес</span>
                </div>
              </div>
              <button
                onClick={() => window.location.reload()}
                className="text-emerald-600 font-bold text-sm hover:underline"
              >
                Создать новый расчет
              </button>
            </div>
          )}
        </div>

        {/* Navigation Footer */}
        {step !== AppStep.Success && (
          <footer className="mt-8 flex space-x-3 sticky bottom-0 bg-white py-4">
            {step > AppStep.Level && (
              <button
                onClick={handleBack}
                disabled={isSubmitting}
                className="p-4 rounded-2xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
              >
                <ChevronLeft size={24} />
              </button>
            )}
            
            {step === AppStep.Contact ? (
              <button
                onClick={handleSubmit}
                disabled={!data.name || isSubmitting}
                className={`flex-1 p-4 rounded-2xl font-bold flex items-center justify-center space-x-2 transition-all
                  ${!data.name || isSubmitting 
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                    : 'bg-emerald-500 text-white shadow-lg shadow-emerald-200 active:scale-95'}`}
              >
                {isSubmitting ? (
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Записаться на курс</span>
                    <CheckCircle2 size={20} />
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleNext}
                disabled={
                  (step === AppStep.Level && !data.level) ||
                  (step === AppStep.Language && !data.language)
                }
                className={`flex-1 p-4 rounded-2xl font-bold flex items-center justify-center space-x-2 transition-all
                  ${((step === AppStep.Level && !data.level) || (step === AppStep.Language && !data.language))
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-500 text-white shadow-lg shadow-emerald-200 active:scale-95'}`}
              >
                <span>Далее</span>
                <ChevronRight size={20} />
              </button>
            )}
          </footer>
        )}
      </main>
    </div>
  );
};

export default App;
