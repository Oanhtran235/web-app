import React, { useState, useEffect } from 'react';
import { User, Question, QuestionType, Attempt, MedalType, Certificate } from '../types';
import { db } from '../services/db';
import { Check, X, Award, FileText } from 'lucide-react';

interface QuizProps {
  user: User;
  onUpdateUser: (u: User) => void;
}

export const Quiz: React.FC<QuizProps> = ({ user, onUpdateUser }) => {
  const [step, setStep] = useState<'SETUP' | 'TAKING' | 'RESULT'>('SETUP');
  const [config, setConfig] = useState({
    chapters: [] as string[],
    types: [] as QuestionType[],
    count: 10
  });
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [result, setResult] = useState<{ score: number, maxScore: number, detail: any[] } | null>(null);

  const allQuestions = db.questions.getAll();

  const handleStart = () => {
    let filtered = allQuestions.filter(q => 
      (config.chapters.length === 0 || config.chapters.includes(q.chapter)) &&
      (config.types.length === 0 || config.types.includes(q.type))
    );

    // Randomize
    filtered = filtered.sort(() => 0.5 - Math.random()).slice(0, config.count);
    setQuestions(filtered);
    setAnswers({});
    setStep('TAKING');
  };

  const handleSubmit = () => {
    let score = 0;
    let maxScore = 0;
    const details: any[] = [];

    questions.forEach(q => {
      let qScore = 0;
      let qMax = 0;
      const uAns = answers[q.id];

      if (q.type === QuestionType.MCQ) {
        qMax = 10;
        if (uAns === q.correctOption) qScore = 10;
      } else if (q.type === QuestionType.TRUE_FALSE) {
        // 4 sub items, 2.5 points each
        qMax = 10;
        if (q.tfItems && uAns) {
          q.tfItems.forEach((item, idx) => {
            if (uAns[idx] === item.isCorrect) qScore += 2.5;
          });
        }
      } else if (q.type === QuestionType.SHORT_ANSWER) {
        qMax = 10;
        if (uAns && q.correctAnswerText && uAns.trim().toLowerCase() === q.correctAnswerText.trim().toLowerCase()) {
          qScore = 10;
        }
      }

      score += qScore;
      maxScore += qMax;
      details.push({ q, uAns, qScore, qMax });
    });

    const finalScore = score;
    setResult({ score: finalScore, maxScore, detail: details });
    
    // Update User
    const newAttempt: Attempt = {
      id: crypto.randomUUID(),
      userId: user.id,
      score: finalScore,
      maxScore,
      date: new Date().toISOString(),
      details: `Thi ${questions.length} câu`
    };
    db.attempts.save([...db.attempts.getAll(), newAttempt]);

    // Update User Stats & Medals
    const newUser = { ...user, totalScore: user.totalScore + finalScore };
    
    // Check Medals logic (simple accumulation thresholds for demo)
    if (newUser.totalScore > 100 && !newUser.medals.includes(MedalType.BRONZE)) newUser.medals.push(MedalType.BRONZE);
    if (newUser.totalScore > 500 && !newUser.medals.includes(MedalType.SILVER)) newUser.medals.push(MedalType.SILVER);
    if (newUser.totalScore > 1000 && !newUser.medals.includes(MedalType.GOLD)) newUser.medals.push(MedalType.GOLD);
    if (newUser.totalScore > 2000 && !newUser.medals.includes(MedalType.DIAMOND)) newUser.medals.push(MedalType.DIAMOND);

    // Generate Certificate if passed a threshold (e.g. perfect score on a decent length test)
    if (finalScore === maxScore && maxScore >= 30) {
        const cert: Certificate = {
            id: crypto.randomUUID(),
            level: `Thành thạo ${config.chapters.join('+') || 'Tổng hợp'}`,
            date: new Date().toISOString()
        };
        newUser.certificates.push(cert);
    }

    db.users.update(newUser);
    onUpdateUser(newUser);
    setStep('RESULT');
  };

  const toggleConfig = (field: 'chapters' | 'types', value: string) => {
    setConfig(prev => {
      const list = prev[field] as string[];
      if (list.includes(value)) return { ...prev, [field]: list.filter(x => x !== value) };
      return { ...prev, [field]: [...list, value] };
    });
  };

  // Renders for question types
  const renderQuestion = (q: Question, index: number, isResult: boolean = false) => {
    const userAns = answers[q.id];
    
    return (
      <div key={q.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
        <div className="flex justify-between items-start mb-4">
          <h4 className="font-bold text-lg text-gray-800">Câu {index + 1}: <span className="font-normal">{q.content}</span></h4>
          {isResult && (
             <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                 result?.detail[index].qScore === result?.detail[index].qMax ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
             }`}>
                {result?.detail[index].qScore} / {result?.detail[index].qMax} đ
             </span>
          )}
        </div>

        {q.type === QuestionType.MCQ && q.options && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {q.options.map((opt, i) => {
                const isSelected = userAns === i;
                const isCorrect = isResult && q.correctOption === i;
                const isWrong = isResult && isSelected && q.correctOption !== i;
                
                let btnClass = "border p-3 rounded-lg text-left transition-all ";
                if (isResult) {
                    if (isCorrect) btnClass += "bg-green-50 border-green-500 text-green-700";
                    else if (isWrong) btnClass += "bg-red-50 border-red-500 text-red-700";
                    else btnClass += "border-gray-200 opacity-60";
                } else {
                    btnClass += isSelected ? "bg-blue-50 border-primary text-primary" : "border-gray-200 hover:bg-gray-50";
                }

                return (
                  <button 
                    key={i} 
                    disabled={isResult}
                    onClick={() => setAnswers({...answers, [q.id]: i})}
                    className={btnClass}
                  >
                    <span className="font-bold mr-2">{String.fromCharCode(65 + i)}.</span> {opt}
                  </button>
                );
            })}
          </div>
        )}

        {q.type === QuestionType.TRUE_FALSE && q.tfItems && (
           <div className="overflow-x-auto">
             <table className="min-w-full border rounded-lg">
                <thead>
                    <tr className="bg-gray-50 text-left text-xs uppercase font-semibold text-gray-600">
                        <th className="px-4 py-2">Mệnh đề</th>
                        <th className="px-4 py-2 w-20 text-center">Đúng</th>
                        <th className="px-4 py-2 w-20 text-center">Sai</th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {q.tfItems.map((item, i) => {
                        const currentVal = userAns ? userAns[i] : undefined; // true/false/undefined
                        
                        return (
                            <tr key={i} className={isResult ? (item.isCorrect === currentVal ? 'bg-green-50/50' : 'bg-red-50/50') : ''}>
                                <td className="px-4 py-3">{item.text}</td>
                                <td className="px-4 py-3 text-center">
                                    <input 
                                        type="radio" 
                                        name={`${q.id}_${i}`} 
                                        disabled={isResult}
                                        checked={currentVal === true}
                                        onChange={() => {
                                            const newAns = userAns ? [...userAns] : [undefined, undefined, undefined, undefined];
                                            newAns[i] = true;
                                            setAnswers({...answers, [q.id]: newAns});
                                        }}
                                        className="w-4 h-4 text-primary"
                                    />
                                </td>
                                <td className="px-4 py-3 text-center">
                                    <input 
                                        type="radio" 
                                        name={`${q.id}_${i}`} 
                                        disabled={isResult}
                                        checked={currentVal === false}
                                        onChange={() => {
                                            const newAns = userAns ? [...userAns] : [undefined, undefined, undefined, undefined];
                                            newAns[i] = false;
                                            setAnswers({...answers, [q.id]: newAns});
                                        }}
                                        className="w-4 h-4 text-primary"
                                    />
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
             </table>
           </div>
        )}

        {q.type === QuestionType.SHORT_ANSWER && (
            <div>
                <input 
                    type="text"
                    disabled={isResult}
                    placeholder="Nhập câu trả lời của bạn..."
                    className={`w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-primary ${
                        isResult 
                         ? (userAns?.toLowerCase().trim() === q.correctAnswerText?.toLowerCase().trim() ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50')
                         : 'border-gray-300'
                    }`}
                    value={userAns || ''}
                    onChange={e => setAnswers({...answers, [q.id]: e.target.value})}
                />
                {isResult && (
                    <p className="mt-2 text-sm text-gray-600">Đáp án đúng: <span className="font-bold">{q.correctAnswerText}</span></p>
                )}
            </div>
        )}
      </div>
    );
  };

  if (step === 'SETUP') {
    return (
      <div className="max-w-3xl mx-auto p-8">
        <h1 className="text-3xl font-bold mb-8 text-primary">Cấu hình bài kiểm tra</h1>
        
        <div className="bg-white p-6 rounded-xl shadow-lg space-y-6">
          <div>
            <label className="block text-sm font-semibold mb-2">Chọn Chương (Để trống để chọn tất cả)</label>
            <div className="flex space-x-4">
              {['CH1', 'CH2', 'CH3'].map(ch => (
                <button
                  key={ch}
                  onClick={() => toggleConfig('chapters', ch)}
                  className={`px-4 py-2 rounded-lg border transition-colors ${
                    config.chapters.includes(ch) ? 'bg-primary text-white border-primary' : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}
                >
                  {ch === 'CH1' ? 'Chương 1: Hàm số' : ch === 'CH2' ? 'Chương 2: Không gian' : 'Chương 3: Thống kê'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Loại câu hỏi</label>
            <div className="flex space-x-4">
              {[QuestionType.MCQ, QuestionType.TRUE_FALSE, QuestionType.SHORT_ANSWER].map(t => (
                <button
                    key={t}
                    onClick={() => toggleConfig('types', t)}
                    className={`px-4 py-2 rounded-lg border transition-colors ${
                        config.types.includes(t) ? 'bg-primary text-white border-primary' : 'bg-gray-50 border-gray-200 text-gray-600'
                    }`}
                >
                    {t === QuestionType.MCQ ? 'Trắc nghiệm' : t === QuestionType.TRUE_FALSE ? 'Đúng/Sai' : 'Trả lời ngắn'}
                </button>
              ))}
            </div>
          </div>

          <div>
             <label className="block text-sm font-semibold mb-2">Số lượng câu hỏi</label>
             <input 
                type="number"
                min="1"
                max={allQuestions.length}
                value={config.count}
                onChange={(e) => setConfig({...config, count: parseInt(e.target.value)})}
                className="w-full border border-gray-300 rounded-lg p-2"
             />
          </div>

          <button 
            onClick={handleStart}
            className="w-full bg-primary hover:bg-secondary text-white font-bold py-3 rounded-lg shadow-lg"
          >
            Bắt đầu làm bài
          </button>
        </div>
      </div>
    );
  }

  if (step === 'RESULT' && result) {
      return (
        <div className="max-w-4xl mx-auto p-8">
            <div className="bg-white p-8 rounded-2xl shadow-xl text-center mb-8 border-t-8 border-primary">
                <h2 className="text-3xl font-bold text-gray-800 mb-2">Kết quả bài thi</h2>
                <div className="text-6xl font-black text-primary mb-4">
                    {result.score} <span className="text-2xl text-gray-400 font-medium">/ {result.maxScore}</span>
                </div>
                <div className="flex justify-center space-x-4">
                    <button onClick={() => setStep('SETUP')} className="px-6 py-2 bg-gray-100 rounded-lg font-medium hover:bg-gray-200">Làm lại bài khác</button>
                </div>
            </div>

            <div className="space-y-6">
                <h3 className="text-xl font-bold text-gray-700">Chi tiết bài làm</h3>
                {questions.map((q, i) => renderQuestion(q, i, true))}
            </div>
        </div>
      )
  }

  return (
    <div className="max-w-4xl mx-auto p-8 pb-32">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Đang làm bài...</h2>
            <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-mono font-bold">
                {Object.keys(answers).length}/{questions.length} Đã chọn
            </div>
        </div>
        
        {questions.map((q, i) => renderQuestion(q, i, false))}

        <div className="fixed bottom-0 left-64 right-0 p-6 bg-white border-t border-gray-200 shadow-lg flex justify-end">
            <button 
                onClick={handleSubmit}
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg shadow-lg flex items-center space-x-2"
            >
                <Check size={20} />
                <span>Nộp bài</span>
            </button>
        </div>
    </div>
  );
};
