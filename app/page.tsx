'use client';

import { useState, useEffect } from 'react';
import { getCurrentUser } from '@/lib/store';
import { User } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import AuthScreen from '@/components/Auth/AuthScreen';
import Dashboard from '@/components/Dashboard/Dashboard';
import { motion, AnimatePresence } from 'motion/react';

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    // 1. Initial session check
    const loadUser = async () => {
      const current = await getCurrentUser();
      if (current) {
        setUser(current);
      }
      setIsInitialLoad(false);
    };
    loadUser();

    // 2. Listen for auth changes (Login, Logout, Session Refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        const current = await getCurrentUser();
        setUser(current);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        if (typeof window !== 'undefined') {
          localStorage.removeItem('falta_quanto_current_user');
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (isInitialLoad) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <main className="min-h-screen overflow-x-hidden font-sans">
      <AnimatePresence mode="wait">
        {!user ? (
          <motion.div
            key="auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <AuthScreen onAuthSuccess={(u) => setUser(u)} />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Dashboard user={user} onLogout={() => setUser(null)} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
