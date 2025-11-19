import React, { useState } from 'react';
import { LiveKitRoom, useParticipants, RoomAudioRenderer, useRoomContext } from '@livekit/components-react';
import { Track } from 'livekit-client';
import { ParticipantTile } from './ParticipantTile';
import { Chat } from './Chat';
import { MeetingCredentials, UserRole } from '../types';
import { 
    Mic, MicOff, Video, VideoOff, Phone, 
    MessageSquare, Share2, StopCircle, Grid, AlertCircle
} from 'lucide-react';

interface RoomPageProps {
  credentials: MeetingCredentials;
  onLeave: () => void;
}

// Inner component to access RoomContext
const RoomContent: React.FC<{ 
    localRole: UserRole, 
    roomName: string, 
    onLeave: () => void 
}> = ({ localRole, roomName, onLeave }) => {
    const room = useRoomContext();
    const [isChatOpen, setIsChatOpen] = useState(false);

    // Get all participants for the list
    const participants = useParticipants();

    // Local media states
    const [micEnabled, setMicEnabled] = useState(true);
    const [camEnabled, setCamEnabled] = useState(true);
    const [screenShareEnabled, setScreenShareEnabled] = useState(false);

    const toggleMic = async () => {
        if (room.localParticipant) {
            const newState = !micEnabled;
            await room.localParticipant.setMicrophoneEnabled(newState);
            setMicEnabled(newState);
        }
    };

    const toggleCam = async () => {
        if (room.localParticipant) {
            const newState = !camEnabled;
            await room.localParticipant.setCameraEnabled(newState);
            setCamEnabled(newState);
        }
    };

    const toggleScreenShare = async () => {
        if (room.localParticipant) {
            try {
                const newState = !screenShareEnabled;
                await room.localParticipant.setScreenShareEnabled(newState);
                setScreenShareEnabled(newState);
            } catch (error: any) {
                console.error("Screen share error:", error);
                // Check for specific permission denied error or generic error
                alert("Nu s-a putut partaja ecranul. Asigură-te că browserul permite 'Screen Recording' sau 'Display Capture'.\n\nDetalii: " + (error.message || "Unknown error"));
                // Reset state if it failed
                setScreenShareEnabled(false);
            }
        }
    };

    const handleDisconnect = () => {
        room.disconnect();
        onLeave();
    };

    return (
        <div className="relative h-screen w-full bg-slate-900 overflow-hidden flex flex-col">
            {/* Header */}
            <div className="h-14 bg-slate-800 border-b border-slate-700 flex items-center justify-between px-4 z-20">
                <div className="flex items-center gap-2">
                    <div className="bg-cyan-600 p-1 rounded">
                        <Grid size={16} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-white font-semibold text-sm">{roomName}</h1>
                        <span className="text-xs text-slate-400 hidden sm:inline-block">ID: {room.name}</span>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                   <div className="bg-slate-700 px-3 py-1 rounded-full text-xs text-slate-300">
                        {participants.length} Participanți
                   </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex relative overflow-hidden">
                {/* Video Grid */}
                <div className={`flex-1 overflow-y-auto p-4 transition-all duration-300 ${isChatOpen ? 'mr-0 md:mr-80' : ''}`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-w-7xl mx-auto">
                        {/* Render all participants with video or placeholder */}
                        {participants.map((p) => (
                            <ParticipantTile 
                                key={p.identity} 
                                participant={p} 
                                localRole={localRole}
                                roomName={roomName}
                            />
                        ))}
                    </div>
                </div>

                {/* Sidebars (Chat or Participant List - simplified to just Chat for mobile friendliness in prompt) */}
                <Chat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
            </div>

            {/* Footer Controls */}
            <div className="h-20 bg-slate-800 border-t border-slate-700 flex items-center justify-center px-4 gap-2 sm:gap-4 z-30">
                {/* Audio */}
                <ControlBtn 
                    onClick={toggleMic} 
                    active={micEnabled} 
                    onIcon={<Mic size={20} />} 
                    offIcon={<MicOff size={20} />} 
                    label="Mute"
                />
                
                {/* Video */}
                <ControlBtn 
                    onClick={toggleCam} 
                    active={camEnabled} 
                    onIcon={<Video size={20} />} 
                    offIcon={<VideoOff size={20} />} 
                    label="Video" 
                />

                {/* Moderator Only: Screen Share */}
                {localRole === UserRole.MODERATOR && (
                    <ControlBtn 
                        onClick={toggleScreenShare} 
                        active={screenShareEnabled} 
                        onIcon={<Share2 size={20} />} 
                        offIcon={<StopCircle size={20} />} 
                        label="Share"
                        variant="secondary"
                    />
                )}

                {/* Chat Toggle */}
                <button 
                    onClick={() => setIsChatOpen(!isChatOpen)}
                    className={`flex flex-col items-center justify-center w-16 h-full gap-1 hover:bg-slate-700 rounded-lg transition-colors ${isChatOpen ? 'bg-slate-700 text-cyan-400' : 'text-slate-300'}`}
                >
                    <div className="relative">
                        <MessageSquare size={20} />
                        {/* Simple unread dot could go here */}
                    </div>
                    <span className="text-[10px]">Chat</span>
                </button>

                {/* Leave Button */}
                <button 
                    onClick={handleDisconnect}
                    className="flex flex-col items-center justify-center w-16 h-full gap-1 hover:bg-red-900/30 rounded-lg transition-colors group ml-2 sm:ml-8"
                >
                    <div className="bg-red-600 text-white p-2 rounded-xl group-hover:bg-red-500 transition-colors shadow-lg shadow-red-900/20">
                        <Phone size={20} className="rotate-[135deg]" />
                    </div>
                    <span className="text-[10px] text-red-400 font-medium group-hover:text-red-300">Ieși</span>
                </button>
            </div>
            
            <RoomAudioRenderer />
        </div>
    );
};

// Helper Button Component
const ControlBtn = ({ onClick, active, onIcon, offIcon, label, variant = 'primary' }: any) => {
    const isDanger = !active && variant === 'primary';
    
    return (
        <button 
            onClick={onClick}
            className={`flex flex-col items-center justify-center w-16 h-full gap-1 hover:bg-slate-700 rounded-lg transition-colors text-slate-300`}
        >
            <div className={`p-2 rounded-xl transition-all duration-200 ${
                active 
                ? 'bg-slate-600 text-white' 
                : 'bg-red-500/10 text-red-500 border border-red-500/50'
            }`}>
                {active ? onIcon : offIcon}
            </div>
            <span className="text-[10px]">{label}</span>
        </button>
    );
};

export const RoomPage: React.FC<RoomPageProps> = ({ credentials, onLeave }) => {
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      {error && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur">
            <div className="bg-slate-900 border border-red-500 p-6 rounded-xl max-w-md text-center shadow-2xl">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">Eroare de Conexiune</h3>
                <p className="text-slate-300 mb-6">{error}</p>
                <button 
                    onClick={onLeave}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium w-full"
                >
                    Înapoi la meniu
                </button>
            </div>
        </div>
      )}
      <LiveKitRoom
        video={true}
        audio={true}
        token={credentials.token}
        serverUrl={credentials.serverUrl}
        data-lk-theme="default"
        onDisconnected={onLeave}
        onError={(err) => setError(err.message || "Eroare necunoscută la conectare.")}
        style={{ height: '100vh' }}
      >
        <RoomContent 
            localRole={credentials.role} 
            roomName={credentials.roomName} 
            onLeave={onLeave} 
        />
      </LiveKitRoom>
    </>
  );
};