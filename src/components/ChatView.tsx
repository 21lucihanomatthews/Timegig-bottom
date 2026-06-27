import * as React from 'react';
import { useState, useRef, useEffect, ChangeEvent, MouseEvent, TouchEvent } from 'react';
import { Search, Send, Smile, Paperclip, Video, ArrowLeft, CheckCheck, Play, Trash2, MapPin, Pencil, Check, X, Image as ImageIcon, Phone, PhoneCall, MoreVertical, ShieldCheck, FileText } from 'lucide-react';
import { UserProfile } from '../types';
const EMOJI_LIST = ['😀', '😂', '😍', '🤔', '👍', '🔥', '🚀', '🥳', '😎', '🎉', '✨', '🙌', '🌟', '😊', '🙌', '🙏', '💯', '🌈', '💖', '💡'];
import { motion, AnimatePresence, useAnimation } from 'motion/react';
import { VideoCallView } from './VideoCallView';

interface Contact {
  id: number;
  name: string;
  role: string;
  avatar: string;
  location: string;
  unread: number;
  idDocumentUrl?: string;
}

interface Message {
  id: number;
  sender: 'me' | 'other';
  type: 'text' | 'video' | 'emoji' | 'image';
  content: string;
  time: string;
  reaction?: string;
}

const INITIAL_CONTACTS: Contact[] = [
  { id: 1, name: 'Alice Walker', role: 'UI/UX Designer', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80', location: 'Remote', unread: 2 },
  { id: 2, name: 'David Chen', role: 'Plumber', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80', location: 'Gauteng', unread: 0 },
  { id: 3, name: 'Sarah Miller', role: 'Event Planner', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=300&q=80', location: 'Western Cape', unread: 0 },
  { id: 4, name: 'Marcus Johnson', role: 'Sound Engineer', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80', location: 'KwaZulu-Natal', unread: 1 },
  { id: 5, name: 'Studio M', role: 'Wedding Photography GiG', avatar: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=300&q=80', location: 'Western Cape', unread: 0 },
  { id: 6, name: 'TechStart', role: 'Frontend Developer GiG', avatar: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=300&q=80', location: 'Remote', unread: 0 },
];

const INITIAL_CONVERSATIONS: Record<number, Message[]> = {
  1: [
    { id: 101, sender: 'other', type: 'text', content: 'Hi there! I saw your project posting for the app design.', time: '10:15 AM' },
    { id: 102, sender: 'me', type: 'text', content: 'Hello Alice! Yes, we are looking for a Figma redesign.', time: '10:18 AM' },
    { id: 103, sender: 'other', type: 'text', content: 'Awesome! Here is a link to my portfolio design deck for you to check out: https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&q=80&w=600', time: '10:20 AM' },
  ],
  2: [
    { id: 201, sender: 'me', type: 'text', content: 'Hi David, are you available for emergency pipe repair in Sandton this Thursday?', time: 'Yesterday' },
    { id: 202, sender: 'other', type: 'text', content: 'Hi! Yes I am. My callout fee is R450 including the first hour.', time: 'Yesterday' },
  ],
  4: [
    { id: 401, sender: 'other', type: 'text', content: 'Hey! Are the PA system speakers still available?', time: '9:00 AM' },
  ],
};

interface MessageBubbleProps {
  key?: React.Key;
  msg: Message;
  isMe: boolean;
  senderName: string;
  avatar?: string;
  onReaction: (id: number, emoji: string) => void;
  onDelete: (id: number) => void;
  onEdit: (id: number, newContent: string) => void;
}

const MessageBubble = ({ msg, isMe, senderName, avatar, onReaction, onDelete, onEdit }: MessageBubbleProps) => {
  const [isPressing, setIsPressing] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(msg.content);
  const lastTap = useRef(0);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleEdit = () => {
    if (editValue.trim() && editValue !== msg.content) {
      onEdit(msg.id, editValue);
    }
    setIsEditing(false);
  };

  const handleDoubleTap = (e: MouseEvent | TouchEvent) => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      onReaction(msg.id, '👍');
    }
    lastTap.current = now;
  };

  const startPress = () => {
    setIsPressing(true);
    pressTimer.current = setTimeout(() => {
      setShowReactions(true);
      setIsPressing(false);
    }, 1000);
  };

  const endPress = () => {
    setIsPressing(false);
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
    }
  };

  const reactions = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

  return (
    <div className={`flex ${isMe ? 'flex-row-reverse' : 'flex-row'} items-start gap-2.5 px-4 py-2 group relative`}>
      {/* Avatar */}
      <div className="shrink-0">
        {avatar ? (
          <img 
            src={avatar} 
            alt={senderName} 
            className="w-9 h-9 rounded-lg object-cover shadow-sm border border-slate-200"
          />
        ) : (
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold shadow-sm ${
            isMe ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
          }`}>
            {senderName.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      {/* Message Content & Metadata */}
      <div className={`flex flex-col max-w-[75%] sm:max-w-[65%] ${isMe ? 'items-end' : 'items-start'}`}>
        <div className="relative">
          <AnimatePresence>
            {showReactions && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.5, y: 10 }}
                className={`absolute -top-12 ${isMe ? 'right-0' : 'left-0'} bg-white border border-slate-200 rounded-full shadow-lg p-1.5 flex items-center gap-1 z-50`}
              >
                {reactions.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => {
                      onReaction(msg.id, emoji);
                      setShowReactions(false);
                    }}
                    className="w-8 h-8 flex items-center justify-center hover:bg-slate-100 rounded-full transition-colors text-lg"
                  >
                    {emoji}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div 
            onClick={handleDoubleTap}
            onMouseDown={startPress}
            onMouseUp={endPress}
            onMouseLeave={endPress}
            onTouchStart={startPress}
            onTouchEnd={endPress}
            animate={{ scale: isPressing ? 0.98 : 1 }}
            className={`relative px-4 py-2.5 rounded-[24px] shadow-sm text-[13.5px] cursor-pointer select-none leading-relaxed break-words transition-all ${
            isMe 
              ? 'bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-tr-none' 
              : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
          }`}>
            {/* Cloud Tail Accents */}
            <div className={`absolute top-0 w-4 h-4 ${
              isMe ? '-right-1 bg-indigo-500' : '-left-1 bg-white border-l border-t border-slate-100'
            } rounded-full blur-[2px] opacity-60`} />
            <div className={`absolute -top-1 w-2 h-2 ${
              isMe ? 'right-1 bg-indigo-400' : 'left-1 bg-slate-50'
            } rounded-full blur-[1px] opacity-40`} />

            {msg.type === 'text' && (
              <div className="relative z-10">
                {isEditing ? (
                  <div className="flex flex-col gap-2 min-w-[120px]">
                    <textarea
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="bg-transparent border-none focus:ring-0 text-[13.5px] p-0 w-full resize-none min-h-[40px] text-white placeholder-white/60"
                      autoFocus
                    />
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => { setIsEditing(false); setEditValue(msg.content); }}
                        className="p-1 hover:bg-white/20 rounded-full transition-colors"
                      >
                        <X size={14} />
                      </button>
                      <button 
                        onClick={handleEdit}
                        className="p-1 hover:bg-white/20 rounded-full transition-colors"
                      >
                        <Check size={14} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                )}
              </div>
            )}
            
            {msg.type === 'image' && (
              <div className="relative z-10">
                <img 
                  src={msg.content} 
                  alt="Attached" 
                  className="rounded-md max-h-60 object-contain cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.open(msg.content, '_blank');
                  }}
                />
              </div>
            )}

            {msg.type === 'video' && (
              <div className="relative z-10">
                <video
                  src={msg.content}
                  controls
                  className="w-full max-h-60 rounded-md bg-black object-contain"
                  onMouseDown={(e) => e.stopPropagation()}
                />
              </div>
            )}

            {/* Reaction Badge */}
            <AnimatePresence>
              {msg.reaction && (
                <motion.div 
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className={`absolute -bottom-2 ${isMe ? 'left-0' : 'right-0'} bg-white border border-slate-100 rounded-full w-5 h-5 flex items-center justify-center text-[10px] shadow-sm z-20`}
                >
                  {msg.reaction}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Timestamp & Actions */}
        <div className={`flex items-center gap-3 mt-1 px-1 text-[10px] text-slate-400 font-medium ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
          <span>{msg.time}</span>
          {isMe && !isEditing && (
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsEditing(true)}
                className="px-2 py-0.5 bg-white hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-full transition-all flex items-center gap-1 border border-slate-100 shadow-sm"
              >
                <Pencil size={10} />
                <span>Edit</span>
              </button>
              <button 
                onClick={() => onDelete(msg.id)}
                className="px-2 py-0.5 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-full transition-all flex items-center gap-1 border border-slate-100 shadow-sm"
              >
                <Trash2 size={10} />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Click overlay to close reaction picker */}
      {showReactions && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setShowReactions(false)}
        />
      )}
    </div>
  );
};

interface MeetingRadarProps {
  progress: number;
  onArrive: () => void;
  active: boolean;
  myId: string | number;
  theirId: string | number;
  myPhoto: string;
  myIdDoc?: string;
  theirPhoto: string;
  theirIdDoc?: string;
}

const MeetingRadar = ({ progress, onArrive, active, myId, theirId, myPhoto, myIdDoc, theirPhoto, theirIdDoc }: MeetingRadarProps) => {
  if (!active) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.1 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center pointer-events-none p-4"
    >
      <div className="relative w-64 h-64 bg-white/60 backdrop-blur-xl rounded-full border border-white/50 shadow-2xl overflow-hidden mb-6">
        {/* Radar Background Waves */}
        <motion.div 
          animate={{ scale: [1, 2], opacity: [0.3, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeOut" }}
          className="absolute inset-0 border border-indigo-400/30 rounded-full"
        />
        <motion.div 
          animate={{ scale: [1, 2], opacity: [0.2, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeOut", delay: 1 }}
          className="absolute inset-0 border border-indigo-400/20 rounded-full"
        />

        {/* Meeting Path */}
        <svg className="absolute inset-0 w-full h-full p-12">
          <line 
            x1="10%" y1="50%" x2="90%" y2="50%" 
            stroke="rgba(79, 70, 229, 0.1)" 
            strokeWidth="2" 
            strokeDasharray="4 4" 
          />
        </svg>

        {/* User 1 (Me) */}
        <motion.div 
          style={{ left: `${15 + (progress * 35)}%`, top: '50%' }}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 z-20"
        >
          <div className="w-10 h-10 bg-indigo-600 rounded-full border-2 border-white shadow-lg flex items-center justify-center overflow-hidden">
            <img src={myPhoto} className="w-full h-full object-cover" alt="Me" />
          </div>
          <span className="text-[8px] font-bold text-indigo-700 bg-white/80 px-1 rounded shadow-sm">ID: {myId}</span>
        </motion.div>

        {/* User 2 (Them) */}
        <motion.div 
          style={{ left: `${85 - (progress * 35)}%`, top: '50%' }}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 z-20"
        >
          <div className="w-10 h-10 bg-slate-400 rounded-full border-2 border-white shadow-lg flex items-center justify-center overflow-hidden">
             <img src={theirPhoto} className="w-full h-full object-cover" alt="Them" />
          </div>
          <span className="text-[8px] font-bold text-slate-700 bg-white/80 px-1 rounded shadow-sm">ID: {theirId}</span>
        </motion.div>

        {/* Cloudy Highlight Circle */}
        {progress < 1 && (
          <motion.div
            style={{ 
              left: `${50}%`, 
              top: '50%',
              width: `${(1 - progress) * 160 + 40}px`,
              height: `${(1 - progress) * 160 + 40}px`,
            }}
            animate={{ 
              backgroundColor: ['rgba(99, 102, 241, 0.05)', 'rgba(99, 102, 241, 0.15)', 'rgba(99, 102, 241, 0.05)'],
              scale: [1, 1.05, 1],
            }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl border border-indigo-400/20"
          />
        )}

        {/* Status Text */}
        <div className="absolute bottom-10 left-0 right-0 text-center">
          <p className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest">
            {progress < 1 ? `Meeting in Progress (${Math.round((1-progress)*100)}m)` : 'Arrived!'}
          </p>
        </div>
      </div>

      {/* Security Verification Panel */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xs bg-white/90 backdrop-blur-xl border border-white/50 p-4 rounded-[2rem] shadow-2xl flex flex-col gap-3 pointer-events-auto"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-indigo-600" />
            <span className="text-[10px] font-bold text-slate-800 tracking-tight">Security Credentials</span>
          </div>
          <div className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[8px] font-bold rounded-full uppercase tracking-wider">Verified</div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* My Info */}
          <div className="space-y-2">
            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest text-center">Me</p>
            <div className="flex gap-2">
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-200">
                <img src={myPhoto} className="w-full h-full object-cover" alt="Me" />
              </div>
              <div className="w-10 h-10 rounded-xl border-2 border-dashed border-indigo-200 overflow-hidden flex items-center justify-center relative">
                {myIdDoc ? (
                  <img src={myIdDoc} className="w-full h-full object-cover" alt="ID Doc" />
                ) : (
                  <FileText size={16} className="text-indigo-400 opacity-50" />
                )}
                {myIdDoc && (
                  <div className="absolute -top-1 -right-1 bg-indigo-600 text-white p-0.5 rounded-full shadow-lg">
                    <Check size={6} strokeWidth={4} />
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Their Info */}
          <div className="space-y-2">
            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest text-center">Them</p>
            <div className="flex gap-2">
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-200">
                <img src={theirPhoto} className="w-full h-full object-cover" alt="Them" />
              </div>
              <div className="w-10 h-10 rounded-xl border-2 border-dashed border-slate-200 overflow-hidden flex items-center justify-center relative">
                {theirIdDoc ? (
                  <img src={theirIdDoc} className="w-full h-full object-cover" alt="ID Doc" />
                ) : (
                  <FileText size={16} className="text-slate-400 opacity-50" />
                )}
                {theirIdDoc && (
                  <div className="absolute -top-1 -right-1 bg-slate-600 text-white p-0.5 rounded-full shadow-lg">
                    <Check size={6} strokeWidth={4} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-indigo-50/50 p-1.5 rounded-xl text-center">
          <p className="text-[9px] text-indigo-600 font-medium leading-tight">Please ensure the person matches these details for a safe meet-up.</p>
        </div>
      </motion.div>
    </motion.div>
  );
};

// Removed misplaced import here

export function ChatView({ currentUser }: { currentUser: UserProfile }) {
  const [contacts, setContacts] = useState<Contact[]>(INITIAL_CONTACTS);
  const [userSearch, setUserSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<Contact | null>(null);
  const [conversations, setConversations] = useState<Record<number, Message[]>>(INITIAL_CONVERSATIONS);
  const [inputText, setInputText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showLocationRequest, setShowLocationRequest] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [meetingProgress, setMeetingProgress] = useState(0);
  const [meetingActive, setMeetingActive] = useState(false);
  const [blockedUsers, setBlockedUsers] = useState<number[]>([]);
  const [reportedUsers, setReportedUsers] = useState<number[]>([]);
  const [safetyWarnings, setSafetyWarnings] = useState<{ [key: string]: string }>({});

  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  const [isIncomingCall, setIsIncomingCall] = useState(false);
  const [callParticipants, setCallParticipants] = useState<any[]>([]);

  const toggleBlock = (userId: number) => {
    setBlockedUsers(prev => 
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const reportUser = (userId: number) => {
    if (!reportedUsers.includes(userId)) {
      setReportedUsers(prev => [...prev, userId]);
      alert("User has been reported to administrators for review.");
    }
  };

  const isBlocked = selectedUser ? blockedUsers.includes(selectedUser.id) : false;

  const checkMessageSafety = (content: string) => {
    const harmfulKeywords = ['illegal', 'scam', 'hack', 'password', 'abuse', 'hate'];
    const lowerContent = content.toLowerCase();
    if (harmfulKeywords.some(word => lowerContent.includes(word))) {
      return "Safety Alert: This message may contain harmful or prohibited content. Please be cautious.";
    }
    return null;
  };

  const getProfileTrustWarning = (user: Contact) => {
    const warnings = [];
    if (!user.avatar || user.avatar.includes('placeholder')) warnings.push("No profile picture");
    if (user.name.length < 3) warnings.push("Generic name");
    return warnings.length > 0 ? `Low-Trust Profile: ${warnings.join(', ')}` : null;
  };

  const requestLocation = () => {
    setShowLocationRequest(true);
  };

  const handleConfirmLocation = () => {
    if (navigator.geolocation) {
      const options = {
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: 0
      };

      navigator.geolocation.getCurrentPosition(
        () => {
          setShowLocationRequest(false);
          startMeeting();
        },
        (error) => {
          console.warn("Location access denied or unavailable, proceeding with simulation:", error.message);
          setShowLocationRequest(false);
          startMeeting();
        },
        options
      );
    } else {
      setShowLocationRequest(false);
      startMeeting();
    }
  };
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (meetingActive && meetingProgress < 1) {
      interval = setInterval(() => {
        setMeetingProgress(prev => {
          const next = prev + 0.01;
          if (next >= 1) {
            clearInterval(interval);
            
            // Play arrival sound
            try {
              const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
              const playTone = (freq: number, start: number, duration: number) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.frequency.setValueAtTime(freq, start);
                gain.gain.setValueAtTime(0, start);
                gain.gain.exponentialRampToValueAtTime(0.2, start + 0.05);
                gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
                osc.start(start);
                osc.stop(start + duration);
              };
              playTone(523.25, audioCtx.currentTime, 0.6); // C5
              playTone(659.25, audioCtx.currentTime + 0.1, 0.8); // E5
            } catch (e) {
              console.error('Audio context error:', e);
            }

            setTimeout(() => setMeetingActive(false), 3000);
            return 1;
          }
          return next;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [meetingActive, meetingProgress]);

  const startMeeting = () => {
    setMeetingProgress(0);
    setMeetingActive(true);
    
    if (selectedUser) {
      const newMessage: Message = {
        id: Date.now(),
        sender: 'me',
        type: 'text',
        content: `📍 Meeting requested! I'm on my way.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setConversations(prev => ({
        ...prev,
        [selectedUser.id]: [...(prev[selectedUser.id] || []), newMessage]
      }));
    }
  };

  const startVideoCall = () => {
    if (!selectedUser) return;
    setIsVideoCallActive(true);
    setCallParticipants([
      { id: selectedUser.id, name: selectedUser.name, avatar: selectedUser.avatar }
    ]);
  };

  const addCallParticipant = (contact: any) => {
    setCallParticipants(prev => [...prev, { id: contact.id, name: contact.name, avatar: contact.avatar }]);
  };

  const simulateIncomingCall = () => {
    const randomUser = INITIAL_CONTACTS[Math.floor(Math.random() * INITIAL_CONTACTS.length)];
    setIsIncomingCall(true);
    setCallParticipants([{ id: randomUser.id, name: randomUser.name, avatar: randomUser.avatar }]);
  };

  const endCall = () => {
    setIsVideoCallActive(false);
    setIsIncomingCall(false);
    setCallParticipants([]);
  };

  const acceptCall = () => {
    setIsIncomingCall(false);
    setIsVideoCallActive(true);
  };

  const filteredContacts = contacts.filter(c => 
    userSearch === '' || 
    c.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    c.role.toLowerCase().includes(userSearch.toLowerCase()) ||
    c.location.toLowerCase().includes(userSearch.toLowerCase())
  );

  const currentMessages = selectedUser ? (conversations[selectedUser.id] || []) : [];

  const availableToJoin = INITIAL_CONTACTS.filter(c => 
    !callParticipants.some(p => p.id === c.id) && 
    (!selectedUser || c.id !== selectedUser.id)
  );

  const handleReaction = (messageId: number, emoji: string) => {
    if (!selectedUser) return;
    setConversations(prev => ({
      ...prev,
      [selectedUser.id]: prev[selectedUser.id].map(msg => 
        msg.id === messageId ? { ...msg, reaction: msg.reaction === emoji ? undefined : emoji } : msg
      )
    }));
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentMessages.length, selectedUser]);

  // Handle pending chat from other views
  useEffect(() => {
    const pending = (window as any).pendingChat;
    if (pending) {
      const { name, avatar, initialMessage } = pending;
      
      // Check if contact already exists
      let contact = contacts.find(c => c.name === name);
      
      if (!contact) {
        // Create a new contact
        contact = {
          id: Date.now(),
          name,
          role: 'Inquiry',
          avatar,
          location: 'Remote',
          unread: 0
        };
        setContacts(prev => [contact!, ...prev]);
      }

      // Add initial message if it doesn't exist yet for this user
      if (initialMessage) {
        setConversations(prev => {
          const userMsgs = prev[contact!.id] || [];
          // Avoid duplicate initial messages
          if (userMsgs.some(m => m.content === initialMessage)) return prev;

          const newMessage: Message = {
            id: Date.now() + 1,
            sender: 'me',
            type: 'text',
            content: initialMessage,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          return {
            ...prev,
            [contact!.id]: [...userMsgs, newMessage]
          };
        });
      }

      setSelectedUser(contact);
      
      // Clear pending chat
      delete (window as any).pendingChat;
    }
  }, [contacts]);

  const handleSelectUser = (contact: Contact) => {
    setSelectedUser(contact);
    setShowEmojiPicker(false);
    // Mark as read
    setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, unread: 0 } : c));
  };

  const handleSendMessage = () => {
    if (!inputText.trim() || !selectedUser || isBlocked) return;

    const safetyWarning = checkMessageSafety(inputText);
    if (safetyWarning) {
      if (!confirm(`${safetyWarning}\n\nDo you still want to send this message?`)) {
        return;
      }
    }

    const newMessage: Message = {
      id: Date.now(),
      sender: 'me',
      type: 'text',
      content: inputText.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setConversations(prev => ({
      ...prev,
      [selectedUser.id]: [...(prev[selectedUser.id] || []), newMessage]
    }));
    setInputText('');
    setShowEmojiPicker(false);
  };

  const handleVideoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedUser) return;

    const videoUrl = URL.createObjectURL(file);
    const newMessage: Message = {
      id: Date.now(),
      sender: 'me',
      type: 'video',
      content: videoUrl,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setConversations(prev => ({
      ...prev,
      [selectedUser.id]: [...(prev[selectedUser.id] || []), newMessage]
    }));

    // Reset file input
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedUser) return;

    const imageUrl = URL.createObjectURL(file);
    const newMessage: Message = {
      id: Date.now(),
      sender: 'me',
      type: 'image',
      content: imageUrl,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setConversations(prev => ({
      ...prev,
      [selectedUser.id]: [...(prev[selectedUser.id] || []), newMessage]
    }));

    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  const handleDeleteMessage = (messageId: number) => {
    if (!selectedUser) return;
    setConversations(prev => ({
      ...prev,
      [selectedUser.id]: (prev[selectedUser.id] || []).filter(m => m.id !== messageId)
    }));
  };

  const handleEditMessage = (messageId: number, newContent: string) => {
    if (!selectedUser) return;
    setConversations(prev => ({
      ...prev,
      [selectedUser.id]: (prev[selectedUser.id] || []).map(m => 
        m.id === messageId ? { ...m, content: newContent } : m
      )
    }));
  };

  const handleEmojiClick = (emoji: string) => {
    setInputText(prev => prev + emoji);
  };

  return (
    <div className="flex h-full w-full bg-white overflow-hidden relative">
      {/* Left Sidebar: Users List */}
      <div className={`w-full md:w-80 lg:w-96 border-r border-slate-200 flex flex-col shrink-0 bg-slate-50/50 ${selectedUser ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-slate-200 bg-white">
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-lg font-bold text-slate-800">Messages</h2>
            <div className="flex items-center gap-1">
              <button 
                onClick={() => (window as any).setActiveTab?.('gigs')}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
                title="Back to GiGs"
              >
                <ArrowLeft size={20} />
              </button>
            </div>
          </div>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search users or GiG chats..."
              className="w-full pl-9 pr-3 py-2 bg-slate-100 border border-transparent focus:border-indigo-500 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {filteredContacts.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-sm">No users found</div>
          ) : (
            filteredContacts.map(contact => {
              const lastMsg = conversations[contact.id]?.[conversations[contact.id].length - 1];
              const isSelected = selectedUser?.id === contact.id;

              return (
                <div
                  key={contact.id}
                  onClick={() => handleSelectUser(contact)}
                  className={`p-4 flex items-center gap-3 cursor-pointer transition-colors ${isSelected ? 'bg-indigo-50/80 border-l-4 border-indigo-600' : 'hover:bg-white bg-white/50'}`}
                >
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      (window as any).viewProfile?.({
                        id: contact.id,
                        name: contact.name,
                        role: contact.role,
                        bio: `Connecting for ${contact.role} inquiry.`,
                        avatar: contact.avatar,
                        images: [contact.avatar],
                        location: contact.location,
                        province: 'Gauteng',
                        joinedDate: 'Early 2024',
                        privacy: 'public'
                      });
                    }}
                    className="relative shrink-0 group"
                  >
                    <img src={contact.avatar} alt={contact.name} className="w-12 h-12 rounded-full object-cover border border-slate-200 shadow-sm transition-all group-hover:ring-2 group-hover:ring-indigo-500" />
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></span>
                    <div className="absolute inset-0 bg-indigo-600/0 group-hover:bg-indigo-600/10 rounded-full transition-all"></div>
                  </button>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <h3 className="text-sm font-bold text-slate-900 truncate">{contact.name}</h3>
                      <span className="text-[10px] font-medium text-slate-400 shrink-0">{lastMsg?.time || ''}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate mb-1">{contact.role}</p>
                    <p className="text-xs text-slate-600 truncate">
                      {lastMsg ? (lastMsg.type === 'video' ? '📹 Video attachment' : lastMsg.content) : 'No messages yet'}
                    </p>
                  </div>

                  {contact.unread > 0 && (
                    <span className="w-5 h-5 bg-indigo-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center shrink-0">
                      {contact.unread}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Area: Conversation Pane */}
      <div className={`flex-1 flex flex-col bg-slate-50 relative ${!selectedUser ? 'hidden md:flex items-center justify-center' : 'flex'}`}>
        {!selectedUser ? (
          <div className="text-center text-slate-400 p-8">
            <Smile size={48} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">Select a user to start chatting</p>
          </div>
        ) : (
          <>
            {/* Active Chat Header */}
            <div className="px-6 py-3.5 bg-white border-b border-slate-200 flex items-center justify-between shadow-sm shrink-0 z-10">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedUser(null)}
                  className="md:hidden p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-full"
                >
                  <ArrowLeft size={20} />
                </button>
                <button 
                  onClick={() => (window as any).viewProfile?.({
                    id: selectedUser.id,
                    name: selectedUser.name,
                    role: selectedUser.role,
                    bio: `Connecting for ${selectedUser.role} inquiry.`,
                    avatar: selectedUser.avatar,
                    images: [selectedUser.avatar],
                    location: selectedUser.location,
                    province: 'Gauteng',
                    joinedDate: 'Early 2024',
                    privacy: 'public'
                  })}
                  className="relative group shrink-0"
                >
                  <img src={selectedUser.avatar} alt={selectedUser.name} className="w-10 h-10 rounded-full object-cover border border-slate-200 transition-all group-hover:ring-2 group-hover:ring-indigo-500" />
                  <div className="absolute inset-0 bg-indigo-600/0 group-hover:bg-indigo-600/10 rounded-full transition-all"></div>
                </button>
                  <div className="flex flex-col">
                    <h3 className="text-sm font-bold text-slate-900">{selectedUser.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                      <span>Online • {selectedUser.location}</span>
                      {getProfileTrustWarning(selectedUser) && (
                        <span className="text-rose-500 font-bold px-1.5 py-0.5 bg-rose-50 rounded-md ml-1 animate-pulse">
                          ⚠️ {getProfileTrustWarning(selectedUser)}
                        </span>
                      )}
                    </div>
                  </div>
              </div>

                {selectedUser && (
                  <div className="flex items-center gap-2 relative">
                    <button 
                      onClick={startVideoCall}
                      disabled={isBlocked}
                      className={`p-2 rounded-full transition-all ${isBlocked ? 'opacity-20' : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100'}`}
                      title="Video Call"
                    >
                      <Video size={18} />
                    </button>


                    <div className="relative">
                      <button 
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-all"
                        title="More options"
                      >
                        <MoreVertical size={18} />
                      </button>

                      <AnimatePresence>
                        {showUserMenu && (
                          <>
                            <div 
                              className="fixed inset-0 z-40" 
                              onClick={() => setShowUserMenu(false)}
                            />
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95, y: 10 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95, y: 10 }}
                              className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden py-1"
                            >
                              <button 
                                onClick={() => {
                                  toggleBlock(selectedUser.id);
                                  setShowUserMenu(false);
                                }}
                                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                              >
                                {isBlocked ? (
                                  <>
                                    <Check className="text-emerald-500" size={16} />
                                    <span>Unblock User</span>
                                  </>
                                ) : (
                                  <>
                                    <X className="text-rose-500" size={16} />
                                    <span>Block User</span>
                                  </>
                                )}
                              </button>
                              <button 
                                onClick={() => {
                                  reportUser(selectedUser.id);
                                  setShowUserMenu(false);
                                }}
                                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                              >
                                <Trash2 className="text-rose-500" size={16} />
                                <span>Report User</span>
                              </button>
                            </motion.div>
                          </>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                )}
                <button 
                  onClick={requestLocation}
                  disabled={meetingActive}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all text-xs font-bold ${
                    meetingActive 
                      ? 'bg-amber-50 text-amber-600 border border-amber-200' 
                      : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-100'
                  }`}
                >
                  <MapPin size={14} />
                  <span>{meetingActive ? 'Meeting Active' : 'Meet Up'}</span>
                </button>
              </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 relative">
              {!selectedUser ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-4">
                    <Smile size={40} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">Welcome to GigMarket Chat</h3>
                  <p className="text-sm text-slate-500 max-w-[240px]">Select a contact from the list to start a conversation or request a meet-up.</p>
                </div>
              ) : (
                <>
                  <AnimatePresence>
                    {meetingActive && selectedUser && (
                      <MeetingRadar 
                        active={meetingActive} 
                        progress={meetingProgress} 
                        onArrive={() => {}} 
                        myId={currentUser.walletId || currentUser.id}
                        theirId={selectedUser.id}
                        myPhoto="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100"
                        myIdDoc={currentUser.idDocumentUrl}
                        theirPhoto={selectedUser.image}
                        theirIdDoc={selectedUser.idDocumentUrl}
                      />
                    )}
                  </AnimatePresence>

                  {currentMessages.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 text-sm">
                      Send a message or video to start the conversation with {selectedUser.name}
                    </div>
                  ) : (
                    currentMessages.map((msg) => (
                      <MessageBubble 
                        key={msg.id} 
                        msg={msg}
                        isMe={msg.sender === 'me'}
                        senderName={msg.sender === 'me' ? 'You' : (selectedUser?.name || 'User')}
                        avatar={msg.sender === 'me' ? 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100' : selectedUser?.avatar}
                        onReaction={handleReaction}
                        onDelete={handleDeleteMessage}
                        onEdit={handleEditMessage}
                      />
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Emoji Picker Popover */}
            {showEmojiPicker && (
              <div className="absolute bottom-20 left-4 right-4 sm:left-6 sm:right-auto sm:w-96 h-80 bg-white border border-slate-200 rounded-3xl shadow-2xl z-30 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-200">
                <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600">500+ Emojis Collection</span>
                  <button onClick={() => setShowEmojiPicker(false)} className="text-xs text-slate-400 hover:text-slate-600 px-2 py-1 rounded-md hover:bg-slate-200">
                    Close
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-3 grid grid-cols-8 sm:grid-cols-8 gap-2 text-2xl select-none">
                  {EMOJI_LIST.map((emoji, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleEmojiClick(emoji)}
                      className="p-1.5 hover:bg-indigo-50 hover:scale-125 rounded-xl transition-all flex items-center justify-center aspect-square focus:outline-none"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Footer */}
            <div className={`p-3 sm:p-4 bg-white border-t border-slate-200 shrink-0 z-20 ${isBlocked ? 'opacity-50 pointer-events-none' : ''}`}>
              {isBlocked && (
                <div className="mb-2 text-center text-xs font-bold text-rose-500 bg-rose-50 py-2 rounded-lg">
                  You have blocked this user. Unblock to send messages.
                </div>
              )}
              {/* Location Permission Modal */}
              <AnimatePresence>
                {showLocationRequest && (
                  <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 20 }}
                      className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden"
                    >
                      <div className="p-6 text-center">
                        <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-600">
                          <MapPin size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Start Meet-Up?</h3>
                        <p className="text-sm text-slate-500 mb-4 leading-relaxed">
                          To meet up with {selectedUser?.name}, we need access to your GPS location to show your progress in real-time.
                        </p>
                        <div className="bg-amber-50 border border-amber-100 p-3 rounded-2xl mb-6 text-left">
                          <p className="text-[11px] text-amber-800 font-bold uppercase mb-1">Safety & Identification</p>
                          <p className="text-[12px] text-amber-700 leading-snug">
                            For your security, both your unique ID and {selectedUser?.name}'s ID will be displayed on the radar once the meet-up starts. This helps verify you are meeting the correct person.
                          </p>
                        </div>
                        <div className="flex flex-col gap-3">
                          <button 
                            onClick={handleConfirmLocation}
                            className="w-full py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                          >
                            Allow GPS Access
                          </button>
                          <button 
                            onClick={() => setShowLocationRequest(false)}
                            className="w-full py-3 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                          >
                            Maybe Later
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

              <div className="flex items-center gap-1 bg-slate-100 border border-transparent focus-within:border-indigo-500 focus-within:bg-white rounded-[2rem] transition-all p-1.5 shadow-sm">
                <input
                  type="file"
                  ref={videoInputRef}
                  onChange={handleVideoUpload}
                  accept="video/*"
                  className="hidden"
                />
                <input
                  type="file"
                  ref={imageInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />

                <div className="flex items-center">
                  <button
                    onClick={() => imageInputRef.current?.click()}
                    title="Send Image"
                    className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors flex items-center justify-center"
                  >
                    <ImageIcon size={18} />
                  </button>

                  <button
                    onClick={() => videoInputRef.current?.click()}
                    title="Send Video"
                    className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors flex items-center justify-center relative group"
                  >
                    <Video size={18} />
                  </button>

                  <button
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    title="Emojis"
                    className={`p-2 rounded-full transition-colors flex items-center justify-center ${showEmojiPicker ? 'bg-indigo-100 text-indigo-600' : 'text-slate-500 hover:text-indigo-600 hover:bg-indigo-50'}`}
                  >
                    <Smile size={18} />
                  </button>
                </div>

                <input
                  type="text"
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 py-1.5 px-3 bg-transparent border-none outline-none text-sm text-slate-800 placeholder-slate-400 focus:ring-0"
                />

                <button
                  onClick={handleSendMessage}
                  disabled={!inputText.trim()}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full transition-all font-bold text-xs shadow-sm ${
                    inputText.trim()
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span className="hidden sm:inline">Send</span>
                  <Send size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <AnimatePresence>
        {(isVideoCallActive || isIncomingCall) && (
          <VideoCallView 
            participants={callParticipants}
            availableContacts={availableToJoin}
            incoming={isIncomingCall}
            onEndCall={endCall}
            onAcceptCall={acceptCall}
            onAddParticipant={addCallParticipant}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
