'use client';

import { useState, useEffect } from 'react';
import { User, Grade, Deadline, AppData } from '@/lib/types';
import { getAppData, saveAppData, logout } from '@/lib/store';
import GradeTracker from './GradeTracker';
import Agenda from './Agenda';
import { LogOut, GraduationCap, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

export default function Dashboard({ user, onLogout }: DashboardProps) {
  const [data, setData] = useState<AppData>({ grades: [], deadlines: [] });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const loadedData = await getAppData(user.id);
      setData(loadedData);
      setIsLoading(false);
    };
    load();
  }, [user.id]);

  const updateGrades = async (grades: Grade[]) => {
    const newData = { ...data, grades };
    setData(newData);
    await saveAppData(user.id, newData);
  };

  const updateDeadlines = async (deadlines: Deadline[]) => {
    const newData = { ...data, deadlines };
    setData(newData);
    await saveAppData(user.id, newData);
  };

  const handleLogout = async () => {
    await logout();
    onLogout();
  };

  const calculateStats = () => {
    const totalGrades = data.grades.map(g => {
      const notes = [g.n1, g.n2, g.n3, g.n4];
      const filledNotes = notes.filter(n => n !== null) as number[];
      if (filledNotes.length === 0) return 0;
      
      const mb = filledNotes.reduce((a, b) => a + b, 0) / 4;
      // MFB Rule: If RP exists, MFB = RP. Otherwise MFB = MB.
      const mfb = g.recovery !== null ? g.recovery : mb;
      return mfb;
    });
    
    const generalAvg = totalGrades.length > 0 ? totalGrades.reduce((a, b) => a + b, 0) / totalGrades.length : 0;
    
    const approvedCount = data.grades.filter(g => {
        const notes = [g.n1, g.n2, g.n3, g.n4];
        const filledNotes = notes.filter(n => n !== null) as number[];
        if (filledNotes.length === 0) return false;
        
        const mb = filledNotes.reduce((a, b) => a + b, 0) / 4;
        const mfb = g.recovery !== null ? g.recovery : mb;
        return mfb >= 7.0;
    }).length;
    
    const alertCount = data.grades.filter(g => {
        const notes = [g.n1, g.n2, g.n3, g.n4];
        const filledNotes = notes.filter(n => n !== null) as number[];
        if (filledNotes.length === 0) return false;
        
        const mb = filledNotes.reduce((a, b) => a + b, 0) / 4;
        const mfb = g.recovery !== null ? g.recovery : mb;
        return mfb < 7.0;
    }).length;

    return { generalAvg, approvedCount, alertCount };
  };

  const stats = calculateStats();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F1F5F9]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] pb-12 font-sans text-slate-800">
      {/* Header Navigation */}
      <header className="bg-white border-b border-slate-200 px-6 sm:px-8 py-4 flex justify-between items-center sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
            <GraduationCap className="text-white w-6 h-6" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-none">Falta Quanto?</h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">Gestão de Notas Inteligente</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-bold text-slate-900 leading-none">{user.name}</p>
            <p className="text-[10px] text-slate-500 italic mt-1">{user.school}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center border-2 border-white shadow-sm hover:bg-rose-50 hover:text-rose-600 transition-all group"
          >
            <LogOut className="h-5 w-5 text-slate-400 group-hover:text-rose-500" />
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 flex flex-col lg:flex-row gap-6">
        {/* Left Section: Dashboard & Grades */}
        <div className="flex-[2] flex flex-col gap-6">
          {/* 1. Progress Bar Meta */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden relative group">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">Progresso do Semestre</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Meta: Conclusão das 4 notas por matéria</p>
              </div>
              <div className="text-right">
                <span className="text-xl font-black text-blue-600">
                  {(() => {
                    const totalSlots = data.grades.length * 4;
                    const filledSlots = data.grades.reduce((acc, g) => {
                      return acc + [g.n1, g.n2, g.n3, g.n4].filter(n => n !== null).length;
                    }, 0);
                    return totalSlots > 0 ? Math.round((filledSlots / totalSlots) * 100) : 0;
                  })()}%
                </span>
              </div>
            </div>
            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ 
                  width: `${(() => {
                    const totalSlots = data.grades.length * 4;
                    const filledSlots = data.grades.reduce((acc, g) => {
                      return acc + [g.n1, g.n2, g.n3, g.n4].filter(n => n !== null).length;
                    }, 0);
                    return totalSlots > 0 ? (filledSlots / totalSlots) * 100 : 0;
                  })()}%` 
                }}
                className="bg-blue-600 h-full rounded-full shadow-lg shadow-blue-200"
              />
            </div>
          </div>

          {/* Quick Summary Cards */}
          <div className="grid grid-cols-3 gap-4">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm"
            >
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Média Geral</p>
              <h3 className={`text-2xl font-black ${stats.generalAvg >= 7 ? 'text-emerald-600' : stats.generalAvg >= 5 ? 'text-amber-500' : 'text-rose-600'}`}>
                {stats.generalAvg.toFixed(1)}
              </h3>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm"
            >
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Aprovadas</p>
              <h3 className="text-2xl font-black text-slate-900">{stats.approvedCount}</h3>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm"
            >
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Em Alerta</p>
              <h3 className="text-2xl font-black text-amber-500">{stats.alertCount}</h3>
            </motion.div>
          </div>

          {/* Grades List */}
          <GradeTracker grades={data.grades} onUpdate={updateGrades} />
        </div>

        {/* Right Section: Agenda */}
        <div className="flex-1 flex flex-col gap-6">
          <Agenda deadlines={data.deadlines} onUpdate={updateDeadlines} />
        </div>
      </main>

      {/* Footer status bar */}
      <footer className="fixed bottom-0 w-full px-8 py-3 border-t border-slate-200 bg-white/80 backdrop-blur-md flex flex-col sm:flex-row justify-between items-center gap-2 z-40">
        <div className="flex gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Aprovado</span>
          <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-500"></div> Atenção</span>
          <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-rose-500"></div> Abaixo</span>
        </div>
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">
          Falta Quanto? - Seu gerenciador escolar gratuito e sem anúncios. ❤️
        </div>
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hidden sm:block">
          Sincronizado via Supabase
        </div>
      </footer>
    </div>
  );
}
