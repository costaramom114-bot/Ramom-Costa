'use client';

import { useState } from 'react';
import { Grade } from '@/lib/types';
import { Plus, Trash2, GraduationCap, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GradeTrackerProps {
  grades: Grade[];
  onUpdate: (grades: Grade[]) => void;
}

type FilterStatus = 'Todas' | 'Em Recuperação' | 'Aprovadas';

export default function GradeTracker({ grades, onUpdate }: GradeTrackerProps) {
  const [filter, setFilter] = useState<FilterStatus>('Todas');

  const addSubject = () => {
    const newGrade: Grade = {
      id: crypto.randomUUID(),
      subject: '',
      n1: null,
      n2: null,
      n3: null,
      n4: null,
      recovery: null,
    };
    onUpdate([...grades, newGrade]);
  };

  const removeSubject = (id: string) => {
    onUpdate(grades.filter((g) => g.id !== id));
  };

  const updateGrade = (id: string, field: keyof Grade, value: string) => {
    const newGrades = grades.map((g) => {
      if (g.id === id) {
        if (field === 'subject') return { ...g, [field]: value };
        const numValue = value === '' ? null : parseFloat(value.replace(',', '.'));
        if (numValue !== null && (isNaN(numValue) || numValue < 0 || numValue > 10)) return g;
        return { ...g, [field]: numValue };
      }
      return g;
    });
    onUpdate(newGrades);
  };

  const calculateGrades = (grade: Grade) => {
    const notes = [grade.n1, grade.n2, grade.n3, grade.n4];
    const filledNotes = notes.filter(n => n !== null) as number[];
    
    // MB (Média Bimestral/Parcial) - Baseada em 4 notas
    const mb = filledNotes.length > 0 ? filledNotes.reduce((a, b) => a + b, 0) / 4 : 0;
    
    // MFB (Média Final do Boletim)
    // Regra: Se campo RP preenchido, MFB = RP. Caso contrário, MFB = MB.
    const mfb = grade.recovery !== null ? grade.recovery : mb;

    return { mb, mfb };
  };

  const filteredGrades = grades.filter(g => {
    if (filter === 'Todas') return true;
    const { mfb } = calculateGrades(g);
    if (filter === 'Aprovadas') return mfb >= 7.0;
    if (filter === 'Em Recuperação') return mfb < 7.0 && (g.n1 !== null || g.n2 !== null || g.n3 !== null || g.n4 !== null);
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Boletim Escolar</h2>
          <div className="flex items-center gap-4 mt-2">
            <button 
              onClick={() => setFilter('Todas')}
              className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border transition-all ${filter === 'Todas' ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-200' : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'}`}
            >
              Todas
            </button>
            <button 
              onClick={() => setFilter('Aprovadas')}
              className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border transition-all ${filter === 'Aprovadas' ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-100' : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'}`}
            >
              Aprovadas
            </button>
            <button 
              onClick={() => setFilter('Em Recuperação')}
              className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border transition-all ${filter === 'Em Recuperação' ? 'bg-amber-500 text-white border-amber-500 shadow-lg shadow-amber-100' : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'}`}
            >
              Recuperação
            </button>
          </div>
        </div>
        <button
          onClick={addSubject}
          className="flex items-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.1em] hover:bg-slate-800 active:scale-95 transition-all shadow-xl shadow-slate-200 w-full sm:w-auto justify-center"
        >
          <Plus className="h-4 w-4" /> Adicionar Nova Matéria
        </button>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-100 bg-slate-50/50">
                <th className="px-6 py-5 min-w-[180px]">Matéria</th>
                <th className="px-3 py-5 text-center w-16">N1</th>
                <th className="px-3 py-5 text-center w-16">N2</th>
                <th className="px-3 py-5 text-center w-16">N3</th>
                <th className="px-3 py-5 text-center w-16">N4</th>
                <th className="px-3 py-5 text-center w-16">MB</th>
                <th className="px-3 py-5 text-center w-24">RP</th>
                <th className="px-3 py-5 text-center w-16">MFB</th>
                <th className="px-4 py-5 text-center w-12"></th>
              </tr>
            </thead>
            <tbody className="text-sm">
              <AnimatePresence initial={false}>
                {filteredGrades.map((grade, index) => {
                  const { mb, mfb } = calculateGrades(grade);
                  const isLowMB = mb < 7.0 && (grade.n1 !== null || grade.n2 !== null || grade.n3 !== null || grade.n4 !== null);
                  
                  return (
                    <motion.tr
                      key={grade.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className={`border-b border-slate-100 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-[#F1F5F9]/30'}`}
                    >
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          placeholder="Matéria..."
                          className="w-full font-bold text-slate-800 bg-transparent outline-none border-b border-transparent focus:border-blue-400 py-1 transition-all"
                          value={grade.subject}
                          onChange={(e) => updateGrade(grade.id, 'subject', e.target.value)}
                        />
                      </td>
                      {[1, 2, 3, 4].map((num) => {
                        const field = `n${num}` as keyof Grade;
                        return (
                          <td key={num} className="px-2 py-4">
                            <input
                              type="number"
                              step="0.1"
                              min="0"
                              max="10"
                              className="w-12 h-10 mx-auto block bg-slate-100 border border-slate-200 rounded-xl text-center font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white transition-all text-xs"
                              value={grade[field] ?? ''}
                              onChange={(e) => updateGrade(grade.id, field, e.target.value)}
                            />
                          </td>
                        );
                      })}
                      <td className="px-3 py-4 text-center">
                        <span className={`text-sm font-black ${mb >= 7.0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {mb.toFixed(1)}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="10"
                          disabled={!isLowMB}
                          placeholder={!isLowMB ? "-" : "Nota"}
                          className={`w-16 h-10 mx-auto block border rounded-xl text-center font-bold outline-none transition-all text-xs ${
                            isLowMB 
                              ? 'bg-amber-50 border-amber-200 text-amber-700 focus:ring-2 focus:ring-amber-400 focus:bg-white' 
                              : 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed opacity-50'
                          }`}
                          value={grade.recovery ?? ''}
                          onChange={(e) => updateGrade(grade.id, 'recovery', e.target.value)}
                        />
                      </td>
                      <td className="px-3 py-4 text-center">
                        <span className={`text-sm font-black ${mfb >= 7.0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {mfb.toFixed(1)}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <button
                          onClick={() => removeSubject(grade.id)}
                          className="text-slate-300 hover:text-rose-500 transition-colors p-2"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        {grades.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center text-slate-300">
            <GraduationCap className="h-16 w-16 mb-4 opacity-10" />
            <p className="font-bold text-slate-400 text-sm">Nenhuma matéria no boletim.</p>
            <button onClick={addSubject} className="mt-4 text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 hover:text-blue-700 transition-colors">
              + Adicionar primeira
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
