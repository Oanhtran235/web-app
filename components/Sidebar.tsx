import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, BarChart2, MessageSquare, Users, FileText, Award, LogOut, LayoutDashboard, BrainCircuit } from 'lucide-react';
import { User, UserRole } from '../types';

interface SidebarProps {
  user: User;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ user, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path ? 'bg-white/10 text-white' : 'text-blue-100 hover:bg-white/5';

  const NavItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => (
    <Link to={to} className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${isActive(to)}`}>
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </Link>
  );

  return (
    <div className="w-64 bg-secondary text-white h-screen flex flex-col shadow-xl fixed left-0 top-0 overflow-y-auto z-10">
      <div className="p-6 border-b border-white/10">
        <h1 className="text-2xl font-bold flex items-center space-x-2">
          <BookOpen className="text-accent" />
          <span>EduLMS</span>
        </h1>
        <p className="text-xs text-blue-200 mt-2">Xin chào, {user.name}</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        <NavItem to="/" icon={LayoutDashboard} label="Trang chủ" />
        
        {user.role === UserRole.STUDENT && (
          <>
            <NavItem to="/learn" icon={BrainCircuit} label="Luyện tập & Thi" />
            <NavItem to="/profile" icon={Award} label="Hồ sơ & Thành tích" />
          </>
        )}

        {(user.role === UserRole.TEACHER || user.role === UserRole.ADMIN) && (
             <NavItem to="/docs" icon={FileText} label="Tài liệu & Chatbot" />
        )}
        
        {user.role === UserRole.STUDENT && (
             <NavItem to="/chatbot" icon={MessageSquare} label="Hỏi đáp AI" />
        )}

        <NavItem to="/posts" icon={Users} label="Diễn đàn & Bài viết" />
        <NavItem to="/ranking" icon={BarChart2} label="Bảng xếp hạng" />

        {user.role === UserRole.ADMIN && (
          <div className="pt-4 border-t border-white/10">
            <p className="px-4 text-xs font-semibold text-blue-300 uppercase mb-2">Quản trị</p>
            <NavItem to="/admin/users" icon={Users} label="Quản lý Người dùng" />
            <NavItem to="/admin/questions" icon={BrainCircuit} label="Ngân hàng câu hỏi" />
          </div>
        )}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button 
          onClick={onLogout}
          className="flex items-center space-x-3 px-4 py-3 w-full rounded-lg text-red-200 hover:bg-red-500/20 transition-colors"
        >
          <LogOut size={20} />
          <span>Đăng xuất</span>
        </button>
      </div>
    </div>
  );
};
