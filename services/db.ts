import { User, Question, Post, Attempt, Document, UserRole, QuestionType } from '../types';

const STORAGE_KEYS = {
  USERS: 'edulms_users',
  QUESTIONS: 'edulms_questions',
  POSTS: 'edulms_posts',
  ATTEMPTS: 'edulms_attempts',
  DOCS: 'edulms_docs',
  CURRENT_USER: 'edulms_current_user'
};

// Seed Data
const seedQuestions: Question[] = [
  // Chapter 1: Khảo sát hàm số
  {
    id: 'q1', chapter: 'CH1', type: QuestionType.MCQ, level: 'EASY',
    content: 'Hàm số y = x^3 - 3x^2 + 2 đồng biến trên khoảng nào?',
    options: ['(-∞; 0) và (2; +∞)', '(0; 2)', '(-∞; 0)', '(2; +∞)'],
    correctOption: 0
  },
  {
    id: 'q2', chapter: 'CH1', type: QuestionType.TRUE_FALSE, level: 'MEDIUM',
    content: 'Cho hàm số y = f(x) có bảng biến thiên. Xét tính đúng sai của các mệnh đề:',
    tfItems: [
      { text: 'Hàm số có 2 điểm cực trị', isCorrect: true },
      { text: 'Giá trị cực đại bằng 5', isCorrect: false },
      { text: 'Hàm số nghịch biến trên (0; 1)', isCorrect: true },
      { text: 'Đồ thị cắt trục hoành tại 3 điểm', isCorrect: false }
    ]
  },
  {
    id: 'q3', chapter: 'CH1', type: QuestionType.SHORT_ANSWER, level: 'HARD',
    content: 'Tìm giá trị lớn nhất của hàm số y = -x^4 + 2x^2 trên đoạn [0; 2].',
    correctAnswerText: '1'
  },
  // Chapter 2: Vectơ trong không gian
  {
    id: 'q4', chapter: 'CH2', type: QuestionType.MCQ, level: 'EASY',
    content: 'Trong không gian Oxyz, cho vectơ a = (1; -2; 3). Độ dài vectơ a là:',
    options: ['√14', '14', '√12', '6'],
    correctOption: 0
  },
  // Chapter 3: Thống kê
  {
    id: 'q5', chapter: 'CH3', type: QuestionType.SHORT_ANSWER, level: 'EASY',
    content: 'Mốt của mẫu số liệu: 2, 3, 5, 2, 4, 2, 6 là bao nhiêu?',
    correctAnswerText: '2'
  }
];

const adminUser: User = {
  id: 'admin', name: 'Trần Oanh', email: 'tranoanh', password: 'oanh',
  role: UserRole.ADMIN, totalScore: 0, medals: [], certificates: []
};

// Helpers
export const getFromStorage = <T>(key: string, defaultValue: T): T => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultValue;
};

export const saveToStorage = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Initialize
export const initDb = () => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    saveToStorage(STORAGE_KEYS.USERS, [adminUser]);
  }
  if (!localStorage.getItem(STORAGE_KEYS.QUESTIONS)) {
    saveToStorage(STORAGE_KEYS.QUESTIONS, seedQuestions);
  }
};

// API Methods
export const db = {
  users: {
    getAll: () => getFromStorage<User[]>(STORAGE_KEYS.USERS, []),
    save: (users: User[]) => saveToStorage(STORAGE_KEYS.USERS, users),
    find: (email: string) => getFromStorage<User[]>(STORAGE_KEYS.USERS, []).find(u => u.email === email || u.id === email),
    update: (user: User) => {
      const users = getFromStorage<User[]>(STORAGE_KEYS.USERS, []);
      const idx = users.findIndex(u => u.id === user.id);
      if (idx !== -1) {
        users[idx] = user;
        saveToStorage(STORAGE_KEYS.USERS, users);
      }
    }
  },
  questions: {
    getAll: () => getFromStorage<Question[]>(STORAGE_KEYS.QUESTIONS, []),
    save: (qs: Question[]) => saveToStorage(STORAGE_KEYS.QUESTIONS, qs),
  },
  posts: {
    getAll: () => getFromStorage<Post[]>(STORAGE_KEYS.POSTS, []),
    save: (posts: Post[]) => saveToStorage(STORAGE_KEYS.POSTS, posts),
  },
  attempts: {
    getAll: () => getFromStorage<Attempt[]>(STORAGE_KEYS.ATTEMPTS, []),
    save: (atts: Attempt[]) => saveToStorage(STORAGE_KEYS.ATTEMPTS, atts),
    getByUser: (uid: string) => getFromStorage<Attempt[]>(STORAGE_KEYS.ATTEMPTS, []).filter(a => a.userId === uid),
  },
  docs: {
    getAll: () => getFromStorage<Document[]>(STORAGE_KEYS.DOCS, []),
    save: (docs: Document[]) => saveToStorage(STORAGE_KEYS.DOCS, docs),
  }
};

initDb();
