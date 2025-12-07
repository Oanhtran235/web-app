import React from 'react';
import { db } from '../services/db';
import { Medal, Trophy, Star } from 'lucide-react';
import { MedalType, UserRole } from '../types';

export const Ranking = () => {
  const users = db.users.getAll()
    .filter(u => u.role === UserRole.STUDENT)
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, 10);

  const getMedalIcon = (rank: number) => {
    if (rank === 0) return <Trophy className="text-yellow-400 w-8 h-8" />; // Gold
    if (rank === 1) return <Medal className="text-gray-400 w-8 h-8" />; // Silver
    if (rank === 2) return <Medal className="text-amber-700 w-8 h-8" />; // Bronze
    return <span className="text-2xl font-bold text-gray-400 font-mono">#{rank + 1}</span>;
  };

  const getLevelMedals = (medals: MedalType[]) => {
      return (
          <div className="flex space-x-1">
              {medals.includes(MedalType.DIAMOND) && <span title="Kim cương">💎</span>}
              {medals.includes(MedalType.GOLD) && <span title="Vàng">🥇</span>}
              {medals.includes(MedalType.SILVER) && <span title="Bạc">🥈</span>}
              {medals.includes(MedalType.BRONZE) && <span title="Đồng">🥉</span>}
          </div>
      )
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-black text-primary mb-2">BẢNG VÀNG THÀNH TÍCH</h1>
        <p className="text-gray-500">Top học sinh xuất sắc nhất hệ thống</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        {users.map((u, index) => (
          <div 
            key={u.id}
            className={`flex items-center p-6 border-b border-gray-100 transition-all hover:bg-blue-50 ${
                index < 3 ? 'bg-gradient-to-r from-white to-yellow-50/30' : ''
            }`}
          >
            <div className="w-16 flex justify-center">
              {getMedalIcon(index)}
            </div>
            
            <div className="flex-1 ml-4">
              <h3 className="text-xl font-bold text-gray-800 flex items-center space-x-2">
                  <span>{u.name}</span>
                  {getLevelMedals(u.medals)}
              </h3>
              <p className="text-sm text-gray-500">{u.email}</p>
            </div>

            <div className="text-right">
              <div className="text-2xl font-black text-primary">{u.totalScore}</div>
              <div className="text-xs text-gray-400 uppercase font-semibold">Điểm tích lũy</div>
            </div>
          </div>
        ))}
        {users.length === 0 && <div className="p-8 text-center text-gray-500">Chưa có dữ liệu xếp hạng</div>}
      </div>
    </div>
  );
};
