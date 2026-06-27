import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PhoneOff, 
  Mic, 
  MicOff, 
  Video as VideoIcon, 
  VideoOff, 
  Maximize2, 
  Minimize2,
  Users,
  MoreVertical,
  X,
  UserPlus
} from 'lucide-react';

interface Participant {
  id: number | string;
  name: string;
  avatar: string;
  isMe?: boolean;
  isMuted?: boolean;
  isVideoOff?: boolean;
}

interface VideoCallViewProps {
  participants: Participant[];
  availableContacts: any[];
  onEndCall: () => void;
  incoming?: boolean;
  onAcceptCall?: () => void;
  onAddParticipant: (contact: any) => void;
}

export function VideoCallView({ participants, availableContacts, onEndCall, incoming = false, onAcceptCall, onAddParticipant }: VideoCallViewProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showAddList, setShowAddList] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    if (!incoming) {
      startCamera();
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [incoming]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera/mic:", err);
    }
  };

  const toggleMute = () => {
    if (stream) {
      stream.getAudioTracks().forEach(track => track.enabled = !isMuted);
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (stream) {
      stream.getVideoTracks().forEach(track => track.enabled = !isVideoOff);
      setIsVideoOff(!isVideoOff);
    }
  };

  if (incoming) {
    const caller = participants[0];
    return (
      <div className="fixed inset-0 z-[1000] bg-slate-900 flex flex-col items-center justify-center p-6">
        <div className="absolute inset-0 overflow-hidden opacity-20">
          <img src={caller.avatar} className="w-full h-full object-cover blur-3xl scale-125" alt="Background" />
        </div>
        
        <div className="relative z-10 flex flex-col items-center text-center">
          <motion.div 
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="relative"
          >
            <div className="absolute -inset-4 bg-indigo-500/20 rounded-full animate-ping" />
            <img src={caller.avatar} className="w-32 h-32 rounded-full border-4 border-indigo-500 shadow-2xl relative z-10" alt={caller.name} />
          </motion.div>
          
          <h2 className="mt-8 text-3xl font-bold text-white mb-2">{caller.name}</h2>
          <p className="text-indigo-300 font-medium tracking-wider uppercase text-xs">Incoming Video Call...</p>
          
          <div className="mt-16 flex items-center gap-8">
            <button 
              onClick={onEndCall}
              className="w-16 h-16 bg-rose-500 text-white rounded-full flex items-center justify-center shadow-xl hover:bg-rose-600 transition-colors"
            >
              <PhoneOff size={28} />
            </button>
            <button 
              onClick={onAcceptCall}
              className="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-xl hover:bg-emerald-600 transition-colors"
            >
              <VideoIcon size={28} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Grid layout logic based on number of participants (up to 6)
  const getGridClass = () => {
    const count = participants.length + (stream ? 1 : 0);
    if (count <= 1) return 'grid-cols-1';
    if (count <= 2) return 'grid-cols-1 sm:grid-cols-2';
    if (count <= 4) return 'grid-cols-2';
    return 'grid-cols-2 sm:grid-cols-3';
  };

  return (
    <div className={`fixed inset-0 z-[1000] bg-slate-950 flex flex-col ${isFullScreen ? '' : 'p-2 sm:p-4'}`}>
      <div className={`flex-1 grid ${getGridClass()} gap-2 sm:gap-4 overflow-hidden`}>
        {/* Local Stream (Self) */}
        <div className="relative bg-slate-900 rounded-3xl overflow-hidden group">
          {isVideoOff ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800">
              <div className="w-20 h-20 bg-slate-700 rounded-full flex items-center justify-center text-slate-500 mb-2">
                <VideoOff size={32} />
              </div>
              <span className="text-slate-500 text-sm font-bold uppercase tracking-widest">Video Off</span>
            </div>
          ) : (
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted 
              className="w-full h-full object-cover scale-x-[-1]"
            />
          )}
          <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-white text-xs font-bold uppercase tracking-tight">You</span>
            {isMuted && <MicOff size={12} className="text-rose-400 ml-1" />}
          </div>
        </div>

        {/* Remote Participants */}
        {participants.map((p) => (
          <div key={p.id} className="relative bg-slate-900 rounded-3xl overflow-hidden group shadow-2xl">
            <img src={p.avatar} className="w-full h-full object-cover" alt={p.name} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
              <span className="text-white text-xs font-bold uppercase tracking-tight">{p.name}</span>
              {p.isMuted && <MicOff size={12} className="text-rose-400 ml-1" />}
            </div>
          </div>
        ))}
      </div>

      {/* Call Controls */}
      <div className="h-24 sm:h-32 flex items-center justify-center gap-4 sm:gap-6 bg-slate-950/80 backdrop-blur-xl shrink-0">
        <button 
          onClick={toggleMute}
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition-all ${
            isMuted ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
        </button>
        
        <button 
          onClick={onEndCall}
          className="w-16 h-16 sm:w-20 sm:h-20 bg-rose-500 text-white rounded-full flex items-center justify-center shadow-2xl hover:bg-rose-600 active:scale-90 transition-all"
        >
          <PhoneOff size={28} />
        </button>
        
        <button 
          onClick={toggleVideo}
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition-all ${
            isVideoOff ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          {isVideoOff ? <VideoOff size={20} /> : <VideoIcon size={20} />}
        </button>

        {participants.length < 5 && (
          <button 
            onClick={() => setShowAddList(true)}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 transition-all shadow-lg"
            title="Add Participant"
          >
            <UserPlus size={20} />
          </button>
        )}

        <div className="hidden sm:flex h-10 w-px bg-slate-800 mx-2" />

        <button 
          onClick={() => setIsFullScreen(!isFullScreen)}
          className="hidden sm:flex w-12 h-12 rounded-full bg-slate-800 text-slate-300 items-center justify-center hover:bg-slate-700 transition-all"
        >
          {isFullScreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
        </button>
      </div>
      
      {/* Top Bar Info */}
      {!isFullScreen && (
        <div className="absolute top-8 left-0 right-0 flex justify-center px-6 pointer-events-none">
          <div className="bg-black/40 backdrop-blur-md px-6 py-2.5 rounded-full border border-white/10 flex items-center gap-4 pointer-events-auto shadow-2xl">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-indigo-400" />
              <span className="text-white text-xs font-bold tracking-widest uppercase">{participants.length + 1} participants</span>
            </div>
            <div className="w-px h-4 bg-white/20" />
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-white text-xs font-bold tracking-widest uppercase font-mono">00:42:15</span>
            </div>
          </div>
        </div>
      )}

      {/* Add Participant Modal */}
      <AnimatePresence>
        {showAddList && (
          <div className="fixed inset-0 z-[1100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <div>
                  <h3 className="text-white font-bold">Add Participant</h3>
                  <p className="text-slate-400 text-xs">Choose someone to join the call</p>
                </div>
                <button 
                  onClick={() => setShowAddList(false)}
                  className="p-2 text-slate-400 hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="max-h-[300px] overflow-y-auto p-2">
                {availableContacts.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-sm">
                    No more available contacts to add
                  </div>
                ) : (
                  availableContacts.map(contact => (
                    <button
                      key={contact.id}
                      onClick={() => {
                        onAddParticipant(contact);
                        setShowAddList(false);
                      }}
                      className="w-full flex items-center gap-4 p-3 hover:bg-white/5 rounded-2xl transition-colors text-left group"
                    >
                      <img src={contact.avatar} className="w-12 h-12 rounded-full border-2 border-transparent group-hover:border-indigo-500 transition-all" alt={contact.name} />
                      <div className="flex-1">
                        <p className="text-white font-bold text-sm">{contact.name}</p>
                        <p className="text-slate-500 text-xs">{contact.status || 'Active now'}</p>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-all">
                        <UserPlus size={16} />
                      </div>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
