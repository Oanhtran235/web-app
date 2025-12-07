export enum UserRole {
  ADMIN = 'ADMIN',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT'
}

export enum QuestionType {
  MCQ = 'MCQ', // 4 options
  TRUE_FALSE = 'TRUE_FALSE', // 4 items inside
  SHORT_ANSWER = 'SHORT_ANSWER'
}

export enum MedalType {
  BRONZE = 'BRONZE',
  SILVER = 'SILVER',
  GOLD = 'GOLD',
  DIAMOND = 'DIAMOND'
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  totalScore: number;
  medals: MedalType[];
  certificates: Certificate[];
  avatar?: string;
}

export interface Certificate {
  id: string;
  level: string; // e.g., "Hoàn thành Chương 1"
  date: string;
}

export interface Question {
  id: string;
  chapter: 'CH1' | 'CH2' | 'CH3'; // Chapter 1, 2, 3
  type: QuestionType;
  content: string;
  // For MCQ
  options?: string[]; // [A, B, C, D]
  correctOption?: number; // Index 0-3
  // For True/False
  tfItems?: { text: string; isCorrect: boolean }[];
  // For Short Answer
  correctAnswerText?: string;
  level: 'EASY' | 'MEDIUM' | 'HARD';
}

export interface Post {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  status: 'PENDING' | 'APPROVED';
  type: 'OFFICIAL' | 'COMMUNITY';
  createdAt: string;
}

export interface Attempt {
  id: string;
  userId: string;
  score: number;
  maxScore: number;
  date: string;
  details: string; // Summary of chapters
}

export interface Document {
  id: string;
  title: string;
  content: string; // The text content for context
  uploadedBy: string;
}
