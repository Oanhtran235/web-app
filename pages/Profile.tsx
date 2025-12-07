import React, { useRef } from 'react';
import { User, MedalType } from '../types';
import { Medal, Printer } from 'lucide-react';
import { db } from '../services/db';

interface ProfileProps {
    user: User;
}

export const Profile: React.FC<ProfileProps> = ({ user }) => {
    const attempts = db.attempts.getByUser(user.id).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const printRef = useRef<HTMLDivElement>(null);

    const handlePrint = (certId: string) => {
        // Simple print simulation
        const content = document.getElementById(certId)?.innerHTML;
        const win = window.open('', '', 'height=600,width=800');
        if(win && content) {
            win.document.write('<html><head><title>Chứng nhận</title><script src="https://cdn.tailwindcss.com"></script></head><body class="p-10 flex justify-center items-center h-screen">');
            win.document.write(content);
            win.document.write('</body></html>');
            win.document.close();
            win.print();
        }
    };

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-8">
            {/* Header Stats */}
            <div className="bg-white p-8 rounded-2xl shadow-lg flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-8">
                <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center text-4xl font-bold text-blue-600">
                    {user.name.charAt(0)}
                </div>
                <div className="flex-1 text-center md:text-left">
                    <h2 className="text-3xl font-bold text-gray-800">{user.name}</h2>
                    <p className="text-gray-500">{user.email}</p>
                    <div className="mt-4 flex flex-wrap gap-2 justify-center md:justify-start">
                        {user.medals.map((m, i) => (
                            <span key={i} className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1
                                ${m === MedalType.GOLD ? 'bg-yellow-50 text-yellow-700 border-yellow-300' : 
                                  m === MedalType.DIAMOND ? 'bg-cyan-50 text-cyan-700 border-cyan-300' : 'bg-gray-100 text-gray-700'}
                            `}>
                                <Medal size={14}/> {m}
                            </span>
                        ))}
                    </div>
                </div>
                <div className="text-center">
                    <p className="text-sm text-gray-400 uppercase">Tổng điểm</p>
                    <p className="text-5xl font-black text-primary">{user.totalScore}</p>
                </div>
            </div>

            {/* Certificates */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <h3 className="text-xl font-bold border-b pb-2">Giấy khen & Chứng nhận</h3>
                    {user.certificates.length === 0 && <p className="text-gray-400">Chưa có chứng nhận nào. Hãy nỗ lực học tập!</p>}
                    
                    {user.certificates.map(cert => (
                        <div key={cert.id} className="relative group">
                            <div id={cert.id} className="bg-white border-4 border-double border-yellow-400 p-8 rounded shadow-lg text-center relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 via-yellow-400 to-blue-500"></div>
                                <h4 className="text-2xl font-serif font-bold text-red-700 uppercase mb-2">Giấy Khen</h4>
                                <p className="text-gray-600 italic mb-4">Chứng nhận học sinh</p>
                                <h5 className="text-xl font-bold text-blue-900 mb-4">{user.name}</h5>
                                <p className="text-sm text-gray-500 mb-6">Đã xuất sắc đạt danh hiệu</p>
                                <div className="text-lg font-bold text-yellow-600 border-t border-b border-gray-100 py-2 mb-4">{cert.level}</div>
                                <p className="text-xs text-gray-400">Ngày cấp: {new Date(cert.date).toLocaleDateString()}</p>
                            </div>
                            <button 
                                onClick={() => handlePrint(cert.id)}
                                className="absolute top-2 right-2 bg-gray-800 text-white p-2 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <Printer size={16}/>
                            </button>
                        </div>
                    ))}
                </div>

                {/* History */}
                <div className="bg-white p-6 rounded-xl shadow-lg h-fit">
                    <h3 className="text-xl font-bold border-b pb-2 mb-4">Lịch sử làm bài</h3>
                    <div className="space-y-3 max-h-[500px] overflow-y-auto">
                        {attempts.map(a => (
                            <div key={a.id} className="flex justify-between items-center p-3 rounded-lg bg-gray-50 hover:bg-gray-100">
                                <div>
                                    <p className="font-semibold text-gray-800">{a.details}</p>
                                    <p className="text-xs text-gray-500">{new Date(a.date).toLocaleString()}</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-lg font-bold text-primary">{a.score}</span>
                                    <span className="text-xs text-gray-400">/{a.maxScore}</span>
                                </div>
                            </div>
                        ))}
                        {attempts.length === 0 && <p className="text-gray-400 text-center">Chưa có lịch sử.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};
