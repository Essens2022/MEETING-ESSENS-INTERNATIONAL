import React, { useState } from 'react';
import { UserRole } from '../types';
import { Video, Shield, Users, ArrowRight } from 'lucide-react';

interface WelcomeScreenProps {
  onJoin: (name: string, role: UserRole) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onJoin }) => {
  const [name, setName] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCode, setAdminCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsLoading(true);

    // Verificare simplă cod admin
    let role = UserRole.PARTICIPANT;
    if (isAdmin) {
        if (adminCode === 'Essens2022') {
            role = UserRole.MODERATOR;
        } else {
            alert('Cod de administrator incorect. Vei intra ca participant.');
            role = UserRole.PARTICIPANT;
        }
    }

    // Apelăm funcția din App.tsx
    await onJoin(name, role);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-900 p-4 relative overflow-hidden">
      
      <div className="absolute top-20 left-20 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl"></div>

      <div className="z-10 w-full max-w-md bg-slate-900/80 backdrop-blur-md p-8 rounded-2xl border border-slate-700 shadow-2xl">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 bg-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Video className="text-white h-8 w-8" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">MEETING ESSENS</h1>
          <p className="text-cyan-400 text-sm font-medium tracking-widest uppercase mt-1">International</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-slate-400 text-xs uppercase font-bold mb-2 ml-1">Numele tău</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Ion Popescu"
              className="w-full bg-slate-800 text-white border border-slate-600 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
              required
            />
          </div>

          {/* Role Toggle */}
          <div className="flex items-center justify-between bg-slate-800/50 p-3 rounded-lg border border-slate-700">
            <div className="flex items-center gap-2 text-slate-300 text-sm">
                {isAdmin ? <Shield size={16} className="text-cyan-400" /> : <Users size={16} />}
                <span>{isAdmin ? 'Mod Moderator' : 'Mod Participant'}</span>
            </div>
            <button
                type="button"
                onClick={() => setIsAdmin(!isAdmin)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isAdmin ? 'bg-cyan-600' : 'bg-slate-600'}`}
            >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ease-in-out ${isAdmin ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          {isAdmin && (
             <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="block text-slate-400 text-xs uppercase font-bold mb-2 ml-1">Cod Organizator</label>
                <input
                    type="password"
                    value={adminCode}
                    onChange={(e) => setAdminCode(e.target.value)}
                    placeholder="Cod secret"
                    className="w-full bg-slate-800 text-white border border-slate-600 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
             </div>
          )}

          <button
            type="submit"
            disabled={!name || isLoading}
            className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
          >
            {isLoading ? 'Se conectează...' : (
                <>Intră în Meeting <ArrowRight size={18} /></>
            )}
          </button>
        </form>
      </div>
      
      <div className="absolute bottom-4 text-slate-500 text-xs opacity-50">
        Secured by LiveKit Cloud
      </div>
    </div>
  );
};