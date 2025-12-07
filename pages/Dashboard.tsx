import React from 'react';
import { User, UserRole } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { db } from '../services/db';
import { BookOpen, Users, FileText, CheckCircle } from 'lucide-react';

interface DashboardProps {
  user: User;
}

export const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const users = db.users.getAll();
  const questions = db.questions.getAll();
  const posts = db.posts.getAll();
  const attempts = db.attempts.getAll();

  const stats = [
    { label: 'Tổng số người dùng', value: users.length, icon: Users, color: 'bg-blue-500' },
    { label: 'Câu hỏi trong kho', value: questions.length, icon: BookOpen, color: 'bg-green-500' },
    { label: 'Bài viết chia sẻ', value: posts.length, icon: FileText, color: 'bg-yellow-500' },
    { label: 'Lượt làm bài thi', value: attempts.length, icon: CheckCircle, color: 'bg-purple-500' },
  ];

  // Data for chart: Attempts over time (mocked by date grouping)
  const chartData = attempts.reduce((acc: any[], curr) => {
      const date = new Date(curr.date).toLocaleDateString();
      const existing = acc.find(item => item.name === date);
      if(existing) {
          existing.attempts += 1;
      } else {
          acc.push({ name: date, attempts: 1 });
      }
      return acc;
  }, []);

  return (
    <div className="p-8 space-y-8">
      <div className="bg-gradient-to-r from-primary to-secondary p-8 rounded-2xl text-white shadow-lg">
        <h1 className="text-3xl font-bold mb-2">Chào mừng, {user.name}!</h1>
        <p className="opacity-90">
          {user.role === UserRole.ADMIN ? 'Hệ thống đang hoạt động ổn định.' : 
           user.role === UserRole.TEACHER ? 'Sẵn sàng chia sẻ kiến thức mới chưa?' : 
           'Chúc bạn có một ngày học tập hiệu quả!'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className={`${stat.color} p-4 rounded-lg text-white shadow-md`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold mb-6 text-gray-800">Thống kê hoạt động</h3>
        <div className="h-80 w-full">
            {chartData.length > 0 ? (
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="attempts" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            ) : (
                <div className="h-full flex items-center justify-center text-gray-400">Chưa có dữ liệu hoạt động</div>
            )}
        </div>
      </div>
    </div>
  );
};
