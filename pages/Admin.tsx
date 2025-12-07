import React, { useState } from 'react';
import { db } from '../services/db';
import { Question, QuestionType, UserRole } from '../types';
import { Trash2, Plus, Upload } from 'lucide-react';

export const Admin = () => {
  const [tab, setTab] = useState<'USERS' | 'QUESTIONS'>('QUESTIONS');
  
  // Question Form State
  const [qForm, setQForm] = useState<Partial<Question>>({
    type: QuestionType.MCQ,
    chapter: 'CH1',
    level: 'EASY',
    content: '',
    options: ['', '', '', ''],
    correctOption: 0,
    tfItems: [
        {text: '', isCorrect: true}, {text: '', isCorrect: true},
        {text: '', isCorrect: true}, {text: '', isCorrect: true}
    ],
    correctAnswerText: ''
  });

  const [refresh, setRefresh] = useState(0); // force update

  const handleAddQuestion = () => {
    if (!qForm.content) return alert("Vui lòng nhập nội dung câu hỏi");
    
    const newQ: Question = {
        id: crypto.randomUUID(),
        ...qForm as Question
    };
    db.questions.save([...db.questions.getAll(), newQ]);
    setRefresh(refresh + 1);
    alert('Đã thêm câu hỏi!');
    // Reset basic
    setQForm({...qForm, content: '', options: ['', '', '', ''], tfItems: Array(4).fill({text:'', isCorrect:true}), correctAnswerText: ''});
  };

  const handleDeleteQ = (id: string) => {
      const all = db.questions.getAll().filter(x => x.id !== id);
      db.questions.save(all);
      setRefresh(refresh + 1);
  };

  const handleImportUsers = () => {
      const text = prompt("Dán dữ liệu Excel (CSV) vào đây (Format: name,email,password)");
      if(!text) return;
      const lines = text.split('\n');
      const newUsers = lines.map(line => {
          const [name, email, pass] = line.split(',');
          if(!name || !email) return null;
          return {
              id: crypto.randomUUID(),
              name: name.trim(),
              email: email.trim(),
              password: pass?.trim() || '123456',
              role: UserRole.STUDENT,
              totalScore: 0, medals: [], certificates: []
          };
      }).filter(Boolean) as any[];
      
      const current = db.users.getAll();
      db.users.save([...current, ...newUsers]);
      setRefresh(refresh + 1);
      alert(`Đã thêm ${newUsers.length} tài khoản.`);
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Trang quản trị</h1>
      
      <div className="flex space-x-4 mb-6">
        <button onClick={() => setTab('QUESTIONS')} className={`px-4 py-2 rounded-lg font-bold ${tab === 'QUESTIONS' ? 'bg-primary text-white' : 'bg-white'}`}>Quản lý Câu hỏi</button>
        <button onClick={() => setTab('USERS')} className={`px-4 py-2 rounded-lg font-bold ${tab === 'USERS' ? 'bg-primary text-white' : 'bg-white'}`}>Quản lý Học sinh</button>
      </div>

      {tab === 'QUESTIONS' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           {/* Add Form */}
           <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-lg h-fit sticky top-4">
              <h3 className="text-xl font-bold mb-4 flex items-center"><Plus className="mr-2"/> Thêm câu hỏi mới</h3>
              
              <div className="space-y-4">
                 <div>
                    <label className="block text-sm font-medium">Chương</label>
                    <select className="w-full border p-2 rounded" value={qForm.chapter} onChange={e => setQForm({...qForm, chapter: e.target.value as any})}>
                        <option value="CH1">Chương 1: Hàm số</option>
                        <option value="CH2">Chương 2: Không gian</option>
                        <option value="CH3">Chương 3: Thống kê</option>
                    </select>
                 </div>
                 
                 <div>
                    <label className="block text-sm font-medium">Loại câu hỏi (Chọn trước)</label>
                    <select className="w-full border p-2 rounded bg-blue-50 font-semibold" value={qForm.type} onChange={e => setQForm({...qForm, type: e.target.value as any})}>
                        <option value={QuestionType.MCQ}>Trắc nghiệm (A-D)</option>
                        <option value={QuestionType.TRUE_FALSE}>Đúng / Sai</option>
                        <option value={QuestionType.SHORT_ANSWER}>Trả lời ngắn</option>
                    </select>
                 </div>

                 <div>
                    <label className="block text-sm font-medium">Nội dung câu hỏi</label>
                    <textarea className="w-full border p-2 rounded" rows={3} value={qForm.content} onChange={e => setQForm({...qForm, content: e.target.value})}></textarea>
                 </div>

                 {qForm.type === QuestionType.MCQ && (
                     <div className="space-y-2">
                        <p className="text-sm font-semibold">Các phương án (Chọn đáp án đúng)</p>
                        {qForm.options?.map((opt, i) => (
                            <div key={i} className="flex items-center space-x-2">
                                <input type="radio" name="correct" checked={qForm.correctOption === i} onChange={() => setQForm({...qForm, correctOption: i})} />
                                <input type="text" className="w-full border p-1 rounded" value={opt} onChange={e => {
                                    const newOpt = [...(qForm.options || [])];
                                    newOpt[i] = e.target.value;
                                    setQForm({...qForm, options: newOpt});
                                }} placeholder={`Đáp án ${String.fromCharCode(65+i)}`} />
                            </div>
                        ))}
                     </div>
                 )}

                 {qForm.type === QuestionType.TRUE_FALSE && (
                     <div className="space-y-2">
                         <p className="text-sm font-semibold">4 Mệnh đề con</p>
                         {qForm.tfItems?.map((item, i) => (
                             <div key={i} className="flex space-x-2">
                                 <input type="text" className="flex-1 border p-1 rounded" value={item.text} placeholder={`Ý ${i+1}`}
                                     onChange={e => {
                                         const newItems = [...(qForm.tfItems || [])];
                                         newItems[i] = {...newItems[i], text: e.target.value};
                                         setQForm({...qForm, tfItems: newItems});
                                     }}
                                 />
                                 <select className="border p-1 rounded w-20" value={item.isCorrect ? 'true' : 'false'}
                                    onChange={e => {
                                        const newItems = [...(qForm.tfItems || [])];
                                        newItems[i] = {...newItems[i], isCorrect: e.target.value === 'true'};
                                        setQForm({...qForm, tfItems: newItems});
                                    }}
                                 >
                                     <option value="true">Đúng</option>
                                     <option value="false">Sai</option>
                                 </select>
                             </div>
                         ))}
                     </div>
                 )}

                {qForm.type === QuestionType.SHORT_ANSWER && (
                    <div>
                        <label className="block text-sm font-medium">Đáp án mẫu (Text)</label>
                        <input type="text" className="w-full border p-2 rounded" value={qForm.correctAnswerText} onChange={e => setQForm({...qForm, correctAnswerText: e.target.value})} />
                    </div>
                )}

                <button onClick={handleAddQuestion} className="w-full bg-green-600 text-white font-bold py-2 rounded hover:bg-green-700">Lưu câu hỏi</button>
              </div>
           </div>

           {/* List */}
           <div className="lg:col-span-2 space-y-4">
              <h3 className="text-xl font-bold mb-4">Danh sách câu hỏi hiện có</h3>
              {db.questions.getAll().map(q => (
                  <div key={q.id} className="bg-white p-4 rounded-lg shadow border border-gray-100 flex justify-between items-start">
                      <div>
                          <div className="flex items-center space-x-2 mb-1">
                              <span className="text-xs font-bold bg-gray-200 px-2 py-1 rounded">{q.chapter}</span>
                              <span className={`text-xs font-bold px-2 py-1 rounded ${
                                  q.type === QuestionType.MCQ ? 'bg-blue-100 text-blue-700' :
                                  q.type === QuestionType.TRUE_FALSE ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'
                              }`}>
                                  {q.type}
                              </span>
                          </div>
                          <p className="font-medium text-gray-800 line-clamp-2">{q.content}</p>
                      </div>
                      <button onClick={() => handleDeleteQ(q.id)} className="text-red-500 hover:bg-red-50 p-2 rounded"><Trash2 size={18} /></button>
                  </div>
              ))}
           </div>
        </div>
      )}

      {tab === 'USERS' && (
          <div className="bg-white p-6 rounded-xl shadow-lg">
              <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold">Danh sách người dùng</h3>
                  <div className="space-x-2">
                    <button onClick={handleImportUsers} className="bg-green-600 text-white px-4 py-2 rounded flex items-center space-x-2"><Upload size={18}/> <span>Nhập từ Excel (Text)</span></button>
                    <button className="bg-blue-600 text-white px-4 py-2 rounded">Xuất Excel</button>
                  </div>
              </div>
              <table className="w-full text-left">
                  <thead>
                      <tr className="bg-gray-50 border-b">
                          <th className="p-3">Họ tên</th>
                          <th className="p-3">Email</th>
                          <th className="p-3">Vai trò</th>
                          <th className="p-3">Điểm số</th>
                      </tr>
                  </thead>
                  <tbody>
                      {db.users.getAll().map(u => (
                          <tr key={u.id} className="border-b hover:bg-gray-50">
                              <td className="p-3 font-medium">{u.name}</td>
                              <td className="p-3">{u.email}</td>
                              <td className="p-3">
                                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                                      u.role === UserRole.ADMIN ? 'bg-red-100 text-red-600' :
                                      u.role === UserRole.TEACHER ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                                  }`}>{u.role}</span>
                              </td>
                              <td className="p-3 font-mono">{u.totalScore}</td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
      )}
    </div>
  );
};
