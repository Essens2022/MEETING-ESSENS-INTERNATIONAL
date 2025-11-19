import React, { useState, useCallback } from 'react';
import { WelcomeScreen } from './components/WelcomeScreen';
import { RoomPage } from './components/RoomPage';
import { UserRole, MeetingCredentials } from './types';
import { fetchToken } from './services/api';

const App: React.FC = () => {
  const [credentials, setCredentials] = useState<MeetingCredentials | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleJoin = useCallback(async (
    name: string, 
    role: UserRole
  ) => {
    setError(null);
    const roomName = "CamIon123"; // Numele fix al camerei

    try {
      // Cerem token-ul de la serverul Vercel
      const data = await fetchToken(roomName, name, role);

      setCredentials({
        roomName,
        participantName: name,
        identity: name,
        token: data.token,
        serverUrl: data.serverUrl,
        role
      });

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'A apărut o eroare la conectare');
    }
  }, []);

  const handleLeave = useCallback(() => {
    setCredentials(null);
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-white font-inter">
      {!credentials ? (
        <WelcomeScreen onJoin={handleJoin} />
      ) : (
        <RoomPage credentials={credentials} onLeave={handleLeave} />
      )}
      
      {error && (
          <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-lg shadow-xl z-50 animate-bounce flex items-center gap-3">
              <span>{error}</span>
              <button onClick={() => setError(null)} className="font-bold hover:text-red-200">✕</button>
          </div>
      )}
    </div>
  );
};

export default App;