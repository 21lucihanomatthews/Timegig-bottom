import React, { useState, useEffect, useRef } from 'react';
import { Heart, MessageSquare, Share2, Send, Trash2, Image, Camera, X, ChevronLeft, ChevronRight, CheckCircle2, RefreshCw, Play, Plus, Film, ShieldAlert, Star, ExternalLink, MessageCircle, Check } from 'lucide-react';
import { TimelinePost, UserProfile, TimelineComment, TimelineShort, Seeker } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface TimelineViewProps {
  currentUser: UserProfile;
  onViewProfile?: (user: UserProfile) => void;
  seekers?: Seeker[];
}

export function TimelineView({ currentUser, onViewProfile, seekers = [] }: TimelineViewProps) {
  const [posts, setPosts] = useState<TimelinePost[]>([]);
  const [newPostText, setNewPostText] = useState('');
  const [postImages, setPostImages] = useState<string[]>([]);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});
  const [zoomedImage, setZoomedImage] = useState<{ post: TimelinePost, index: number } | null>(null);

  // Sharing states
  const [sharingPost, setSharingPost] = useState<TimelinePost | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  // Content safety states
  const [isExplicitWarningOpen, setIsExplicitWarningOpen] = useState(false);
  const [explicitWarningWord, setExplicitWarningWord] = useState('');

  // Explicit content filtering helper
  const EXPLICIT_WORDS = [
    'porn', 'sex', 'nude', 'naked', 'fuck', 'shit', 'bitch', 'asshole', 'bastard', 'cunt', 'dick', 'pussy', 'boobs', 'vulgar', 'explicit', 'adult', 'xxx'
  ];

  const containsExplicitContent = (text: string): string | null => {
    const normalized = text.toLowerCase();
    for (const word of EXPLICIT_WORDS) {
      const regex = new RegExp(`\\b${word}\\b`, 'i');
      if (regex.test(normalized)) {
        return word;
      }
    }
    return null;
  };

  const mapSeekerToProfile = (seeker: Seeker): UserProfile => {
    return {
      id: seeker.id,
      name: seeker.name,
      role: seeker.role,
      bio: seeker.bio || `I am a skilled ${seeker.role} based in ${seeker.location}. My hourly/daily rate is ${seeker.rate}. Rated ${seeker.rating} ⭐ by clients.`,
      profilePictureUrl: seeker.image,
      images: seeker.images || [seeker.image],
      location: seeker.location,
      province: seeker.province || 'Gauteng',
      joinedDate: 'Joined recently',
      privacy: 'public',
      walletId: `WLT-${seeker.id}`,
      balance: 100,
      isVerified: seeker.rating >= 4.5,
    };
  };

  const handleUserClick = (userId: string | number, userName: string, userAvatar: string) => {
    if (!onViewProfile) return;
    // Try to find the seeker profile first
    const foundSeeker = seekers.find(s => 
      s.id.toString() === userId.toString() || 
      s.name.toLowerCase() === userName.toLowerCase()
    );
    if (foundSeeker) {
      onViewProfile(mapSeekerToProfile(foundSeeker));
    } else {
      onViewProfile({
        id: userId,
        name: userName,
        role: 'Hustle Member',
        bio: `Professional Hustle community member. Welcome to my timeline portfolio! Feel free to reach out to collaborate.`,
        profilePictureUrl: userAvatar,
        images: [userAvatar],
        location: 'South Africa',
        province: 'Gauteng',
        joinedDate: 'Joined recently',
        privacy: 'public',
        walletId: `WLT-${userId}`,
        balance: 100,
        isVerified: true
      });
    }
  };

  // Shorts state hooks
  const [shorts, setShorts] = useState<TimelineShort[]>([]);
  const [isCreateShortOpen, setIsCreateShortOpen] = useState(false);
  const [viewingShortIndex, setViewingShortIndex] = useState<number | null>(null);
  
  // Create short form states
  const [newShortMedia, setNewShortMedia] = useState<string>('');
  const [newShortCaption, setNewShortCaption] = useState<string>('');
  const [isCameraForShortOpen, setIsCameraForShortOpen] = useState(false);
  const [isUploadingShortMedia, setIsUploadingShortMedia] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const shortFileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const shortVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const shortStreamRef = useRef<MediaStream | null>(null);

  // Default seed shorts
  const defaultShorts: TimelineShort[] = [
    {
      id: 'short-1',
      userId: 'user-barista',
      userName: 'Lebogang Nkosi',
      userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
      mediaUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=600',
      mediaType: 'image',
      caption: 'Brewing that fresh morning energy! ☕️ Leveling up my latte art tulip game today.',
      likesCount: 24,
      commentsCount: 3,
      timestamp: '2 hours ago'
    },
    {
      id: 'short-2',
      userId: 'user-barber',
      userName: 'Zola Ndlovu',
      userAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200',
      mediaUrl: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=600',
      mediaType: 'image',
      caption: 'Fresh fade for the weekend! Bookings are filling up fast ✂️💈 #barber #hustlesa',
      likesCount: 42,
      commentsCount: 7,
      timestamp: '4 hours ago'
    },
    {
      id: 'short-3',
      userId: 'user-detailer',
      userName: 'Jabulani Dube',
      userAvatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=200',
      mediaUrl: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&q=80&w=600',
      mediaType: 'image',
      caption: 'That mirror-shine clay-bar and hand wax polish is done. Brand new look! ✨🚘',
      likesCount: 19,
      commentsCount: 2,
      timestamp: 'Yesterday'
    },
    {
      id: 'short-4',
      userId: 'user-designer',
      userName: 'Naledi Dlamini',
      userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      mediaUrl: 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&q=80&w=600',
      mediaType: 'image',
      caption: 'Vibe check on this new mobile delivery mockup! Let me know if you like the neon blue details 📱🎨',
      likesCount: 56,
      commentsCount: 11,
      timestamp: '2 days ago'
    }
  ];

  // Default seed posts
  const defaultPosts: TimelinePost[] = [
    {
      id: 'seed-1',
      userId: 'user-seeker-1',
      userName: 'Kagiso Mokwena',
      userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
      content: 'Just finished editing the wedding album for my latest client in Pretoria! 📸 The lighting was perfect and they loved the sneak peeks. Swipe to see some of my favorite shots of the happy couple! Let me know what you think.',
      images: [
        'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=600'
      ],
      likes: ['me', 'user-2'],
      comments: [
        {
          id: 'c-1',
          userId: 'user-3',
          userName: 'Naledi Dlamini',
          userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
          content: 'This looks incredibly professional! Your editing style is so clean.',
          timestamp: '2 hours ago'
        },
        {
          id: 'c-2',
          userId: 'me',
          userName: currentUser.name,
          userAvatar: currentUser.profilePictureUrl,
          content: 'Wow, the colors are amazing!',
          timestamp: '1 hour ago'
        }
      ],
      timestamp: '4 hours ago'
    },
    {
      id: 'seed-2',
      userId: 'user-seeker-2',
      userName: 'Sipho Zuma',
      userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
      content: 'Any recommendations for high-quality wood varnish? Working on custom solid-oak stools for a local restaurant in Sandton. Loving how the wood grain is turning out! 🪵🪚 #Handmade #Carpentry',
      images: [
        'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&q=80&w=600'
      ],
      likes: ['user-4'],
      comments: [
        {
          id: 'c-3',
          userId: 'user-seeker-1',
          userName: 'Kagiso Mokwena',
          userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
          content: 'Try out the oil-based polyurethanes. They give a fantastic durable shine for restaurants!',
          timestamp: '1 hour ago'
        }
      ],
      timestamp: '6 hours ago'
    }
  ];

  // Load posts and shorts from localStorage
  useEffect(() => {
    const savedPosts = localStorage.getItem('timeline_posts');
    if (savedPosts) {
      try {
        setPosts(JSON.parse(savedPosts));
      } catch (e) {
        setPosts(defaultPosts);
      }
    } else {
      setPosts(defaultPosts);
      localStorage.setItem('timeline_posts', JSON.stringify(defaultPosts));
    }

    const savedShorts = localStorage.getItem('timeline_shorts');
    if (savedShorts) {
      try {
        setShorts(JSON.parse(savedShorts));
      } catch (e) {
        setShorts(defaultShorts);
      }
    } else {
      setShorts(defaultShorts);
      localStorage.setItem('timeline_shorts', JSON.stringify(defaultShorts));
    }
  }, []);

  // Save posts to localStorage
  const savePosts = (updatedPosts: TimelinePost[]) => {
    setPosts(updatedPosts);
    localStorage.setItem('timeline_posts', JSON.stringify(updatedPosts));
  };

  // Save shorts to localStorage
  const saveShorts = (updatedShorts: TimelineShort[]) => {
    setShorts(updatedShorts);
    localStorage.setItem('timeline_shorts', JSON.stringify(updatedShorts));
  };

  // Create post
  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim() && postImages.length === 0) return;

    // Check for explicit content
    const explicitWord = containsExplicitContent(newPostText);
    if (explicitWord) {
      setExplicitWarningWord(explicitWord);
      setIsExplicitWarningOpen(true);
      return;
    }

    const newPost: TimelinePost = {
      id: `post-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.profilePictureUrl,
      content: newPostText,
      images: postImages,
      likes: [],
      comments: [],
      timestamp: 'Just now'
    };

    const updated = [newPost, ...posts];
    savePosts(updated);
    setNewPostText('');
    setPostImages([]);
  };

  // Shorts management methods
  const handleShortMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingShortMedia(true);
    const file = files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewShortMedia(reader.result as string);
      setIsUploadingShortMedia(false);
    };
    reader.readAsDataURL(file);
  };

  const startShortCamera = async () => {
    setIsCameraForShortOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      shortStreamRef.current = stream;
      if (shortVideoRef.current) {
        shortVideoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Error accessing camera for short:', err);
      alert('Could not open camera. Please verify camera permissions.');
      setIsCameraForShortOpen(false);
    }
  };

  const stopShortCamera = () => {
    if (shortStreamRef.current) {
      shortStreamRef.current.getTracks().forEach(track => track.stop());
    }
    setIsCameraForShortOpen(false);
  };

  const captureShortImage = () => {
    if (shortVideoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = shortVideoRef.current.videoWidth;
      canvas.height = shortVideoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(shortVideoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setNewShortMedia(dataUrl);
      }
      stopShortCamera();
    }
  };

  const handleCreateShort = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newShortMedia) return;

    // Check for explicit content
    const explicitWord = containsExplicitContent(newShortCaption);
    if (explicitWord) {
      setExplicitWarningWord(explicitWord);
      setIsExplicitWarningOpen(true);
      return;
    }

    const newShort: TimelineShort = {
      id: `short-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.profilePictureUrl,
      mediaUrl: newShortMedia,
      mediaType: 'image',
      caption: newShortCaption.trim() || 'My Daily Hustle! ✨',
      likesCount: 0,
      commentsCount: 0,
      timestamp: 'Just now'
    };

    const updated = [newShort, ...shorts];
    saveShorts(updated);
    setNewShortMedia('');
    setNewShortCaption('');
    setIsCreateShortOpen(false);
  };

  const handleLikeShort = (shortId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const likedKey = `liked_short_${shortId}`;
    const isLiked = localStorage.getItem(likedKey) === 'true';

    const updated = shorts.map(s => {
      if (s.id === shortId) {
        return {
          ...s,
          likesCount: isLiked ? Math.max(0, s.likesCount - 1) : s.likesCount + 1
        };
      }
      return s;
    });

    if (isLiked) {
      localStorage.removeItem(likedKey);
    } else {
      localStorage.setItem(likedKey, 'true');
    }
    saveShorts(updated);
  };

  const handleDeleteShort = (shortId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete your Short?')) {
      const updated = shorts.filter(s => s.id !== shortId);
      saveShorts(updated);
      if (viewingShortIndex !== null) {
        setViewingShortIndex(null);
      }
    }
  };

  // Image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const promises = Array.from(files).map((file: any) => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result as string);
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(promises).then(base64s => {
      setPostImages(prev => [...prev, ...base64s].slice(0, 4)); // max 4 images
    });
  };

  // Camera integration
  const startCamera = async () => {
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      alert('Could not open camera. Please verify camera permissions.');
      setIsCameraOpen(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
  };

  const captureImage = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setPostImages(prev => [...prev, dataUrl].slice(0, 4));
      }
      stopCamera();
    }
  };

  const removeImage = (index: number) => {
    setPostImages(prev => prev.filter((_, i) => i !== index));
  };

  // Like toggle
  const handleLike = (postId: string) => {
    const updated = posts.map(post => {
      if (post.id === postId) {
        const hasLiked = post.likes.includes(currentUser.id.toString());
        const likes = hasLiked 
          ? post.likes.filter(id => id !== currentUser.id.toString())
          : [...post.likes, currentUser.id.toString()];
        return { ...post, likes };
      }
      return post;
    });
    savePosts(updated);
  };

  // Delete post
  const handleDeletePost = (postId: string) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      const updated = posts.filter(post => post.id !== postId);
      savePosts(updated);
    }
  };

  // Add Comment
  const handleAddComment = (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const commentText = commentInputs[postId];
    if (!commentText || !commentText.trim()) return;

    // Check for explicit content
    const explicitWord = containsExplicitContent(commentText);
    if (explicitWord) {
      setExplicitWarningWord(explicitWord);
      setIsExplicitWarningOpen(true);
      return;
    }

    const newComment: TimelineComment = {
      id: `comment-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.profilePictureUrl,
      content: commentText.trim(),
      timestamp: 'Just now'
    };

    const updated = posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          comments: [...post.comments, newComment]
        };
      }
      return post;
    });

    savePosts(updated);
    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
  };

  // Share post text
  const handleShare = (post: TimelinePost) => {
    setSharingPost(post);
    setCopiedShare(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-24">
      {/* Hustle Shorts Horizontal Bar */}
      <div id="shorts-bar" className="bg-white rounded-[2rem] p-5 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-4 px-1">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
            </span>
            <h3 className="text-base font-bold text-slate-800">Hustle Shorts</h3>
          </div>
          <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full flex items-center gap-1">
            <Film size={12} />
            Live Work
          </span>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none snap-x">
          {/* Create Short Button Card */}
          <div 
            onClick={() => setIsCreateShortOpen(true)}
            className="w-28 h-40 sm:w-32 sm:h-48 rounded-2xl bg-slate-50 border border-slate-100 hover:border-indigo-200 cursor-pointer overflow-hidden relative flex flex-col justify-end p-3 shrink-0 group transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 snap-start"
          >
            <div className="absolute inset-0 bg-slate-100/50 flex items-center justify-center">
              <img 
                src={currentUser.profilePictureUrl} 
                alt={currentUser.name} 
                className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-md group-hover:scale-105 transition-transform"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
              <span className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg border-2 border-white group-hover:bg-indigo-700 transition-colors">
                <Plus size={18} />
              </span>
            </div>
            <p className="text-[10px] font-bold text-white text-center z-10">Post Short</p>
          </div>

          {/* Seed/User Shorts Cards */}
          {shorts.map((short, idx) => {
            const likedKey = `liked_short_${short.id}`;
            const isLiked = localStorage.getItem(likedKey) === 'true';
            return (
              <div 
                key={short.id}
                onClick={() => setViewingShortIndex(idx)}
                className="w-28 h-40 sm:w-32 sm:h-48 rounded-2xl cursor-pointer overflow-hidden relative flex flex-col justify-end p-3 shrink-0 group transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 snap-start border border-slate-100"
              >
                <img 
                  src={short.mediaUrl} 
                  alt={short.caption} 
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/10 to-transparent" />
                
                {/* User avatar ring */}
                <div 
                  className="absolute top-2 left-2 z-20 cursor-pointer hover:scale-105 transition-transform"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUserClick(short.userId, short.userName, short.userAvatar);
                  }}
                  title={`View ${short.userName}'s profile`}
                >
                  <img 
                    src={short.userAvatar} 
                    alt={short.userName} 
                    className="w-7 h-7 rounded-full object-cover border-2 border-indigo-500 shadow-md"
                  />
                </div>

                {/* Info Overlay */}
                <div className="z-10 space-y-0.5">
                  <p className="text-[10px] font-bold text-white truncate drop-shadow-sm">{short.userName}</p>
                  <div className="flex items-center gap-1.5 text-[9px] font-semibold text-slate-300">
                    <span className="flex items-center gap-0.5 text-rose-400">
                      <Heart size={10} fill={isLiked ? "currentColor" : "none"} />
                      {short.likesCount}
                    </span>
                    <span>•</span>
                    <span>{short.timestamp}</span>
                  </div>
                </div>

                {/* Soft Play icon on hover */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/10">
                  <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm text-white flex items-center justify-center shadow-md">
                    <Play size={14} fill="currentColor" className="ml-0.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Create Post Card */}
      <div id="create-post-card" className="bg-white rounded-[2rem] p-5 shadow-sm border border-slate-100">
        <h3 className="text-base font-bold text-slate-800 mb-3 px-1">Share Your Hustle</h3>
        <form onSubmit={handleCreatePost} className="space-y-4">
          {/* Explicit Content Guideline Notice Banner */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 p-3 rounded-2xl text-[11px] text-slate-500 font-semibold mb-2">
            <ShieldAlert size={14} className="text-indigo-500 shrink-0" />
            <span>Professional standard guidelines: No explicit content or vulgar language is allowed on the timeline. Posts are monitored.</span>
          </div>

          <div className="flex gap-3">
            <img 
              src={currentUser.profilePictureUrl} 
              alt={currentUser.name} 
              className="w-10 h-10 rounded-full object-cover border border-slate-100 shrink-0"
            />
            <textarea
              value={newPostText}
              onChange={(e) => setNewPostText(e.target.value)}
              placeholder={`What's on your mind, ${currentUser.name.split(' ')[0]}? Share updates or new photos!`}
              className="flex-1 min-h-[80px] bg-slate-50 border border-slate-100 rounded-2xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-none text-slate-700"
            />
          </div>

          {/* Attached image previews */}
          {postImages.length > 0 && (
            <div className="grid grid-cols-4 gap-2 pl-13">
              {postImages.map((img, idx) => (
                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 group shadow-sm">
                  <img src={img} className="w-full h-full object-cover" />
                  <button 
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-1 right-1 p-1 bg-rose-500 text-white rounded-full hover:bg-rose-600 transition-colors shadow-md"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Camera View inside Form */}
          {isCameraOpen && (
            <div className="relative aspect-video bg-black rounded-2xl overflow-hidden shadow-inner pl-13">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-0 right-0 flex justify-center items-center gap-4 z-10">
                <button 
                  type="button"
                  onClick={stopCamera}
                  className="p-2 bg-slate-900/80 backdrop-blur-sm text-white rounded-full hover:bg-slate-950 transition-colors"
                >
                  <X size={18} />
                </button>
                <button 
                  type="button"
                  onClick={captureImage}
                  className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-all"
                >
                  <div className="w-10 h-10 border-2 border-slate-900 rounded-full" />
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-slate-50 pl-13">
            <div className="flex gap-1.5">
              <input 
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-xl transition-all text-xs font-bold"
              >
                <Image size={15} />
                <span>Add Photo</span>
              </button>
              <button
                type="button"
                onClick={startCamera}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 text-slate-600 hover:bg-slate-100 rounded-xl transition-all text-xs font-bold"
              >
                <Camera size={15} />
                <span>Camera</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={!newPostText.trim() && postImages.length === 0}
              className={`px-5 py-1.5 font-bold text-xs rounded-xl transition-all shadow-sm ${
                (!newPostText.trim() && postImages.length === 0)
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95'
              }`}
            >
              Post
            </button>
          </div>
        </form>
      </div>

      {/* Top Rated Seekers Section */}
      {seekers && seekers.length > 0 && (
        <div id="top-seekers-showcase" className="bg-slate-50 rounded-[2rem] p-5 border border-slate-100 space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-indigo-100 text-indigo-600 rounded-lg">
                <Star className="fill-indigo-600" size={16} />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-slate-800">Top Rated Seekers to Hire</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Rated highly by clients</p>
              </div>
            </div>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none snap-x">
            {seekers
              .filter(s => s.rating >= 4.5)
              .map((seeker) => (
                <div 
                  key={seeker.id}
                  className="w-64 bg-white rounded-2xl p-4 shadow-sm border border-slate-100 shrink-0 flex flex-col justify-between space-y-3 snap-start hover:shadow-md transition-all duration-300"
                >
                  <div className="flex items-start gap-3">
                    <img 
                      src={seeker.image} 
                      alt={seeker.name} 
                      onClick={() => handleUserClick(seeker.id, seeker.name, seeker.image)}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-100 cursor-pointer hover:ring-2 hover:ring-indigo-500 transition-all shrink-0"
                      title={`View ${seeker.name}'s profile`}
                    />
                    <div className="min-w-0 flex-1">
                      <h4 
                        onClick={() => handleUserClick(seeker.id, seeker.name, seeker.image)}
                        className="text-xs font-extrabold text-slate-800 truncate cursor-pointer hover:text-indigo-600 transition-colors"
                        title={`View ${seeker.name}'s profile`}
                      >
                        {seeker.name}
                      </h4>
                      <p className="text-[10px] text-slate-500 font-semibold truncate mt-0.5">{seeker.role}</p>
                      <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-amber-500">
                        <Star size={10} className="fill-current text-amber-500" />
                        <span>{seeker.rating}</span>
                        <span className="text-slate-300 font-normal">({seeker.reviews} reviews)</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-2.5 text-[11px] text-slate-600 line-clamp-2 min-h-[36px] italic">
                    "{seeker.bio || `Highly skilled professional service starting at ${seeker.rate}.`}"
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-50 text-[11px]">
                    <span className="font-extrabold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">{seeker.rate}</span>
                    <div className="flex gap-1.5">
                      <button 
                        type="button"
                        onClick={() => handleUserClick(seeker.id, seeker.name, seeker.image)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors"
                      >
                        Profile
                      </button>
                      <button 
                        type="button"
                        onClick={() => {
                          if (typeof (window as any).startChat === 'function') {
                            (window as any).startChat(
                              seeker.name, 
                              seeker.image, 
                              `Hi ${seeker.name.split(' ')[0]}! I saw your top-rated profile on the timeline and would like to hire you for your ${seeker.role} service.`
                            );
                          }
                        }}
                        className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-all shadow-sm flex items-center gap-0.5"
                      >
                        <MessageCircle size={10} />
                        <span>Hire Now</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Feed List */}
      <div id="posts-feed" className="space-y-4">
        <AnimatePresence initial={false}>
          {posts.map((post) => {
            const hasLiked = post.likes.includes(currentUser.id.toString());
            return (
              <motion.div 
                key={post.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="bg-white rounded-[2rem] p-5 shadow-sm border border-slate-100 space-y-4"
              >
                {/* Post Header */}
                <div className="flex items-center justify-between">
                  <div 
                    className="flex items-center gap-3 cursor-pointer group/user"
                    onClick={() => handleUserClick(post.userId, post.userName, post.userAvatar)}
                    title={`View ${post.userName}'s profile`}
                  >
                    <img 
                      src={post.userAvatar} 
                      alt={post.userName} 
                      className="w-10 h-10 rounded-full object-cover border border-slate-100 group-hover/user:ring-2 group-hover/user:ring-indigo-500 transition-all duration-200"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 group-hover/user:text-indigo-600 transition-colors">{post.userName}</h4>
                      <p className="text-[10px] text-slate-400 font-semibold">{post.timestamp}</p>
                    </div>
                  </div>

                  {post.userId === currentUser.id && (
                    <button 
                      onClick={() => handleDeletePost(post.id)}
                      className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-full transition-colors"
                      title="Delete post"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>

                {/* Content */}
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{post.content}</p>

                {/* Images grid */}
                {post.images && post.images.length > 0 && (
                  <div className={`grid gap-2 rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 ${
                    post.images.length === 1 ? 'grid-cols-1' : post.images.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                  }`}>
                    {post.images.map((img, i) => (
                      <div 
                        key={i} 
                        className="cursor-zoom-in overflow-hidden aspect-video sm:aspect-square relative group"
                        onClick={() => setZoomedImage({ post, index: i })}
                      >
                        <img 
                          src={img} 
                          alt={`Upload by ${post.userName}`} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Footer buttons & Likes info */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-50 text-xs">
                  <div className="flex gap-4">
                    <button 
                      onClick={() => handleLike(post.id)}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-xl transition-all font-bold ${
                        hasLiked 
                          ? 'bg-rose-50 text-rose-600' 
                          : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <Heart size={15} fill={hasLiked ? 'currentColor' : 'none'} className={hasLiked ? 'scale-110 transition-transform' : ''} />
                      <span>{post.likes.length} Likes</span>
                    </button>

                    <div className="flex items-center gap-1 bg-slate-50 text-slate-500 px-3 py-1.5 rounded-xl font-bold">
                      <MessageSquare size={15} />
                      <span>{post.comments.length} Comments</span>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleShare(post)}
                    className="flex items-center gap-1 bg-slate-50 text-slate-500 px-3 py-1.5 rounded-xl hover:bg-slate-100 transition-all font-bold"
                  >
                    <Share2 size={15} />
                    <span>Share</span>
                  </button>
                </div>

                {/* Comments section */}
                <div className="space-y-3 bg-slate-50/50 rounded-2xl p-3.5 border border-slate-50">
                  {post.comments.length > 0 && (
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {post.comments.map((comment) => (
                        <div key={comment.id} className="flex gap-2 text-xs">
                          <img 
                            src={comment.userAvatar} 
                            alt={comment.userName} 
                            onClick={() => handleUserClick(comment.userId, comment.userName, comment.userAvatar)}
                            className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-100 cursor-pointer hover:ring-2 hover:ring-indigo-500 transition-all duration-200"
                            title={`View ${comment.userName}'s profile`}
                          />
                          <div className="flex-1 bg-white border border-slate-100 p-2.5 rounded-2xl shadow-sm">
                            <div className="flex items-center justify-between mb-0.5">
                              <span 
                                onClick={() => handleUserClick(comment.userId, comment.userName, comment.userAvatar)}
                                className="font-bold text-slate-800 cursor-pointer hover:text-indigo-600 hover:underline transition-colors"
                                title={`View ${comment.userName}'s profile`}
                              >
                                {comment.userName}
                              </span>
                              <span className="text-[9px] text-slate-400 font-semibold">{comment.timestamp}</span>
                            </div>
                            <p className="text-slate-600 leading-relaxed">{comment.content}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add comment form */}
                  <form onSubmit={(e) => handleAddComment(post.id, e)} className="flex gap-2">
                    <img 
                      src={currentUser.profilePictureUrl} 
                      alt={currentUser.name} 
                      className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-100"
                    />
                    <div className="flex-1 flex gap-1 bg-white border border-slate-100 rounded-xl p-1 shadow-inner focus-within:ring-2 focus-within:ring-indigo-500 transition-all">
                      <input 
                        type="text"
                        placeholder="Write a comment..."
                        value={commentInputs[post.id] || ''}
                        onChange={(e) => setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                        className="flex-1 bg-transparent border-none px-2 py-1 text-xs focus:outline-none text-slate-700"
                      />
                      <button 
                        type="submit"
                        disabled={!(commentInputs[post.id] || '').trim()}
                        className={`p-1.5 rounded-lg transition-colors ${
                          (commentInputs[post.id] || '').trim() 
                            ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                            : 'text-slate-300'
                        }`}
                      >
                        <Send size={12} />
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Full-screen Image Zoom Carousel Overlay */}
      {zoomedImage && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[150] flex flex-col justify-between p-4" onClick={() => setZoomedImage(null)}>
          <div className="flex justify-between items-center text-white p-2">
            <div>
              <p className="font-bold text-sm">{zoomedImage.post.userName}</p>
              <p className="text-xs text-white/60">{zoomedImage.post.timestamp}</p>
            </div>
            <button onClick={() => setZoomedImage(null)} className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center max-w-4xl mx-auto w-full" onClick={(e) => e.stopPropagation()}>
            <img 
              src={zoomedImage.post.images[zoomedImage.index]} 
              alt="Zoomed" 
              className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl" 
            />

            {zoomedImage.post.images.length > 1 && (
              <>
                <button 
                  onClick={() => setZoomedImage(prev => {
                    if (!prev) return null;
                    const prevIndex = prev.index === 0 ? prev.post.images.length - 1 : prev.index - 1;
                    return { ...prev, index: prevIndex };
                  })}
                  className="absolute left-2 p-2.5 bg-black/50 text-white rounded-full hover:bg-black/75 transition-all"
                >
                  <ChevronLeft size={24} />
                </button>
                <button 
                  onClick={() => setZoomedImage(prev => {
                    if (!prev) return null;
                    const nextIndex = prev.index === prev.post.images.length - 1 ? 0 : prev.index + 1;
                    return { ...prev, index: nextIndex };
                  })}
                  className="absolute right-2 p-2.5 bg-black/50 text-white rounded-full hover:bg-black/75 transition-all"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}
          </div>

          <div className="text-white text-center text-sm p-4 max-w-2xl mx-auto">
            <p className="line-clamp-2">{zoomedImage.post.content}</p>
          </div>
        </div>
      )}

      {/* Create Short Modal */}
      <AnimatePresence>
        {isCreateShortOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <Film className="text-indigo-600" size={20} />
                  <h3 className="text-base font-bold text-slate-800">Post a Hustle Short</h3>
                </div>
                <button 
                  onClick={() => {
                    stopShortCamera();
                    setIsCreateShortOpen(false);
                    setNewShortMedia('');
                    setNewShortCaption('');
                  }} 
                  className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-full transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-5 flex-1">
                {/* Media Preview / Drag Area */}
                {!newShortMedia && !isCameraForShortOpen ? (
                  <div className="space-y-3">
                    <input 
                      type="file"
                      ref={shortFileInputRef}
                      className="hidden"
                      accept="image/*"
                      onChange={handleShortMediaUpload}
                    />
                    <div 
                      onClick={() => shortFileInputRef.current?.click()}
                      className="aspect-[3/4] rounded-2xl border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50 flex flex-col items-center justify-center gap-3 text-slate-400 cursor-pointer hover:bg-indigo-50/10 transition-all p-4 text-center group"
                    >
                      <span className="p-3 bg-indigo-50 text-indigo-600 rounded-full group-hover:scale-110 transition-transform">
                        <Film size={24} />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-slate-700">Upload high-quality photo</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Vertical 9:16 portrait works best</p>
                      </div>
                    </div>

                    <div className="text-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">or capture live</span>
                    </div>

                    <button
                      type="button"
                      onClick={startShortCamera}
                      className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border border-slate-100 transition-all"
                    >
                      <Camera size={16} className="text-indigo-600" />
                      <span>Open Selfie Camera</span>
                    </button>
                  </div>
                ) : isCameraForShortOpen ? (
                  <div className="relative aspect-[3/4] bg-black rounded-2xl overflow-hidden shadow-inner">
                    <video 
                      ref={shortVideoRef} 
                      autoPlay 
                      playsInline 
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center items-center gap-4 z-10">
                      <button 
                        type="button"
                        onClick={stopShortCamera}
                        className="p-2.5 bg-slate-900/80 backdrop-blur-sm text-white rounded-full hover:bg-slate-950 transition-colors"
                      >
                        <X size={16} />
                      </button>
                      <button 
                        type="button"
                        onClick={captureShortImage}
                        className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-all"
                      >
                        <div className="w-10 h-10 border-2 border-slate-900 rounded-full" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="relative aspect-[3/4] bg-slate-50 rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
                    <img src={newShortMedia} className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => setNewShortMedia('')}
                      className="absolute top-3 right-3 p-1.5 bg-rose-500 text-white rounded-full hover:bg-rose-600 transition-colors shadow-md"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {/* Caption input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 px-1">Describe your work / caption</label>
                  <textarea
                    value={newShortCaption}
                    onChange={(e) => setNewShortCaption(e.target.value)}
                    placeholder="E.g., Getting those crispy lines done! 💈 #haircut #fresh"
                    className="w-full min-h-[70px] bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-none text-slate-700"
                  />
                </div>
              </div>

              <div className="p-6 border-t border-slate-50 bg-slate-50/30 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    stopShortCamera();
                    setIsCreateShortOpen(false);
                    setNewShortMedia('');
                    setNewShortCaption('');
                  }}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCreateShort}
                  disabled={!newShortMedia || isUploadingShortMedia}
                  className={`flex-1 py-3 font-bold text-xs rounded-xl transition-all shadow-sm ${
                    !newShortMedia 
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95'
                  }`}
                >
                  Post Short
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Immersive Vertical Shorts Player Modal */}
      <AnimatePresence>
        {viewingShortIndex !== null && shorts[viewingShortIndex] && (
          <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-[160] flex items-center justify-center p-0 sm:p-4" onClick={() => setViewingShortIndex(null)}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md h-full sm:h-[85vh] sm:rounded-3xl overflow-hidden bg-slate-950 flex flex-col justify-between shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Cover background image */}
              <div className="absolute inset-0 z-0">
                <img 
                  src={shorts[viewingShortIndex].mediaUrl} 
                  alt="Short" 
                  className="w-full h-full object-cover select-none"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />
              </div>

              {/* Top Controls Overlay */}
              <div className="relative z-10 p-4 flex items-center justify-between">
                <div 
                  className="flex items-center gap-2 cursor-pointer group/user"
                  onClick={() => {
                    const authorId = shorts[viewingShortIndex].userId;
                    const authorName = shorts[viewingShortIndex].userName;
                    const authorAvatar = shorts[viewingShortIndex].userAvatar;
                    setViewingShortIndex(null);
                    handleUserClick(authorId, authorName, authorAvatar);
                  }}
                  title={`View ${shorts[viewingShortIndex].userName}'s profile`}
                >
                  <img 
                    src={shorts[viewingShortIndex].userAvatar} 
                    alt={shorts[viewingShortIndex].userName} 
                    className="w-9 h-9 rounded-full object-cover border-2 border-indigo-500 shadow-md group-hover/user:ring-2 group-hover/user:ring-indigo-300 transition-all"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-white drop-shadow group-hover/user:text-indigo-300 transition-colors">{shorts[viewingShortIndex].userName}</h4>
                    <p className="text-[10px] text-slate-300 font-semibold">{shorts[viewingShortIndex].timestamp}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {shorts[viewingShortIndex].userId === currentUser.id && (
                    <button 
                      onClick={(e) => handleDeleteShort(shorts[viewingShortIndex].id, e)}
                      className="p-2 bg-black/40 hover:bg-rose-600/80 text-white rounded-full transition-all"
                      title="Delete short"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                  <button 
                    onClick={() => setViewingShortIndex(null)}
                    className="p-2 bg-black/40 hover:bg-white/20 text-white rounded-full transition-all"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Navigation Arrows for desktop/tablet layout */}
              <div className="absolute left-2 right-2 top-1/2 -translate-y-1/2 z-10 flex justify-between pointer-events-none">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setViewingShortIndex(prev => {
                      if (prev === null) return null;
                      return prev === 0 ? shorts.length - 1 : prev - 1;
                    });
                  }}
                  className="p-2 rounded-full bg-black/40 hover:bg-black/60 text-white hover:scale-105 active:scale-95 transition-all pointer-events-auto"
                  title="Previous Short"
                >
                  <ChevronLeft size={24} />
                </button>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setViewingShortIndex(prev => {
                      if (prev === null) return null;
                      return prev === shorts.length - 1 ? 0 : prev + 1;
                    });
                  }}
                  className="p-2 rounded-full bg-black/40 hover:bg-black/60 text-white hover:scale-105 active:scale-95 transition-all pointer-events-auto"
                  title="Next Short"
                >
                  <ChevronRight size={24} />
                </button>
              </div>

              {/* Bottom Info Overlay */}
              <div className="relative z-10 p-5 space-y-4 bg-gradient-to-t from-black/90 to-transparent pt-20">
                <p className="text-sm text-white font-medium leading-relaxed drop-shadow-sm whitespace-pre-line">
                  {shorts[viewingShortIndex].caption}
                </p>

                <div className="flex items-center gap-4 border-t border-white/10 pt-3">
                  {/* Like Button */}
                  <button 
                    onClick={(e) => handleLikeShort(shorts[viewingShortIndex].id, e)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                      localStorage.getItem(`liked_short_${shorts[viewingShortIndex].id}`) === 'true'
                        ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    <Heart 
                      size={16} 
                      fill={localStorage.getItem(`liked_short_${shorts[viewingShortIndex].id}`) === 'true' ? "currentColor" : "none"} 
                    />
                    <span>{shorts[viewingShortIndex].likesCount} Likes</span>
                  </button>

                  <span className="text-xs font-bold text-slate-300 bg-white/5 px-3.5 py-1.5 rounded-full">
                    {shorts[viewingShortIndex].commentsCount} Comments
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Safety/Explicit Content Warning Modal */}
      <AnimatePresence>
        {isExplicitWarningOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[2rem] w-full max-w-sm overflow-hidden shadow-2xl border border-slate-100 p-6 text-center space-y-4"
            >
              <div className="w-14 h-14 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <ShieldAlert size={30} />
              </div>
              
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-slate-800">Content Standard Warning</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Your content contains terms ("<span className="font-extrabold text-rose-500">{explicitWarningWord}</span>") that violate our community standard guidelines. Explicit content and vulgar language are strictly prohibited to ensure a professional and safe workspace.
                </p>
              </div>

              <button
                onClick={() => {
                  setIsExplicitWarningOpen(false);
                  setExplicitWarningWord('');
                }}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-950 text-white font-bold text-xs rounded-xl transition-all shadow-sm"
              >
                Got it, I'll revise
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Social Sharing Popover Modal */}
      <AnimatePresence>
        {sharingPost && (
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[180] flex items-center justify-center p-4"
            onClick={() => setSharingPost(null)}
          >
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="bg-white rounded-[2.5rem] w-full max-w-sm overflow-hidden shadow-2xl border border-slate-100 p-6 space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-50">
                <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                  <Share2 size={16} className="text-indigo-600" />
                  <span>Share on Social Media</span>
                </h3>
                <button 
                  onClick={() => setSharingPost(null)}
                  className="p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-full transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <p className="text-xs text-slate-600 italic line-clamp-3">
                  "{sharingPost.content}"
                </p>
                <p className="text-[9px] text-slate-400 font-bold mt-1 text-right">— {sharingPost.userName}</p>
              </div>

              <div className="grid grid-cols-4 gap-3 text-center">
                {/* WhatsApp */}
                <a 
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`"${sharingPost.content}" - shared from ${sharingPost.userName} on HustleSA`)}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-slate-50 transition-colors group"
                >
                  <div className="w-10 h-10 bg-[#25D366]/10 text-[#25D366] rounded-full flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                    <MessageCircle size={18} className="fill-current text-[#25D366]" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-600">WhatsApp</span>
                </a>

                {/* Twitter / X */}
                <a 
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`"${sharingPost.content}" - shared from ${sharingPost.userName} on HustleSA`)}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-slate-50 transition-colors group"
                >
                  <div className="w-10 h-10 bg-slate-900 text-white rounded-full flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                    <svg size={16} viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                  </div>
                  <span className="text-[10px] font-bold text-slate-600">X / Twitter</span>
                </a>

                {/* LinkedIn */}
                <a 
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.origin)}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-slate-50 transition-colors group"
                >
                  <div className="w-10 h-10 bg-[#0077B5]/10 text-[#0077B5] rounded-full flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                    <span className="font-extrabold text-xs">in</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-600">LinkedIn</span>
                </a>

                {/* Facebook */}
                <a 
                  href={`https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(`"${sharingPost.content}" - shared from ${sharingPost.userName} on HustleSA`)}&u=${encodeURIComponent(window.location.origin)}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-slate-50 transition-colors group"
                >
                  <div className="w-10 h-10 bg-[#1877F2]/10 text-[#1877F2] rounded-full flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                    <span className="font-extrabold text-sm">f</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-600">Facebook</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  const textToCopy = `"${sharingPost.content}" - shared from ${sharingPost.userName} on HustleSA`;
                  navigator.clipboard.writeText(textToCopy);
                  setCopiedShare(true);
                  setTimeout(() => setCopiedShare(false), 2000);
                }}
                className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200/60 transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                {copiedShare ? (
                  <>
                    <CheckCircle2 size={14} className="text-green-500" />
                    <span>Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 size={14} />
                    <span>Copy Share Link</span>
                  </>
                )}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
