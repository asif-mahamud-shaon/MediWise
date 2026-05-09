import { useEffect, useRef } from 'react';
import { FiPhoneCall, FiVideo, FiX } from 'react-icons/fi';

interface IncomingCallModalProps {
  callerName: string;
  callType: 'video' | 'audio';
  onAccept: () => void;
  onDecline: () => void;
}

export default function IncomingCallModal({ callerName, callType, onAccept, onDecline }: IncomingCallModalProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Play ringing sound
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2870/2870-preview.mp3'); 
    audio.loop = true;
    
    // Play with user interaction bypass attempt
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.log("Audio play blocked by browser:", error);
      });
    }
    
    audioRef.current = audio;

    const timeoutId = setTimeout(() => {
      onDecline();
    }, 45000);

    return () => {
      clearTimeout(timeoutId);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, [onDecline]);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 max-w-sm w-full text-center shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <div className="w-24 h-24 bg-teal-500/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
          <div className="w-16 h-16 bg-teal-500 rounded-full flex items-center justify-center text-white shadow-[0_0_30px_rgba(20,184,166,0.6)]">
            {callType === 'video' ? <FiVideo className="text-3xl" /> : <FiPhoneCall className="text-3xl" />}
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-2 truncate px-4">{callerName}</h2>
        <p className="text-teal-400 mb-8 font-medium">Incoming {callType} call...</p>
        
        <div className="flex items-center justify-center gap-8">
          <button 
            onClick={onDecline}
            className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center text-white shadow-lg transition-transform hover:scale-110 focus:outline-none"
            title="Decline"
          >
            <FiX className="text-3xl" />
          </button>
          
          <button 
            onClick={onAccept}
            className="w-16 h-16 rounded-full bg-green-500 hover:bg-green-600 flex items-center justify-center text-white shadow-lg transition-transform hover:scale-110 focus:outline-none"
            title="Accept"
          >
            {callType === 'video' ? <FiVideo className="text-2xl" /> : <FiPhoneCall className="text-2xl" />}
          </button>
        </div>
      </div>
    </div>
  );
}
