import React, { useState, useRef } from 'react';
import { db } from '../services/db';
import { askGemini } from '../services/gemini';
import { User, UserRole, Document } from '../types';
import { Send, Upload, FileText, Bot, Cloud, FileUp, X, Check, Loader2 } from 'lucide-react';

interface ChatbotProps {
  user: User;
}

// Mock data for Google Drive simulation
const MOCK_DRIVE_FILES = [
  { id: 'd1', name: 'Toan_Hoc_Chuong_1_Ham_So.txt', content: 'Hàm số đồng biến khi y\' > 0. Cực trị là điểm làm cho đạo hàm đổi dấu. Tiệm cận đứng là x = x0 nếu lim y khi x->x0 là vô cùng.' },
  { id: 'd2', name: 'Danh_Sach_Hoc_Sinh_Gioi.csv', content: 'Nguyen Van A, 10.0; Tran Thi B, 9.5; Le Van C, 8.0' },
  { id: 'd3', name: 'Lich_Su_Viet_Nam_Tom_Tat.txt', content: 'Chiến thắng Điện Biên Phủ năm 1954. Mùa xuân năm 1975 giải phóng hoàn toàn miền Nam.' },
  { id: 'd4', name: 'De_Cuong_On_Tap_HK1.docx', content: 'Ôn tập 3 chương: Khảo sát hàm số, Hình học không gian Oxyz, Thống kê mô tả.' }
];

export const Chatbot: React.FC<ChatbotProps> = ({ user }) => {
  const [docs, setDocs] = useState<Document[]>(db.docs.getAll());
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  
  // Chat state
  const [messages, setMessages] = useState<{role: 'user' | 'bot', text: string}[]>([
      {role: 'bot', text: 'Xin chào! Hãy chọn một tài liệu và đặt câu hỏi cho tôi.'}
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Upload state
  const [showDriveModal, setShowDriveModal] = useState(false);
  const [driveConnecting, setDriveConnecting] = useState(false);
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocContent, setNewDocContent] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle Manual Text Upload
  const handleManualUpload = () => {
      if(!newDocTitle || !newDocContent) return;
      saveDocument(newDocTitle, newDocContent);
      setNewDocTitle('');
      setNewDocContent('');
  };

  // Helper to save document
  const saveDocument = (title: string, content: string) => {
      const newDoc: Document = {
          id: crypto.randomUUID(),
          title: title,
          content: content,
          uploadedBy: user.id
      };
      const updated = [...docs, newDoc];
      db.docs.save(updated);
      setDocs(updated);
      alert(`Đã thêm tài liệu: ${title}`);
  };

  // Handle Local File Upload
  const handleLocalFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Simple validation
    if (!file.name.match(/\.(txt|md|json|csv)$/)) {
        alert("Phiên bản hiện tại chỉ hỗ trợ đọc file văn bản (.txt, .md, .json, .csv).");
        return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
        const text = ev.target?.result as string;
        saveDocument(file.name, text);
    };
    reader.readAsText(file);
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Handle Drive Import
  const handleDriveConnect = () => {
      setDriveConnecting(true);
      // Simulate API delay
      setTimeout(() => {
          setDriveConnecting(false);
      }, 1500);
  };

  const importFromDrive = (file: typeof MOCK_DRIVE_FILES[0]) => {
      saveDocument(file.name, file.content);
      setShowDriveModal(false);
  };

  // Chat Logic
  const handleSend = async () => {
      if(!input.trim() || !selectedDocId) return;
      
      const doc = docs.find(d => d.id === selectedDocId);
      if(!doc) return;

      const userMsg = input;
      setInput('');
      setMessages(prev => [...prev, {role: 'user', text: userMsg}]);
      setLoading(true);

      const answer = await askGemini(doc.content, userMsg);
      
      setMessages(prev => [...prev, {role: 'bot', text: answer}]);
      setLoading(false);
  };

  const canEdit = user.role === UserRole.TEACHER || user.role === UserRole.ADMIN;

  return (
    <div className="h-screen flex flex-col p-4 md:p-8 overflow-hidden relative">
      <div className="flex-1 flex gap-6 overflow-hidden">
        
        {/* Left: Document List & Upload */}
        <div className="w-1/3 bg-white rounded-xl shadow-lg flex flex-col overflow-hidden">
            <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                <h3 className="font-bold flex items-center gap-2 text-gray-700"><FileText size={20}/> Tài liệu</h3>
                <span className="text-xs font-mono bg-blue-100 text-blue-800 px-2 py-1 rounded">{docs.length} files</span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2 space-y-2 bg-gray-50/50">
                {docs.map(d => (
                    <button 
                        key={d.id}
                        onClick={() => setSelectedDocId(d.id)}
                        className={`w-full text-left p-3 rounded-lg border transition-all shadow-sm ${selectedDocId === d.id ? 'bg-white border-primary ring-2 ring-primary/20 shadow-md' : 'bg-white hover:bg-gray-50 border-gray-200'}`}
                    >
                        <p className="font-semibold text-sm truncate text-gray-800">{d.title}</p>
                        <p className="text-xs text-gray-400 mt-1 truncate">ID: {d.id.slice(0,8)}</p>
                    </button>
                ))}
                {docs.length === 0 && <div className="flex flex-col items-center justify-center h-40 text-gray-400 text-sm p-4 text-center">
                    <FileText size={40} className="mb-2 opacity-20"/>
                    Chưa có tài liệu nào.
                </div>}
            </div>

            {canEdit && (
                <div className="p-4 border-t bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-10">
                    <p className="text-xs font-bold uppercase text-gray-500 mb-3 flex items-center gap-2">
                        <Upload size={12}/> Thêm tài liệu mới
                    </p>
                    
                    {/* Upload Buttons */}
                    <div className="grid grid-cols-2 gap-2 mb-4">
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept=".txt,.md,.json,.csv"
                            onChange={handleLocalFileChange}
                        />
                        <button 
                            onClick={handleLocalFileClick}
                            className="flex flex-col items-center justify-center p-3 border border-dashed border-gray-300 rounded-lg hover:bg-blue-50 hover:border-blue-400 transition-colors group"
                        >
                            <FileUp className="text-gray-400 group-hover:text-blue-500 mb-1" size={20}/>
                            <span className="text-xs font-medium text-gray-600">Tải file từ máy</span>
                        </button>
                        <button 
                            onClick={() => setShowDriveModal(true)}
                            className="flex flex-col items-center justify-center p-3 border border-dashed border-gray-300 rounded-lg hover:bg-green-50 hover:border-green-400 transition-colors group"
                        >
                            <Cloud className="text-gray-400 group-hover:text-green-500 mb-1" size={20}/>
                            <span className="text-xs font-medium text-gray-600">Google Drive</span>
                        </button>
                    </div>

                    {/* Manual Input Accordion (Simplified) */}
                    <div className="border-t pt-3">
                        <input 
                            className="w-full mb-2 p-2 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-primary outline-none" 
                            placeholder="Hoặc nhập tiêu đề..." 
                            value={newDocTitle} 
                            onChange={e => setNewDocTitle(e.target.value)} 
                        />
                        <textarea 
                            className="w-full mb-2 p-2 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-primary outline-none" 
                            rows={2} 
                            placeholder="Dán nội dung văn bản..." 
                            value={newDocContent} 
                            onChange={e => setNewDocContent(e.target.value)} 
                        />
                        <button 
                            onClick={handleManualUpload} 
                            disabled={!newDocTitle || !newDocContent}
                            className="w-full bg-gray-800 hover:bg-gray-900 disabled:bg-gray-300 text-white text-sm font-bold py-2 rounded transition-colors"
                        >
                            Lưu thủ công
                        </button>
                    </div>
                </div>
            )}
        </div>

        {/* Right: Chat Interface */}
        <div className="flex-1 bg-white rounded-xl shadow-lg flex flex-col overflow-hidden">
             <div className="p-4 border-b bg-primary text-white flex justify-between items-center shadow-md z-10">
                 <h3 className="font-bold flex items-center gap-2"><Bot /> Trợ lý AI</h3>
                 {selectedDocId ? (
                     <span className="text-xs bg-white/20 px-3 py-1 rounded-full flex items-center gap-1 font-medium">
                        <Check size={12}/> Đang xem: {docs.find(d => d.id === selectedDocId)?.title}
                     </span>
                 ) : (
                     <span className="text-xs bg-yellow-400/20 text-yellow-100 px-3 py-1 rounded-full">Chưa chọn tài liệu</span>
                 )}
             </div>

             <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/30">
                 {messages.map((m, i) => (
                     <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                         <div className={`max-w-[80%] p-4 rounded-xl shadow-sm ${
                             m.role === 'user' ? 'bg-primary text-white rounded-br-none' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none'
                         }`}>
                             {m.text}
                         </div>
                     </div>
                 ))}
                 {loading && (
                     <div className="flex items-center gap-2 text-gray-400 text-sm italic ml-4">
                         <Loader2 className="animate-spin" size={14}/> AI đang suy nghĩ...
                     </div>
                 )}
             </div>

             <div className="p-4 border-t bg-white flex space-x-2 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                 <input 
                    disabled={!selectedDocId}
                    type="text" 
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:outline-none disabled:bg-gray-100 disabled:cursor-not-allowed transition-all"
                    placeholder={selectedDocId ? "Đặt câu hỏi về tài liệu này..." : "Vui lòng chọn tài liệu ở cột bên trái trước"}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                 />
                 <button 
                    disabled={!selectedDocId || loading}
                    onClick={handleSend}
                    className="bg-primary hover:bg-secondary disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-6 rounded-lg transition-colors shadow-lg shadow-blue-500/30"
                 >
                     <Send size={20} />
                 </button>
             </div>
        </div>
      </div>

      {/* Google Drive Modal */}
      {showDriveModal && (
          <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                  <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                      <h3 className="font-bold text-lg flex items-center gap-2 text-gray-700">
                          <Cloud className="text-green-600"/> Google Drive Import
                      </h3>
                      <button onClick={() => setShowDriveModal(false)} className="text-gray-400 hover:text-red-500 transition-colors">
                          <X size={20}/>
                      </button>
                  </div>
                  
                  <div className="p-6">
                      {!driveConnecting && (
                          <div className="text-center py-4">
                              <p className="text-gray-600 mb-6">Kết nối với tài khoản Google để chọn tài liệu học tập.</p>
                              <button 
                                onClick={handleDriveConnect}
                                className="bg-white border border-gray-300 text-gray-700 font-bold py-2 px-6 rounded shadow-sm hover:bg-gray-50 flex items-center gap-2 mx-auto"
                              >
                                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                                  </svg>
                                  Kết nối Google Drive
                              </button>
                              <p className="text-xs text-gray-400 mt-4 italic">Đây là tính năng mô phỏng cho phiên bản Demo.</p>
                          </div>
                      )}

                      {driveConnecting && (
                           <div className="space-y-4">
                               <p className="font-semibold text-gray-700 mb-2">Tài liệu gần đây:</p>
                               <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                                   {MOCK_DRIVE_FILES.map(file => (
                                       <button 
                                            key={file.id}
                                            onClick={() => importFromDrive(file)}
                                            className="w-full flex items-center p-3 rounded-lg hover:bg-green-50 border border-transparent hover:border-green-200 transition-all text-left group"
                                       >
                                           <FileText className="text-gray-400 group-hover:text-green-600 mr-3" size={20}/>
                                           <div className="flex-1 overflow-hidden">
                                               <p className="font-medium text-gray-800 truncate text-sm">{file.name}</p>
                                               <p className="text-xs text-gray-400">Đã chỉnh sửa hôm nay</p>
                                           </div>
                                           <Upload size={16} className="text-green-600 opacity-0 group-hover:opacity-100 transition-opacity"/>
                                       </button>
                                   ))}
                               </div>
                           </div>
                      )}
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
