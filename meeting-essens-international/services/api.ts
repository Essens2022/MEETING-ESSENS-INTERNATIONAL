import { TokenResponse, AdminMuteRequest, UserRole } from '../types';

// Acum funcția cere token-ul de la Vercel (/api/token)
export const fetchToken = async (
    roomName: string, 
    participantName: string, 
    role: UserRole
): Promise<TokenResponse> => {
    const response = await fetch('/api/token', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            roomName,
            participantName,
            role
        }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch token');
    }

    return response.json();
};

// Placeholder pentru funcția locală (nu mai este folosită în producție)
export const generateLocalToken = async () => {
    throw new Error("Client-side token generation is disabled for production security.");
};

export const adminMuteParticipant = async (
    request: AdminMuteRequest
): Promise<void> => {
    console.log("Admin mute requested via UI logic");
};