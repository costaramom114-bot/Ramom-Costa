'use client';

import { User, Grade, Deadline, AppData } from './types';
import { supabase } from './supabase';

const USERS_KEY = 'falta_quanto_users';
const CURRENT_USER_KEY = 'falta_quanto_current_user';
const DATA_PREFIX = 'falta_quanto_data_';

// Local storage helpers for fast retrieval/persistence
const getLocalUsers = (): User[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(USERS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const getCurrentUser = async (): Promise<User | null> => {
  if (typeof window === 'undefined') return null;
  
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;

  // Fetch profile from users table
  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', session.user.id)
    .single();

  if (profile) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(profile));
    return profile;
  }

  return null;
};

export const login = async (email: string, password?: string): Promise<User | null> => {
  if (!password) return null;

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    throw new Error(error?.message || 'Erro ao fazer login');
  }

  // Fetch profile
  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', data.user.id)
    .single();

  if (profile) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(profile));
    }
    return profile;
  }

  return null;
};

export const signup = async (name: string, email: string, school: string, password?: string): Promise<User> => {
  if (!password) throw new Error('Senha é obrigatória');

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name,
        school: school,
      }
    }
  });

  if (error || !data.user) {
    throw new Error(error?.message || 'Erro ao criar conta');
  }

  const newUser: User = {
    id: data.user.id,
    name,
    email,
    school,
  };

  // O perfil agora é criado automaticamente pelo TRIGGER no banco de dados (migrations.sql).
  // Não é necessário fazer o upsert manual aqui, o que evita erros de RLS durante o cadastro.

  if (typeof window !== 'undefined') {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
  }
  
  return newUser;
};

export const logout = async () => {
  await supabase.auth.signOut();
  if (typeof window !== 'undefined') {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};

export const getAppData = async (userId: string): Promise<AppData> => {
  // Try Supabase
  const { data: grades } = await supabase.from('grades').select('*').eq('user_id', userId);
  const { data: deadlines } = await supabase.from('deadlines').select('*').eq('user_id', userId);

  if (grades || deadlines) {
    const appData = { 
      grades: (grades || []).map(g => ({
        id: g.id,
        subject: g.subject,
        n1: g.n1,
        n2: g.n2,
        n3: g.n3,
        n4: g.n4,
        recovery: g.recovery
      })), 
      deadlines: (deadlines || []).map(d => ({
        id: d.id,
        title: d.title,
        date: d.date,
        completed: d.completed
      }))
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${DATA_PREFIX}${userId}`, JSON.stringify(appData));
    }
    return appData;
  }

  // Fallback to local
  if (typeof window === 'undefined') return { grades: [], deadlines: [] };
  const stored = localStorage.getItem(`${DATA_PREFIX}${userId}`);
  return stored ? JSON.parse(stored) : { grades: [], deadlines: [] };
};

export const saveAppData = async (userId: string, data: AppData) => {
  // Local first for speed
  if (typeof window !== 'undefined') {
    localStorage.setItem(`${DATA_PREFIX}${userId}`, JSON.stringify(data));
  }

  // Sync to Supabase
  // For grades
  for (const grade of data.grades) {
    await supabase.from('grades').upsert({
      id: grade.id,
      user_id: userId,
      subject: grade.subject,
      n1: grade.n1,
      n2: grade.n2,
      n3: grade.n3,
      n4: grade.n4,
      recovery: grade.recovery
    });
  }

  // For deadlines
  for (const deadline of data.deadlines) {
    await supabase.from('deadlines').upsert({
      id: deadline.id,
      user_id: userId,
      title: deadline.title,
      date: deadline.date,
      completed: deadline.completed
    });
  }
};
