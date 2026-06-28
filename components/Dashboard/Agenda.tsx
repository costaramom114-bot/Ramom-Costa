'use client';

import { Deadline } from '@/lib/types';
import { Calendar, Plus, CheckCircle2, Circle, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface AgendaProps {
  deadlines: Deadline[];
  onUpdate: (deadlines: Deadline[]) => void;
}

export default function Agenda({ deadlines, onUpdate }: AgendaProps) {
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');

  const addDeadline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDate) return;
    
    const deadline: Deadline = {
      id: crypto.randomUUID(),
      title: newTitle,
      date: newDate,
      completed: false,
    };
    
    onUpdate([...deadlines, deadline]);
    setNewTitle('');
    setNewDate('');
  };

  const toggleComplete = (id: string) => {
    onUpdate(deadlines.map(d => d.id === id ? { ...d, completed: !d.completed } : d));
  };

  const removeDeadline = (id: string) => {
    onUpdate(deadlines.filter(d => d.id !== id));
  };

  // Sort by date
  const sortedDeadlines = [...deadlines].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const getBadgeColor = (index: number) => {
    const colors = [
      'bg-orange-50 text-orange-600',
      'bg-indigo-50 text-indigo-600',
      'bg-emerald-50 text-emerald-600',
      'bg-blue-50 text-blue-600',
      'bg-rose-50 text-rose-600',
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="bg-white flex-1 rounded-3xl border border-slate-200 shadow-sm p-6 flex flex-col min-h-[400px]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-bold text-slate-900 text-lg">Agenda de Provas</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Prazos & Entregas</p>
        </div>
        <Calendar className="h-5 w-5 text-slate-300" />
      </div>

      <div className="space-y-4 mb-8">
        <AnimatePresence initial={false}>
          {sortedDeadlines.map((deadline, idx) => {
            const dateObj = new Date(deadline.date);
            const day = dateObj.getDate().toString().padStart(2, '0');
            const month = dateObj.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');

            return (
              <motion.div
                key={deadline.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex items-center gap-4 group"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-center shrink-0 ${deadline.completed ? 'bg-slate-50 text-slate-300' : getBadgeColor(idx)}`}>
                  <span className="text-[10px] font-black uppercase leading-none">
                    {day}<br />{month}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-bold truncate ${deadline.completed ? 'text-slate-300 line-through' : 'text-slate-800'}`}>
                    {deadline.title}
                  </p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Data limite • {day}/{month}</p>
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="checkbox"
                    className="w-5 h-5 rounded-lg border-slate-200 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    checked={deadline.completed}
                    onChange={() => toggleComplete(deadline.id)}
                  />
                  <button
                    onClick={() => removeDeadline(deadline.id)}
                    className="p-1 text-slate-200 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {deadlines.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-slate-300 text-sm font-bold">Nenhum compromisso agendado.</p>
            <p className="text-[10px] uppercase font-bold tracking-widest text-slate-300 mt-1">Relaxe e aproveite! 🎉</p>
          </div>
        )}
      </div>
      
      <form onSubmit={addDeadline} className="mt-auto pt-6 border-t border-slate-50 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            placeholder="O que tem pra fazer?"
            className="col-span-2 p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-400 text-xs font-bold transition-all"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <input
            type="date"
            className="p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-400 text-xs font-bold transition-all"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
          />
          <button
            type="submit"
            className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-800 active:scale-95 transition-all py-3"
          >
            + ADICIONAR PRAZO
          </button>
        </div>
      </form>
    </div>
  );
}
