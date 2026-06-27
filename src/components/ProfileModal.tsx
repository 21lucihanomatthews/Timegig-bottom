import React, { useState, useEffect, useRef } from 'react';
import { X, MapPin, Calendar, Camera, Shield, ShieldOff, Eye, EyeOff, Mail, Phone, Edit2, CheckCircle2, Wallet, Coins, ArrowUpRight, ArrowDownLeft, QrCode, History, CreditCard, Send, Upload, FileText, Info, CheckCircle, XCircle, ShieldCheck, Check } from 'lucide-react';
import { UserProfile } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface CoinOption {
  id: string;
  coins: number;
  price: string;
  expiry: '30 days' | '90 days';
}

const COIN_OPTIONS: CoinOption[] = [
  { id: 'S1', coins: 50, price: 'R5', expiry: '30 days' },
  { id: 'S2', coins: 100, price: 'R10', expiry: '30 days' },
  { id: 'S3', coins: 200, price: 'R20', expiry: '30 days' },
  { id: 'L1', coins: 500, price: 'R35,00', expiry: '90 days' },
  { id: 'L2', coins: 1000, price: 'R50,00', expiry: '90 days' },
  { id: 'L3', coins: 2500, price: 'R99,99', expiry: '90 days' },
];

interface ProfileModalProps {
  user: UserProfile;
  isOwnProfile: boolean;
  onClose: () => void;
  onUpdate?: (updatedUser: UserProfile) => void;
  onSubmitTopup?: (coins: number, price: string, popUrl: string) => void;
  onTransfer?: (recipientId: string, amount: number) => void;
  initialTab?: 'info' | 'images' | 'privacy' | 'wallet' | 'verification' | 'security';
}

export function ProfileModal({ user, isOwnProfile, onClose, onUpdate, onSubmitTopup, onTransfer, initialTab = 'info' }: ProfileModalProps) {
  const [isEditing, setIsEditing] = useState(user.name === 'New User');
  const [editedUser, setEditedUser] = useState<UserProfile>({ ...user });
  const [activeTab, setActiveTab] = useState<'info' | 'images' | 'privacy' | 'wallet' | 'verification' | 'security'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  const [pin, setPin] = useState(user.loginPin || '');

  const photoInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    setIsUploadingPhoto(true);
    const readPromises = Array.from(files).map((file: any) => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result as string);
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readPromises).then(base64Images => {
      const updatedImages = [...(user.images || []), ...base64Images];
      setEditedUser(prev => ({ ...prev, images: updatedImages }));
      onUpdate?.({ ...user, images: updatedImages });
      setIsUploadingPhoto(false);
    });
  };

  const handleRemovePhoto = (indexToRemove: number) => {
    const updatedImages = user.images.filter((_, idx) => idx !== indexToRemove);
    setEditedUser(prev => ({ ...prev, images: updatedImages }));
    onUpdate?.({ ...user, images: updatedImages });
  };
  const [isPinVisible, setIsPinVisible] = useState(false);
  const [topupStep, setTopupStep] = useState<'none' | 'selection' | 'payment' | 'upload' | 'success'>('none');
  const [selectedOption, setSelectedOption] = useState<CoinOption | null>(null);
  const [popFile, setPopFile] = useState<File | null>(null);
  const [idFile, setIdFile] = useState<File | null>(null);
  const [isUploadingId, setIsUploadingId] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [transferAmount, setTransferAmount] = useState('');
  const [transferUser, setTransferUser] = useState('');
  const [copied, setCopied] = useState(false);
  const [transferError, setTransferError] = useState<string | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);

  const handleCopyId = () => {
    navigator.clipboard.writeText(user.walletId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    onUpdate?.(editedUser);
    setIsEditing(false);
  };

  const isProfileVisible = user.privacy === 'public' || isOwnProfile;

  return (
    <div className="fixed inset-0 bg-white z-[120] overflow-hidden flex flex-col">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="bg-white w-full h-full flex flex-col"
      >
        {/* Header/Cover */}
        <div className="relative h-32 bg-gradient-to-r from-indigo-500 to-purple-600">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white rounded-full transition-all z-10"
          >
            <X size={20} />
          </button>
        </div>

        {/* Profile Info Summary */}
        <div className="px-8 pb-4 relative">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 mb-6">
            <div className="relative group">
              <img 
                src={isEditing ? editedUser.profilePictureUrl : user.profilePictureUrl} 
                className="w-24 h-24 rounded-2xl border-4 border-white shadow-lg object-cover bg-white" 
                alt={user.name}
              />
              {isOwnProfile && (
                <>
                  <input 
                    type="file" 
                    id="profile-upload" 
                    className="hidden" 
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const url = URL.createObjectURL(file);
                        setEditedUser({ ...editedUser, profilePictureUrl: url });
                        if (!isEditing) setIsEditing(true);
                      }
                    }}
                  />
                  <label 
                    htmlFor="profile-upload"
                    className="absolute bottom-1 right-1 p-1.5 bg-indigo-600 text-white rounded-lg shadow-md cursor-pointer hover:bg-indigo-700 transition-colors"
                  >
                    <Camera size={12} />
                  </label>
                  
                  {/* Face Only Guidance */}
                  <div className="absolute -top-12 left-0 w-48 p-2 bg-slate-800 text-white text-[10px] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl z-20">
                    <div className="flex gap-2">
                      <div className="shrink-0 text-amber-400">✨</div>
                      <p><b>Face-only recommended:</b> Close-up photos build 4x more trust and help clients recognize you instantly.</p>
                    </div>
                    <div className="absolute -bottom-1 left-4 w-2 h-2 bg-slate-800 rotate-45"></div>
                  </div>
                </>
              )}
            </div>
            <div className="flex-1">
              {isEditing ? (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Your Name</label>
                    <input 
                      value={editedUser.name}
                      onChange={e => setEditedUser({ ...editedUser, name: e.target.value })}
                      className="text-xl font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 w-full outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="What should we call you?"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-bold text-slate-800">{user.name}</h2>
                    {user.isVerified && (
                      <div className="flex items-center justify-center w-5 h-5 bg-indigo-600 text-white rounded-full shadow-sm" title="Verified Account">
                        <Check size={12} strokeWidth={4} />
                      </div>
                    )}
                  </div>
                  <p className="text-indigo-600 font-medium">{user.role}</p>
                </>
              )}
            </div>
            {isOwnProfile && (
              <button 
                onClick={() => setIsEditing(!isEditing)}
                className={`px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
                  isEditing 
                    ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' 
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {isEditing ? <><CheckCircle2 size={16} /> Save Changes</> : <><Edit2 size={16} /> Edit Profile</>}
              </button>
            )}
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-6 border-b border-slate-100 mb-6 overflow-x-auto scrollbar-none">
            <button 
              onClick={() => setActiveTab('info')}
              className={`pb-3 text-sm font-bold transition-all relative shrink-0 ${activeTab === 'info' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              About
              {activeTab === 'info' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />}
            </button>
            <button 
              onClick={() => setActiveTab('images')}
              className={`pb-3 text-sm font-bold transition-all relative shrink-0 ${activeTab === 'images' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Photos
              {activeTab === 'images' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />}
            </button>
            {isOwnProfile && (
              <>
                <button 
                  onClick={() => setActiveTab('wallet')}
                  className={`pb-3 text-sm font-bold transition-all relative shrink-0 ${activeTab === 'wallet' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  Wallet
                  {activeTab === 'wallet' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />}
                </button>
                <button 
                  onClick={() => setActiveTab('verification')}
                  className={`pb-3 text-sm font-bold transition-all relative shrink-0 ${activeTab === 'verification' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  ID Verification
                  {activeTab === 'verification' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />}
                </button>
                <button 
                  onClick={() => setActiveTab('privacy')}
                  className={`pb-3 text-sm font-bold transition-all relative shrink-0 ${activeTab === 'privacy' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  Privacy
                  {activeTab === 'privacy' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />}
                </button>
                <button 
                  onClick={() => setActiveTab('security')}
                  className={`pb-3 text-sm font-bold transition-all relative shrink-0 ${activeTab === 'security' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  Security
                  {activeTab === 'security' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto px-8 pb-8">
          {!isProfileVisible && !isOwnProfile ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400">
              <ShieldOff size={48} className="mb-4 opacity-20" />
              <p className="font-bold">This profile is private</p>
              <p className="text-sm">You must be connected to view their full details.</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {activeTab === 'info' && (
                <motion.div 
                  key="info"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="space-y-6"
                >
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Biography</h3>
                    {isEditing ? (
                      <textarea 
                        value={editedUser.bio}
                        onChange={e => setEditedUser({ ...editedUser, bio: e.target.value })}
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm resize-none"
                        rows={4}
                      />
                    ) : (
                      <p className="text-slate-600 text-sm leading-relaxed">{user.bio}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-2xl flex items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                        <MapPin size={18} />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Location</p>
                        <p className="text-sm font-bold text-slate-700">{user.location}, {user.province}</p>
                      </div>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl flex items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                        <Calendar size={18} />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Joined</p>
                        <p className="text-sm font-bold text-slate-700">{user.joinedDate}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Hustle Status & Employment</h3>
                    {isEditing ? (
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">What is your current employment / side-hustle intent?</label>
                        <select
                          value={editedUser.employmentStatus || 'moonlighter'}
                          onChange={e => setEditedUser({ ...editedUser, employmentStatus: e.target.value })}
                          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm cursor-pointer text-slate-800 font-medium"
                        >
                          <option value="moonlighter">🌙 Employed - Seeking Side Gigs for Extra Cash</option>
                          <option value="freelancer">💼 Professional Full-Time Freelancer</option>
                          <option value="student">🎓 Student - Looking for part-time income</option>
                          <option value="unemployed">✨ Unemployed / Seeking Full-Time Opportunities</option>
                        </select>
                        <p className="text-[11px] text-slate-400 italic">
                          💡 Highlighting your status helps clients and employers understand your availability! Side Hustlers (Moonlighters) are primarily available after hours and weekends.
                        </p>
                      </div>
                    ) : (
                      <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl flex items-start gap-3">
                        <span className="text-xl">
                          {(user.employmentStatus || 'moonlighter') === 'moonlighter' ? '🌙' : 
                           user.employmentStatus === 'student' ? '🎓' : 
                           user.employmentStatus === 'freelancer' ? '💼' : '✨'}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-indigo-950 uppercase tracking-wide">
                            {(user.employmentStatus || 'moonlighter') === 'moonlighter' ? 'Employed Side-Hustler / Moonlighter' : 
                             user.employmentStatus === 'student' ? 'Student Hustler' : 
                             user.employmentStatus === 'freelancer' ? 'Full-Time Freelancer' : 'Seeking Opportunities'}
                          </p>
                          <p className="text-slate-600 text-xs mt-0.5 leading-relaxed">
                            {(user.employmentStatus || 'moonlighter') === 'moonlighter' ? 'I am employed full-time and am looking for part-time gigs during evenings & weekends to make extra cash.' : 
                             user.employmentStatus === 'student' ? 'I am a student searching for flexible gigs around my class schedule.' : 
                             user.employmentStatus === 'freelancer' ? 'I am an independent contractor available for projects and temporary contract work.' : 
                             'I am currently open to new career opportunities, project contracts, and immediate work.'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Contact Details</h3>
                    {isEditing ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">Email Address</label>
                          <div className="relative">
                            <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input 
                              type="email"
                              value={editedUser.contactEmail || ''}
                              onChange={e => setEditedUser({ ...editedUser, contactEmail: e.target.value })}
                              placeholder="your@email.com"
                              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">Phone Number</label>
                          <div className="relative">
                            <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input 
                              type="tel"
                              value={editedUser.contactPhone || ''}
                              onChange={e => setEditedUser({ ...editedUser, contactPhone: e.target.value })}
                              placeholder="+27 12 345 6789"
                              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center gap-3 text-slate-600">
                          <Mail size={16} className="text-slate-400" />
                          <span className="text-sm">{user.contactEmail || 'No email shared'}</span>
                        </div>
                        <div className="flex items-center gap-3 text-slate-600">
                          <Phone size={16} className="text-slate-400" />
                          <span className="text-sm">{user.contactPhone || 'No phone shared'}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'images' && (
                <motion.div 
                  key="images"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="grid grid-cols-2 sm:grid-cols-3 gap-4"
                >
                  {user.images.map((img, idx) => (
                    <div key={idx} className="aspect-square rounded-2xl overflow-hidden border border-slate-100 group relative shadow-sm">
                      <img src={img} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      {isOwnProfile && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemovePhoto(idx);
                          }}
                          className="absolute top-2 right-2 p-1.5 bg-rose-500 hover:bg-rose-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                          title="Delete photo"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                  {isOwnProfile && (
                    <>
                      <input 
                        type="file" 
                        ref={photoInputRef}
                        className="hidden" 
                        accept="image/*"
                        multiple
                        onChange={handlePhotoUpload}
                      />
                      <button 
                        onClick={() => photoInputRef.current?.click()}
                        disabled={isUploadingPhoto}
                        className="aspect-square rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-2 text-slate-400 hover:border-indigo-400 hover:text-indigo-500 hover:bg-indigo-50/30 transition-all cursor-pointer"
                      >
                        {isUploadingPhoto ? (
                          <div className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
                        ) : (
                          <Camera size={24} />
                        )}
                        <span className="text-xs font-bold">{isUploadingPhoto ? 'Uploading...' : 'Add Photo'}</span>
                      </button>
                    </>
                  )}
                </motion.div>
              )}

              {activeTab === 'wallet' && isOwnProfile && (
                <motion.div 
                  key="wallet"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {/* Top-up Flow Overlay */}
                  {topupStep !== 'none' && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="absolute inset-0 z-50 bg-white rounded-[2rem] p-8 flex flex-col"
                    >
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-slate-800">
                          {topupStep === 'selection' && 'Choose Coin Package'}
                          {topupStep === 'payment' && 'Bank Transfer Details'}
                          {topupStep === 'upload' && 'Submit Proof of Payment'}
                          {topupStep === 'success' && 'Request Submitted'}
                        </h3>
                        <button 
                          onClick={() => {
                            setTopupStep('none');
                            setSelectedOption(null);
                            setPopFile(null);
                          }}
                          className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                        >
                          <X size={20} className="text-slate-400" />
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                        {topupStep === 'selection' && (
                          <div className="space-y-6">
                            <div>
                              <p className="text-xs font-bold text-slate-400 uppercase mb-3 tracking-wider flex items-center gap-2">
                                <Info size={12} /> Expire after 30 days
                              </p>
                              <div className="grid grid-cols-1 gap-3">
                                {COIN_OPTIONS.filter(o => o.expiry === '30 days').map(option => (
                                  <button 
                                    key={option.id}
                                    onClick={() => {
                                      setSelectedOption(option);
                                      setTopupStep('payment');
                                    }}
                                    className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between hover:border-indigo-300 hover:bg-white transition-all group"
                                  >
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                                        <Coins size={20} />
                                      </div>
                                      <span className="font-bold text-slate-700">{option.coins} Coins</span>
                                    </div>
                                    <span className="font-bold text-indigo-600 group-hover:scale-110 transition-transform">{option.price}</span>
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <p className="text-xs font-bold text-slate-400 uppercase mb-3 tracking-wider flex items-center gap-2">
                                <Info size={12} /> Expire after 90 days
                              </p>
                              <div className="grid grid-cols-1 gap-3">
                                {COIN_OPTIONS.filter(o => o.expiry === '90 days').map(option => (
                                  <button 
                                    key={option.id}
                                    onClick={() => {
                                      setSelectedOption(option);
                                      setTopupStep('payment');
                                    }}
                                    className="p-4 bg-indigo-50/30 border border-indigo-100 rounded-2xl flex items-center justify-between hover:border-indigo-400 hover:bg-white transition-all group"
                                  >
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                                        <Coins size={20} />
                                      </div>
                                      <span className="font-bold text-slate-700">{option.coins} Coins</span>
                                    </div>
                                    <span className="font-bold text-indigo-600 group-hover:scale-110 transition-transform">{option.price}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {topupStep === 'payment' && selectedOption && (
                          <div className="space-y-6">
                            <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-200">
                              <p className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-wider">Capitec Bank Details</p>
                              <div className="space-y-4">
                                <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                                  <span className="text-sm text-slate-500">Account Name</span>
                                  <span className="text-sm font-bold text-slate-800">Matthews</span>
                                </div>
                                <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                                  <span className="text-sm text-slate-500">Account Number</span>
                                  <span className="text-sm font-bold text-slate-800 font-mono">1334067366</span>
                                </div>
                                <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                                  <span className="text-sm text-slate-500">Reference</span>
                                  <div className="flex flex-col items-end">
                                    <span className="text-sm font-bold text-indigo-600">{selectedOption.coins}c - {user.name.split(' ')[0]}</span>
                                    <p className="text-[10px] text-indigo-400 font-bold uppercase mt-1">Ref must be: {selectedOption.coins}c</p>
                                  </div>
                                </div>
                                <div className="flex justify-between items-center pt-1">
                                  <span className="text-sm text-slate-500">Amount to pay</span>
                                  <span className="text-lg font-bold text-emerald-600">{selectedOption.price}</span>
                                </div>
                              </div>
                            </div>

                            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex gap-3">
                              <Info size={18} className="text-amber-600 shrink-0 mt-0.5" />
                              <p className="text-xs text-amber-800 leading-relaxed">
                                Please ensure the reference is exactly <b>{selectedOption.coins}c</b> to avoid delays in processing your top-up.
                              </p>
                            </div>

                            <button 
                              onClick={() => setTopupStep('upload')}
                              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
                            >
                              <Upload size={18} />
                              I have paid, upload Proof
                            </button>
                          </div>
                        )}

                        {topupStep === 'upload' && (
                          <div className="space-y-6">
                            <div 
                              className={`h-48 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center gap-3 transition-all cursor-pointer ${
                                popFile ? 'border-emerald-400 bg-emerald-50 text-emerald-600' : 'border-slate-200 bg-slate-50 text-slate-400 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600'
                              }`}
                              onClick={() => document.getElementById('pop-upload')?.click()}
                            >
                              <input 
                                type="file" 
                                id="pop-upload" 
                                className="hidden" 
                                accept=".pdf,image/*"
                                onChange={(e) => setPopFile(e.target.files?.[0] || null)}
                              />
                              {popFile ? (
                                <>
                                  <FileText size={48} />
                                  <span className="text-sm font-bold">{popFile.name}</span>
                                  <button 
                                    className="text-[10px] uppercase font-bold text-emerald-700 hover:underline"
                                    onClick={(e) => { e.stopPropagation(); setPopFile(null); }}
                                  >
                                    Change File
                                  </button>
                                </>
                              ) : (
                                <>
                                  <Upload size={48} className="opacity-20" />
                                  <div className="text-center">
                                    <p className="text-sm font-bold">Click to upload POP</p>
                                    <p className="text-[10px] opacity-70 mt-1">PDF or Image (Max 5MB)</p>
                                  </div>
                                </>
                              )}
                            </div>

                            <button 
                              disabled={!popFile}
                              onClick={() => {
                                if (selectedOption && popFile) {
                                  onSubmitTopup?.(selectedOption.coins, selectedOption.price, URL.createObjectURL(popFile));
                                  setTopupStep('success');
                                }
                              }}
                              className={`w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 ${
                                popFile 
                                  ? 'bg-indigo-600 text-white shadow-lg hover:bg-indigo-700' 
                                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              Submit Verification
                            </button>
                          </div>
                        )}

                        {topupStep === 'success' && (
                          <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-8">
                            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-2">
                              <CheckCircle size={48} />
                            </div>
                            <h4 className="text-2xl font-bold text-slate-800">Payment Submitted!</h4>
                            <p className="text-sm text-slate-600 leading-relaxed max-w-xs mx-auto">
                              Thank you! Our team is verifying your payment. Your <b>{selectedOption?.coins} coins</b> will appear in your wallet within <b>10-15 minutes</b>.
                            </p>
                            <button 
                              onClick={() => {
                                setTopupStep('none');
                                setSelectedOption(null);
                                setPopFile(null);
                              }}
                              className="px-8 py-3 bg-slate-800 text-white rounded-xl font-bold text-sm hover:bg-slate-900 transition-all mt-4"
                            >
                              Return to Wallet
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {/* Balance Card */}
                  <div className="p-8 bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-[2rem] text-white shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                      <Wallet size={120} />
                    </div>
                    <div className="relative z-10">
                      <p className="text-indigo-100 text-sm font-medium mb-1">Available Balance</p>
                      <div className="flex items-center gap-3">
                        <Coins size={32} className="text-amber-400" />
                        <h3 className="text-4xl font-bold font-mono tracking-tight">{user.balance || 0}</h3>
                        <span className="text-indigo-200 font-bold self-end mb-1">COINS</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                      <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <CreditCard size={18} className="text-indigo-600" />
                        Top Up
                      </h4>
                      <button 
                        onClick={() => setTopupStep('selection')}
                        className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-md flex items-center justify-center gap-2"
                      >
                        Buy Coins
                      </button>
                    </div>

                    <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                      <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <QrCode size={18} className="text-indigo-600" />
                        Receive
                      </h4>
                      <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col items-center gap-2">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Your Wallet ID</p>
                        <p className="text-lg font-mono font-bold text-slate-800 tracking-wider">{user.walletId}</p>
                        <button 
                          onClick={handleCopyId}
                          className={`w-full py-2 rounded-lg font-bold text-xs transition-all ${copied ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        >
                          {copied ? 'Copied!' : 'Copy Code'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Transfer Section */}
                  <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                    <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <Send size={18} className="text-indigo-600" />
                      Transfer Coins
                    </h4>
                    
                    <AnimatePresence>
                      {transferError && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mb-3 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-xs font-bold flex items-center gap-2"
                        >
                          <XCircle size={14} />
                          {transferError}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="space-y-3">
                      <input 
                        value={transferUser}
                        onChange={e => {
                          setTransferUser(e.target.value);
                          setTransferError(null);
                        }}
                        placeholder="Recipient Wallet ID (e.g. WLT-XXXXXX)"
                        className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                      />
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Coins size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input 
                            type="number"
                            value={transferAmount}
                            onChange={e => {
                              setTransferAmount(e.target.value);
                              setTransferError(null);
                            }}
                            placeholder="Amount to send"
                            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                          />
                        </div>
                        <button 
                          onClick={() => {
                            const amount = parseInt(transferAmount);
                            if (transferUser === user.walletId) {
                              setTransferError('You cannot transfer coins to yourself');
                              setTimeout(() => setTransferError(null), 3000);
                              return;
                            }
                            if (amount && transferUser && (user.balance || 0) >= amount) {
                              onTransfer?.(transferUser, amount);
                              setTransferAmount('');
                              setTransferUser('');
                            } else if ((user.balance || 0) < amount) {
                              setTransferError('Insufficient balance');
                              setTimeout(() => setTransferError(null), 3000);
                            }
                          }}
                          className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold text-xs hover:bg-indigo-700 transition-all shadow-md"
                        >
                          Send Coins
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* History Preview */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center px-1">
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <History size={16} className="text-slate-400" />
                        Recent Transactions
                      </h4>
                      <button className="text-[10px] font-bold text-indigo-600 hover:underline uppercase tracking-wider">See All</button>
                    </div>
                    <div className="space-y-2">
                      {[
                        { type: 'received', from: 'Market Sale', amount: '+450', date: 'Today, 14:20', icon: ArrowDownLeft, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                        { type: 'sent', from: 'Design Service', amount: '-200', date: 'Yesterday, 09:15', icon: ArrowUpRight, color: 'text-rose-600', bg: 'bg-rose-50' }
                      ].map((tx, idx) => (
                        <div key={idx} className="p-4 bg-white border border-slate-100 rounded-2xl flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 ${tx.bg} ${tx.color} rounded-xl flex items-center justify-center`}>
                              <tx.icon size={18} />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-800">{tx.from}</p>
                              <p className="text-[10px] text-slate-400 font-medium">{tx.date}</p>
                            </div>
                          </div>
                          <p className={`text-sm font-bold font-mono ${tx.color}`}>{tx.amount}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'security' && isOwnProfile && (
                <motion.div 
                  key="security"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
                    <h3 className="text-lg font-bold text-slate-800">Login PIN</h3>
                    <p className="text-xs text-slate-500">Set a 4-digit PIN for quick access to your account if you forget your main login details.</p>
                    <div className="relative">
                      <input 
                        type={isPinVisible ? 'text' : 'password'}
                        value={pin}
                        onChange={e => setPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                        placeholder="0000"
                        className="w-full p-4 bg-white border border-slate-200 rounded-xl outline-none font-mono text-2xl tracking-widest text-center"
                        maxLength={4}
                      />
                      <button 
                        onClick={() => setIsPinVisible(!isPinVisible)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {isPinVisible ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                    <button 
                      onClick={() => {
                        onUpdate?.({ ...user, loginPin: pin });
                        alert("PIN Saved!");
                      }}
                      className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all"
                    >
                      Save PIN
                    </button>
                  </div>
                </motion.div>
              )}

              {activeTab === 'verification' && isOwnProfile && (
                <motion.div 
                  key="verification"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                        <Shield size={20} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-800">Account Verification</h3>
                        <p className="text-xs text-slate-500">Verify your identity to build trust and activate full features.</p>
                      </div>
                    </div>

                    {user.isVerified ? (
                      <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-4">
                        <div className="w-12 h-12 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg">
                          <Check size={24} strokeWidth={3} />
                        </div>
                        <div>
                          <p className="font-bold text-emerald-800">Verified Account</p>
                          <p className="text-xs text-emerald-600">Your identity has been confirmed. You now have a verification mark.</p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-4">
                          <div className="flex items-start gap-3">
                            <Info size={16} className="text-indigo-600 mt-1 shrink-0" />
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-slate-700">Why verify?</p>
                              <ul className="text-xs text-slate-500 space-y-1 list-disc pl-4">
                                <li>Receive a verification mark on your profile</li>
                                <li>Unlock full account activation</li>
                                <li>Appear higher in search results</li>
                                <li>Gain 4x more trust from potential clients</li>
                              </ul>
                            </div>
                          </div>

                          <div className="pt-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Upload ID Document</label>
                            <div 
                              className={`h-40 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-3 transition-all cursor-pointer ${
                                idFile ? 'border-emerald-400 bg-emerald-50 text-emerald-600' : 'border-slate-200 bg-slate-50 text-slate-400 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600'
                              }`}
                              onClick={() => document.getElementById('id-upload')?.click()}
                            >
                              <input 
                                type="file" 
                                id="id-upload" 
                                className="hidden" 
                                accept=".pdf,image/*"
                                onChange={(e) => setIdFile(e.target.files?.[0] || null)}
                              />
                              {idFile ? (
                                <>
                                  <FileText size={40} />
                                  <span className="text-xs font-bold">{idFile.name}</span>
                                  <button 
                                    className="text-[10px] uppercase font-bold text-emerald-700 hover:underline"
                                    onClick={(e) => { e.stopPropagation(); setIdFile(null); }}
                                  >
                                    Change File
                                  </button>
                                </>
                              ) : (
                                <>
                                  <Upload size={40} className="opacity-20" />
                                  <div className="text-center">
                                    <p className="text-sm font-bold">Click to upload ID/Passport</p>
                                    <p className="text-[10px] opacity-70 mt-1">PDF or Image (Max 5MB)</p>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {verificationError && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-3"
                          >
                            <XCircle size={20} className="text-rose-600 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-rose-800">Verification Failed</p>
                              <p className="text-xs text-rose-600">{verificationError}</p>
                            </div>
                          </motion.div>
                        )}

                        {uploadSuccess ? (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3"
                          >
                            <CheckCircle size={20} className="text-emerald-600" />
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-emerald-800">Verification Successful!</p>
                              <p className="text-xs text-emerald-600">Your ID document has been received and your account is now verified.</p>
                            </div>
                          </motion.div>
                        ) : (
                          <button 
                            disabled={!idFile || isUploadingId}
                            onClick={() => {
                              if (!idFile) return;
                              setIsUploadingId(true);
                              setVerificationError(null);

                              // Simulate processing
                              setTimeout(() => {
                                setIsUploadingId(false);
                                // Simple validation simulation
                                const isReal = Math.random() > 0.3; // 70% chance to be real
                                if (isReal) {
                                  setUploadSuccess(true);
                                  onUpdate?.({ 
                                    ...user, 
                                    isVerified: true, 
                                    idDocumentUrl: URL.createObjectURL(idFile) 
                                  });
                                } else {
                                  setVerificationError("Verification failed. Please ensure the document is clear and shows Name, Surname, and ID Number.");
                                }
                              }, 2000);
                            }}
                            className={`w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 ${
                              idFile && !isUploadingId
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700' 
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            {isUploadingId ? (
                              <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Submitting...
                              </>
                            ) : (
                              <>
                                <ShieldCheck size={20} />
                                Submit for Verification
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'privacy' && isOwnProfile && (
                <motion.div 
                  key="privacy"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <Shield size={20} className="text-indigo-600" />
                      Visibility Settings
                    </h3>
                    
                    <div className="space-y-4">
                      {[
                        { id: 'public', label: 'Public Profile', desc: 'Visible to everyone on the platform.', icon: Eye },
                        { id: 'private', label: 'Private Profile', desc: 'Only visible to users you have messaged.', icon: ShieldOff },
                        { id: 'hidden', label: 'Hidden Mode', desc: 'Your profile does not appear in search results.', icon: EyeOff }
                      ].map((option) => (
                        <button 
                          key={option.id}
                          onClick={() => setEditedUser({ ...editedUser, privacy: option.id as any })}
                          className={`w-full p-4 rounded-2xl flex items-center gap-4 border transition-all text-left ${
                            editedUser.privacy === option.id 
                              ? 'bg-white border-indigo-200 shadow-md ring-2 ring-indigo-500/10' 
                              : 'bg-slate-100/50 border-transparent hover:bg-white hover:border-slate-200'
                          }`}
                        >
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                            editedUser.privacy === option.id ? 'bg-indigo-600 text-white' : 'bg-white text-slate-400'
                          }`}>
                            <option.icon size={24} />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-slate-800">{option.label}</p>
                            <p className="text-xs text-slate-500">{option.desc}</p>
                          </div>
                          {editedUser.privacy === option.id && (
                            <div className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center">
                              <CheckCircle2 size={14} />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-6 bg-amber-50 rounded-[2rem] border border-amber-100">
                    <p className="text-xs text-amber-800 leading-relaxed font-medium">
                      Note: Setting your profile to private will hide your uploaded photos and detailed bio from the general public. 
                      Potential employers will still see your basic name and role when you apply for gigs.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
        
        {isEditing && (
          <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex gap-3">
            <button 
              onClick={() => {
                setEditedUser({ ...user });
                setIsEditing(false);
              }}
              className="flex-1 py-3 font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              className="flex-1 py-3 font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-lg"
            >
              Save Changes
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
