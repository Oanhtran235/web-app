import React, { useState } from 'react';
import { db } from '../services/db';
import { Post, User, UserRole } from '../types';
import { Send, CheckCircle, XCircle, User as UserIcon } from 'lucide-react';

interface PostsProps {
    user: User;
}

export const Posts: React.FC<PostsProps> = ({ user }) => {
    const [posts, setPosts] = useState<Post[]>(db.posts.getAll().reverse());
    const [newTitle, setNewTitle] = useState('');
    const [newContent, setNewContent] = useState('');

    const handlePost = () => {
        if(!newTitle || !newContent) return;
        const newPost: Post = {
            id: crypto.randomUUID(),
            title: newTitle,
            content: newContent,
            authorId: user.id,
            authorName: user.name,
            status: user.role === UserRole.ADMIN ? 'APPROVED' : 'PENDING',
            type: user.role === UserRole.ADMIN ? 'OFFICIAL' : 'COMMUNITY',
            createdAt: new Date().toISOString()
        };
        const updated = [newPost, ...posts];
        db.posts.save(updated.reverse());
        setPosts(updated);
        setNewTitle('');
        setNewContent('');
        alert('Bài viết đã được gửi' + (user.role !== UserRole.ADMIN ? ' và đang chờ duyệt.' : '.'));
    };

    const handleAction = (id: string, action: 'APPROVE' | 'DELETE') => {
        let updated = [...posts];
        if (action === 'DELETE') {
            updated = updated.filter(p => p.id !== id);
        } else {
            updated = updated.map(p => p.id === id ? {...p, status: 'APPROVED'} : p);
        }
        db.posts.save(updated.reverse());
        setPosts(updated);
    };

    return (
        <div className="max-w-4xl mx-auto p-8 space-y-8">
            {/* Create Post */}
            <div className="bg-white p-6 rounded-xl shadow-lg border-t-4 border-primary">
                <h3 className="text-lg font-bold mb-4">Chia sẻ kiến thức</h3>
                <input 
                    className="w-full mb-2 border rounded-lg p-2 focus:ring-2 focus:ring-primary outline-none" 
                    placeholder="Tiêu đề bài viết..."
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                />
                <textarea 
                    className="w-full mb-4 border rounded-lg p-2 focus:ring-2 focus:ring-primary outline-none"
                    rows={4}
                    placeholder="Nội dung chia sẻ..."
                    value={newContent}
                    onChange={e => setNewContent(e.target.value)}
                ></textarea>
                <div className="flex justify-end">
                    <button onClick={handlePost} className="bg-primary hover:bg-secondary text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2">
                        <Send size={18} /> Gửi bài
                    </button>
                </div>
            </div>

            {/* List */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800">Bảng tin</h2>
                {posts.map(post => {
                    // Filter: Only show Approved or Own posts, unless Admin
                    if (post.status === 'PENDING' && user.role !== UserRole.ADMIN && post.authorId !== user.id) return null;

                    return (
                        <div key={post.id} className={`bg-white p-6 rounded-xl shadow-md border-l-4 ${post.type === 'OFFICIAL' ? 'border-red-500' : 'border-blue-400'}`}>
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">{post.title}</h3>
                                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                        <UserIcon size={14}/> {post.authorName} 
                                        <span>•</span>
                                        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                                        {post.status === 'PENDING' && <span className="text-orange-500 font-bold bg-orange-100 px-2 rounded-full text-xs">Chờ duyệt</span>}
                                        {post.type === 'OFFICIAL' && <span className="text-red-500 font-bold bg-red-100 px-2 rounded-full text-xs">Thông báo</span>}
                                    </div>
                                </div>
                                
                                {user.role === UserRole.ADMIN && (
                                    <div className="flex space-x-2">
                                        {post.status === 'PENDING' && (
                                            <button onClick={() => handleAction(post.id, 'APPROVE')} className="text-green-600 hover:bg-green-50 p-1 rounded" title="Duyệt"><CheckCircle size={20}/></button>
                                        )}
                                        <button onClick={() => handleAction(post.id, 'DELETE')} className="text-red-500 hover:bg-red-50 p-1 rounded" title="Xóa"><XCircle size={20}/></button>
                                    </div>
                                )}
                            </div>
                            <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
