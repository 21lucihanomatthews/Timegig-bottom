import { useState, type ReactNode, useEffect } from 'react'; // Testing edit
import { BriefcaseBusiness, Handshake, TrendingUp, Search, Bell, MessagesSquare, Plus } from 'lucide-react';
import { GigsView } from './components/GigsView';
import { SeekersView } from './components/SeekersView';
import { MarketView } from './components/MarketView';
import { ChatView } from './components/ChatView';
import { CreatePostModal } from './components/CreatePostModal';
import { NotificationsModal } from './components/NotificationsModal';
import { ProfileModal } from './components/ProfileModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { OnboardingFlow } from './components/OnboardingFlow';
import { Gig, Seeker, MarketItem, Notification, UserProfile, CoinTransaction } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from './lib/supabase';

// High-quality South African default seekers showing full-time employed moonlighters, freelancers, and students
const DEFAULT_SEEKERS: Seeker[] = [
  {
    id: 101,
    name: 'Sipho Dlamini',
    role: 'After-hours IT Support & Home Networks',
    rate: 'R250/hr',
    rating: 4.9,
    reviews: 14,
    location: 'Sandton',
    province: 'Gauteng',
    init: 'S',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80',
    images: ['https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80'],
    bio: 'Full-time IT Support Specialist at a corporate bank. Offering after-hours PC repairs, home network installations, Wi-Fi optimization, and backup solutions for families and small businesses. Available weekdays from 18:00 and weekends all day!',
    interested: 8,
    viewers: 42,
    employmentStatus: 'moonlighter'
  },
  {
    id: 102,
    name: 'Chloe van der Merwe',
    role: 'Weekend Photography & Portrait shoots',
    rate: 'R450/hr',
    rating: 5.0,
    reviews: 28,
    location: 'Stellenbosch',
    province: 'Western Cape',
    init: 'C',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=500&q=80',
    images: ['https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?auto=format&fit=crop&w=800&q=80'],
    bio: 'Senior Graphic Designer and Content Producer by day, passionate photographer by night and weekend. Specializing in family portraiture, couple shoots, engagement photos, and local winery event coverage. Let me capture your special moments for an affordable rate!',
    interested: 15,
    viewers: 95,
    employmentStatus: 'moonlighter'
  },
  {
    id: 103,
    name: 'Lwazi Khumalo',
    role: 'Evening Personal Tax & Bookkeeping',
    rate: 'R350/hr',
    rating: 4.8,
    reviews: 9,
    location: 'Durban',
    province: 'KwaZulu-Natal',
    init: 'L',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80',
    images: ['https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80'],
    bio: 'Full-time Accountant with a registered CPA designation. Helping individuals, freelancers, and small businesses file their SARS income tax returns, do monthly bookkeeping, and clear SARS penalties. Reliable, precise, and completely confidential.',
    interested: 11,
    viewers: 54,
    employmentStatus: 'moonlighter'
  },
  {
    id: 104,
    name: 'Jessica Taylor',
    role: 'After-school Math & English Tutoring',
    rate: 'R200/hr',
    rating: 4.9,
    reviews: 21,
    location: 'Pretoria',
    province: 'Gauteng',
    init: 'J',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80',
    images: ['https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80'],
    bio: 'Grade 7 School Teacher during the day. Offering high-quality tutoring in Mathematics and English for primary and high school students in the afternoons and on Saturdays. Helping students gain confidence, prepare for exams, and master homework.',
    interested: 7,
    viewers: 31,
    employmentStatus: 'moonlighter'
  },
  {
    id: 105,
    name: 'Andile Ndlovu',
    role: 'Full-time Freelance Web Developer',
    rate: 'R550/hr',
    rating: 4.7,
    reviews: 19,
    location: 'Cape Town',
    province: 'Western Cape',
    init: 'A',
    image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80',
    bio: 'Professional Full-Stack Web Developer. Specializing in React, Node.js, Next.js, WordPress, and custom e-commerce websites. Clean code, responsive designs, and fast load times. Let me bring your business online today!',
    interested: 12,
    viewers: 88,
    employmentStatus: 'freelancer'
  },
  {
    id: 106,
    name: 'Zama Cele',
    role: 'Student Weekend Babysitter & Pet Sitter',
    rate: 'R120/hr',
    rating: 4.9,
    reviews: 34,
    location: 'Umhlanga',
    province: 'KwaZulu-Natal',
    init: 'Z',
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=500&q=80',
    bio: '3rd-year Nursing Student at UKZN. Energetic, responsible, CPR-certified, and absolutely love kids and pets. Offering baby-sitting and house-sitting on Friday nights, Saturdays, and Sundays in the Durban area. References available!',
    interested: 22,
    viewers: 112,
    employmentStatus: 'student'
  }
];

const DEFAULT_GIGS: Gig[] = [
  {
    id: 1,
    title: 'Weekend Catering Assistant',
    company: 'Spoon & Fork Events',
    location: 'Sandton',
    province: 'Gauteng',
    pay: 'R1200',
    type: 'One-off',
    time: '2 hours ago',
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80',
    description: 'Looking for a friendly and energetic assistant to help with food service at a private event this Saturday. Perfect for students or employed people looking for quick extra cash on the weekend!'
  },
  {
    id: 2,
    title: 'After-hours Office Cleaning',
    company: 'Sparkle Clean Services',
    location: 'Cape Town',
    province: 'Western Cape',
    pay: 'R850',
    type: 'Weekly',
    time: '1 day ago',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80',
    description: 'Part-time cleaning of a boutique tech office in Cape Town CBD. Monday and Thursday evenings starting at 18:00. Great side hustle for extra cash.'
  },
  {
    id: 3,
    title: 'Tax Consultation Help Needed',
    company: 'Private Client',
    location: 'Pretoria',
    province: 'Gauteng',
    pay: 'R2000',
    type: 'One-off',
    time: '3 hours ago',
    image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80',
    description: 'Need a certified accountant or tax specialist to review my small business returns after hours. Flexible timing, completely remote.'
  }
];

const DEFAULT_MARKET: MarketItem[] = [
  {
    id: 1,
    name: 'Second-hand Canon 80D Camera',
    price: 'R8500',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
    location: 'Stellenbosch',
    province: 'Western Cape',
    description: 'Canon EOS 80D in immaculate condition. Comes with 18-135mm IS USM lens, charger, and 2 batteries. Perfect for starting your side hustle photography!'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'gigs' | 'seekers' | 'market' | 'chat'>('gigs');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profileTab, setProfileTab] = useState<'info' | 'images' | 'privacy' | 'wallet' | 'verification' | 'security'>('info');
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  
  // Load user from localStorage or default
  const [isOnboarded, setIsOnboarded] = useState(() => {
      const saved = localStorage.getItem('isOnboarded');
      return saved ? JSON.parse(saved) : false;
  });
  
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const [hasReceivedReward, setHasReceivedReward] = useState(false);
  const [wasZero, setWasZero] = useState(false);

  // Current User State - Load from localStorage
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('currentUser');
    if (saved) return JSON.parse(saved);
    return {
      id: 'me',
      name: 'Luhan Matthews',
      role: 'Creative Developer',
      bio: 'Passionate about building beautiful digital experiences and connecting people through technology.',
      profilePictureUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80'
      ],
      location: 'Cape Town',
      province: 'Western Cape',
      joinedDate: 'June 2024',
      privacy: 'public',
      walletId: 'WLT-829374',
      balance: 1250,
      isAdmin: false, // Default for non-admin
      isVerified: false,
      employmentStatus: 'moonlighter' // Default as moonlighter!
    };
  });

  // Save to localStorage whenever user changes
  useEffect(() => {
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem('isOnboarded', JSON.stringify(isOnboarded));
  }, [currentUser, isOnboarded]);

  // Global MutationObserver to make all emojis dance dynamically across the entire app
  useEffect(() => {
    // Initial traversal on mount
    makeEmojisDance(document.body);

    // Watch for dynamic insertions (posts, chats, lists, etc.)
    const observer = new MutationObserver((mutations) => {
      let shouldProcess = false;
      for (const mutation of mutations) {
        if (mutation.addedNodes.length > 0) {
          shouldProcess = true;
          for (const addedNode of Array.from(mutation.addedNodes)) {
            makeEmojisDance(addedNode);
          }
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  const [viewedUser, setViewedUser] = useState<UserProfile | null>(null);
  const [bellAnimate, setBellAnimate] = useState(false);
  
  // State for data
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [seekers, setSeekers] = useState<Seeker[]>([]);
  const [marketItems, setMarketItems] = useState<MarketItem[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [coinTransactions, setCoinTransactions] = useState<CoinTransaction[]>([]);

  // Check balance
  useEffect(() => {
    if (currentUser.balance === 0 && !wasZero) {
        setProfileTab('wallet');
        setIsProfileOpen(true);
        setWasZero(true);
    } else if (currentUser.balance > 0 && wasZero) {
        setWasZero(false);
    }
  }, [currentUser.balance, wasZero]);

  // Fetch initial data with custom fallback values showcasing employed side-hustlers
  useEffect(() => {
    async function fetchData() {
      let fetchedGigs: Gig[] = [];
      let fetchedSeekers: Seeker[] = [];
      let fetchedMarket: MarketItem[] = [];

      try {
        const { data: gigsData } = await supabase.from('gigs').select('*');
        if (gigsData && gigsData.length > 0) fetchedGigs = gigsData;
        
        const { data: seekersData } = await supabase.from('seekers').select('*');
        if (seekersData && seekersData.length > 0) fetchedSeekers = seekersData;
        
        const { data: marketData } = await supabase.from('market_items').select('*');
        if (marketData && marketData.length > 0) fetchedMarket = marketData;
      } catch (err) {
        console.error('Error fetching from Supabase, loading fallback lists:', err);
      }
      
      // Inject fallback items if database is empty or connection fails
      const finalGigs = fetchedGigs.length > 0 ? fetchedGigs : DEFAULT_GIGS;
      const finalSeekers = fetchedSeekers.length > 0 ? fetchedSeekers : DEFAULT_SEEKERS;
      const finalMarket = fetchedMarket.length > 0 ? fetchedMarket : DEFAULT_MARKET;

      // Ensure some seekers have the employmentStatus field filled in for demo purposes
      const enrichedSeekers = finalSeekers.map((s, index) => {
        if (!s.employmentStatus) {
          // If no status from DB, assign some realistic statuses
          const statuses = ['moonlighter', 'freelancer', 'student', 'moonlighter'];
          return { ...s, employmentStatus: statuses[index % statuses.length] };
        }
        return s;
      });

      setGigs(finalGigs);
      setSeekers(enrichedSeekers);
      setMarketItems(finalMarket);
    }
    fetchData();
  }, []);

  // Handle Coin Transfers
  const handleTransferCoins = (recipientId: string, amount: number) => {
    if (!currentUser.balance || currentUser.balance < amount) return;

    // Update sender balance
    setCurrentUser(prev => ({ ...prev, balance: (prev.balance || 0) - amount }));

    // Mock: Since this is local state, we'll simulate receiving it ourselves 
    // for demonstration if the ID matches or just show the notification
    addNotification(
      'Coins Sent! 💸',
      `You successfully transferred ${amount} coins to ${recipientId}.`,
      'market'
    );

    // Simulate recipient notification (in a real app this goes to the other user)
    setTimeout(() => {
      addNotification(
        'Coins Received! 🪙',
        `You received ${amount} coins from another user.`,
        'market'
      );
    }, 1500);
  };

  // Handle Coin Approvals
  const handleApproveCoin = (id: string) => {
    const tx = coinTransactions.find(t => t.id === id);
    if (!tx) return;

    setCoinTransactions(prev => prev.map(t => t.id === id ? { ...t, status: 'approved' } : t));
    
    // Update user balance if it's the current user (mocking multi-user update)
    if (tx.userId === currentUser.id) {
      setCurrentUser(prev => ({ ...prev, balance: (prev.balance || 0) + tx.coins }));
    }

    // Add notification
    addNotification(
      'Coins Approved! 🪙',
      `Your top-up of ${tx.coins} coins has been approved and added to your wallet.`,
      'market'
    );
  };

  const handleDeclineCoin = (id: string) => {
    setCoinTransactions(prev => prev.map(t => t.id === id ? { ...t, status: 'declined' } : t));
  };

  const handleSubmitTopup = (coins: number, price: string, popUrl: string) => {
    const newTx: CoinTransaction = {
      id: Math.random().toString(36).substr(2, 9),
      userId: currentUser.id,
      userName: currentUser.name,
      coins,
      price,
      popUrl,
      status: 'pending',
      timestamp: new Date().toLocaleString()
    };
    setCoinTransactions(prev => [newTx, ...prev]);
  };

  // Trigger bell animation and add notification
  const addNotification = (title: string, message: string, type: 'gig' | 'seeker' | 'market') => {
    const newNotif: Notification = {
      id: Date.now(),
      title,
      message,
      time: 'Just now',
      isRead: false,
      type
    };
    setNotifications(prev => [newNotif, ...prev]);
    setBellAnimate(true);
    // Reset animation state after it plays
    setTimeout(() => setBellAnimate(false), 2000);
  };

  const clearAllNotifications = () => setNotifications([]);
  const markAsRead = (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };
  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  // Expose helpers to window
  (window as any).setActiveTab = setActiveTab;

  // Global helper to jump to chat with a specific context
  (window as any).startChat = (name: string, avatar: string, initialMessage: string) => {
    (window as any).pendingChat = { name, avatar, initialMessage };
    setActiveTab('chat');
  };

  (window as any).viewProfile = (user: UserProfile) => {
    setViewedUser(user);
  };

  // Separate search states for each feature
  const [gigsSearch, setGigsSearch] = useState('');
  const [seekersSearch, setSeekersSearch] = useState('');
  const [marketSearch, setMarketSearch] = useState('');

  const currentSearch = activeTab === 'gigs' ? gigsSearch : activeTab === 'seekers' ? seekersSearch : activeTab === 'market' ? marketSearch : '';
  const setCurrentSearch = activeTab === 'gigs' ? setGigsSearch : activeTab === 'seekers' ? setSeekersSearch : activeTab === 'market' ? setMarketSearch : () => {};

  const getTitle = () => {
    switch (activeTab) {
      case 'gigs': return 'Available GiGs';
      case 'seekers': return 'Talent Seekers';
      case 'market': return 'Marketplace';
      case 'chat': return 'Messages';
    }
  };

  const handleCreateSubmit = (data: any) => {
    if (activeTab === 'gigs') {
      setGigs(prev => [data, ...prev]);
      addNotification('New GiG Posted!', `${data.title} has been added to GiGs.`, 'gig');
    } else if (activeTab === 'seekers') {
      setSeekers(prev => [data, ...prev]);
      addNotification('New Seeker Available!', `${data.name} is now offering services.`, 'seeker');
    } else if (activeTab === 'market') {
      setMarketItems(prev => [data, ...prev]);
      addNotification('New Item in Market!', `${data.name} is now available for purchase.`, 'market');
    }
  };

  const unreadNotificationsCount = notifications.filter(n => !n.isRead).length;

  const handleUpdateProfile = (updatedUser: UserProfile) => {
    // If user is editing their profile for the first time after onboarding, award 20c
    if (isOnboarded && !hasReceivedReward) {
      const awardedUser = {
        ...updatedUser,
        balance: (updatedUser.balance || 0) + 20
      };
      setCurrentUser(awardedUser);
      setHasReceivedReward(true);
      addNotification('Reward Received! 🎁', 'You earned 20c for completing your profile!', 'market');
    } else {
      setCurrentUser(updatedUser);
    }
  };

  const handleOnboardingComplete = (email: string) => {
    setCurrentUser(prev => ({
      ...prev,
      name: 'New User',
      contactEmail: email,
      balance: 0,
      profilePictureUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80', // Placeholder
      isVerified: false,
      isAdmin: email === '21lucihanomatthews@gmail.com'
    }));
    setIsOnboarded(true);
    setIsProfileOpen(true);
    // We can't directly trigger isEditing inside ProfileModal from here easily without a prop, 
    // but the user will be directed to the modal which is a good start.
  };

  return (
    <div className="flex flex-col h-screen w-full bg-zinc-900 font-sans overflow-hidden text-slate-100">
        {showSplash ? (
          <div className="flex items-center justify-center h-full w-full">
            <motion.h1 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
              className="text-6xl font-bold text-white tracking-tighter"
            >
              TimeGiG
            </motion.h1>
          </div>
        ) : (
          <>
            <AnimatePresence>
              {!isOnboarded && <OnboardingFlow onComplete={handleOnboardingComplete} />}
            </AnimatePresence>

            {/* Top Header */}
            {activeTab !== 'chat' && (
              <header className="flex flex-col md:flex-row md:items-center justify-between px-6 md:px-8 py-4 bg-white border-b border-slate-200 shadow-sm shrink-0 gap-4">
                 <div className="flex items-center justify-between w-full md:w-auto">
                   <h1 className="text-xl font-bold tracking-tight text-slate-800">
                      {getTitle()}
                   </h1>
                   <div className="flex items-center gap-1">
                     <button 
                       onClick={() => setIsCreateModalOpen(true)}
                       className="md:hidden p-2 hover:bg-slate-100 rounded-full transition-colors text-indigo-600"
                     >
                       <Plus size={24} />
                     </button>
                     <button 
                       onClick={() => setIsNotificationsOpen(true)}
                       className="md:hidden p-2 hover:bg-slate-100 rounded-full transition-colors relative text-slate-500"
                     >
                       <motion.div
                         animate={bellAnimate ? {
                           rotate: [0, -20, 20, -20, 20, 0],
                           scale: [1, 1.2, 1.2, 1.2, 1.2, 1]
                         } : {}}
                         transition={{ duration: 0.5, repeat: bellAnimate ? Infinity : 0 }}
                       >
                         <Bell size={24} className="h-6 w-6" />
                       </motion.div>
                       {unreadNotificationsCount > 0 && (
                         <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                           {unreadNotificationsCount}
                         </span>
                       )}
                     </button>
                     {currentUser.isAdmin && (
                       <button 
                         onClick={() => setIsAdminDashboardOpen(true)}
                         className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-all"
                       >
                         <TrendingUp size={24} />
                       </button>
                     )}
   
                     <button 
                       onClick={() => setIsProfileOpen(true)}
                       className="md:hidden ml-1"
                     >
                       <img src={currentUser.profilePictureUrl} className="w-8 h-8 rounded-lg object-cover border border-slate-200" />
                     </button>
                   </div>
                 </div>
                 
                 {/* Search bar (Hidden for Chat as Chat has its own internal search) */}
                 {true && (
                   <div className="flex-1 max-w-md w-full relative">
                     <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                       <Search size={18} />
                     </span>
                     <input 
                       type="text" 
                       value={currentSearch}
                       onChange={(e) => setCurrentSearch(e.target.value)}
                       className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-full bg-slate-50 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all" 
                       placeholder={`Search ${activeTab}...`}
                     />
                   </div>
                 )}
   
                 <div className="hidden md:flex items-center gap-2 text-slate-500">
                   <button 
                     onClick={() => setIsCreateModalOpen(true)}
                     className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-all shadow-sm font-bold text-sm mr-2"
                   >
                     <Plus size={18} />
                     <span>Create</span>
                   </button>
                   <button 
                     onClick={() => setIsNotificationsOpen(true)}
                     className="p-2 hover:bg-slate-100 rounded-full transition-colors relative"
                   >
                     <motion.div
                       animate={bellAnimate ? {
                         rotate: [0, -20, 20, -20, 20, 0],
                         scale: [1, 1.2, 1.2, 1.2, 1.2, 1]
                       } : {}}
                       transition={{ duration: 0.5, repeat: bellAnimate ? Infinity : 0 }}
                     >
                       <Bell size={24} className="h-6 w-6" />
                     </motion.div>
                     {unreadNotificationsCount > 0 && (
                       <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                         {unreadNotificationsCount}
                       </span>
                     )}
                   </button>
                   {currentUser.isAdmin && (
                     <button 
                       onClick={() => setIsAdminDashboardOpen(true)}
                       className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-all"
                       title="Admin Dashboard"
                     >
                       <TrendingUp className="h-6 w-6" />
                     </button>
                   )}
                   <button 
                     onClick={() => setIsProfileOpen(true)}
                     className="flex items-center gap-2 p-1 pl-3 hover:bg-slate-100 rounded-full transition-colors border border-transparent hover:border-slate-200"
                   >
                     <span className="text-sm font-bold text-slate-700">{currentUser.name.split(' ')[0]}</span>
                     <img src={currentUser.avatar} className="w-8 h-8 rounded-lg object-cover" />
                   </button>
                 </div>
              </header>
            )}
   
            {/* Main Content Area */}
            <main className={`flex-1 overflow-y-auto ${activeTab === 'chat' ? 'p-0' : 'p-4 sm:p-8'}`}>
              {activeTab === 'gigs' && <GigsView searchQuery={gigsSearch} gigs={gigs} />}
              {activeTab === 'seekers' && <SeekersView searchQuery={seekersSearch} seekers={seekers} />}
              {activeTab === 'market' && <MarketView searchQuery={marketSearch} items={marketItems} />}
              {activeTab === 'chat' && <ChatView currentUser={currentUser} />}
            </main>
   
            {/* Bottom Navigation */}
            {activeTab !== 'chat' && (
              <nav className="h-20 shrink-0 bg-white border-t border-slate-200 flex items-center justify-around px-4 sm:px-12 pb-2 shadow-[0_-4px_10px_rgba(0,0,0,0.02)] z-20">
                  <NavItem
                     icon={<BriefcaseBusiness className="h-5 w-5" />}
                     label="GiGs"
                     isActive={activeTab === 'gigs'}
                     onClick={() => setActiveTab('gigs')}
                  />
                  <NavItem
                     icon={<Handshake className="h-5 w-5" />}
                     label="Seekers"
                     isActive={activeTab === 'seekers'}
                     onClick={() => setActiveTab('seekers')}
                  />
                  <NavItem
                     icon={<MessagesSquare className="h-5 w-5" />}
                     label="Chat"
                     isActive={activeTab === 'chat'}
                     onClick={() => setActiveTab('chat')}
                  />
                  <NavItem
                     icon={<TrendingUp className="h-5 w-5" />}
                     label="Market"
                     isActive={activeTab === 'market'}
                     onClick={() => setActiveTab('market')}
                  />
              </nav>
            )}
   
            {/* Create Modal */}
            {isCreateModalOpen && activeTab !== 'chat' && (
              <CreatePostModal 
                type={activeTab as 'gigs' | 'seekers' | 'market'} 
                onClose={() => setIsCreateModalOpen(false)} 
                onSubmit={handleCreateSubmit}
              />
            )}
   
            {/* Notifications Modal */}
            <AnimatePresence>
              {isNotificationsOpen && (
                <NotificationsModal 
                  notifications={notifications}
                  onClose={() => setIsNotificationsOpen(false)}
                  onClearAll={clearAllNotifications}
                  onMarkAsRead={markAsRead}
                  onMarkAllAsRead={markAllAsRead}
                />
              )}
            </AnimatePresence>
   
            {/* Own Profile Modal */}
            <AnimatePresence>
              {isProfileOpen && (
                <ProfileModal 
                  user={currentUser}
                  isOwnProfile={true}
                  initialTab={profileTab}
                  onClose={() => setIsProfileOpen(false)}
                  onUpdate={handleUpdateProfile}
                  onSubmitTopup={handleSubmitTopup}
                  onTransfer={handleTransferCoins}
                />
              )}
            </AnimatePresence>
   
            {/* Admin Dashboard Modal */}
            <AnimatePresence>
              {isAdminDashboardOpen && (
                <AdminDashboardModal 
                  transactions={coinTransactions}
                  onClose={() => setIsAdminDashboardOpen(false)}
                  onApprove={handleApproveCoin}
                  onDecline={handleDeclineCoin}
                />
              )}
            </AnimatePresence>
   
            {/* View Other Profile Modal */}
            <AnimatePresence>
              {viewedUser && (
                <ProfileModal 
                  user={viewedUser}
                  isOwnProfile={false}
                  onClose={() => setViewedUser(null)}
                />
              )}
            </AnimatePresence>
          </>
        )}
    </div>
  );
}

function NavItem({ icon, label, isActive, onClick }: { icon: ReactNode, label: string, isActive: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 group w-16 transition-colors`}
    >
      <div className={`p-2 rounded-xl transition-colors ${isActive ? 'bg-indigo-50 text-indigo-600 shadow-inner' : 'text-slate-400 group-hover:bg-slate-50'}`}>
        {icon}
      </div>
      <span className={`text-[10px] font-bold tracking-widest uppercase ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}>{label}</span>
    </button>
  );
}

/**
 * Traverses the DOM tree recursively and wraps any raw emoji characters inside non-interactive text nodes
 * with a beautiful dancing span. It is design-optimized to completely avoid modifying inputs, textareas,
 * or elements that are editable or system tags.
 */
function makeEmojisDance(node: Node) {
  if (node.nodeType === Node.ELEMENT_NODE) {
    const el = node as HTMLElement;
    const tagName = el.tagName.toUpperCase();
    
    // Ignore interactive, dynamic, input fields or style/script tags
    if (
      tagName === 'INPUT' ||
      tagName === 'TEXTAREA' ||
      tagName === 'SCRIPT' ||
      tagName === 'STYLE' ||
      tagName === 'IFRAME' ||
      tagName === 'SVG' ||
      tagName === 'PATH' ||
      tagName === 'NOSCRIPT' ||
      el.isContentEditable ||
      el.closest('[contenteditable="true"]') ||
      el.closest('.emoji-dance-1') ||
      el.closest('.emoji-dance-2') ||
      el.closest('.emoji-dance-3') ||
      el.closest('.emoji-dance-4')
    ) {
      return;
    }
  }

  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.nodeValue || '';
    // Comprehensive Unicode Property regex matching standard colorful emojis
    const emojiRegex = /\p{Extended_Pictographic}/gu;
    
    if (emojiRegex.test(text)) {
      emojiRegex.lastIndex = 0; // reset RegExp index
      const parent = node.parentNode;
      if (!parent) return;

      const fragment = document.createDocumentFragment();
      let lastIndex = 0;
      let match;
      
      while ((match = emojiRegex.exec(text)) !== null) {
        const emoji = match[0];
        const index = match.index;

        // Append preceding text slice
        if (index > lastIndex) {
          fragment.appendChild(document.createTextNode(text.substring(lastIndex, index)));
        }

        // Wrap emoji in a custom styled dancing span
        const span = document.createElement('span');
        // Deterministically assign one of four unique dancing animations based on character code sum
        const charCodeSum = (Array.from(emoji) as string[]).reduce((sum: number, char: string) => sum + char.charCodeAt(0), 0);
        const danceStyle = (charCodeSum % 4) + 1;
        
        span.className = `emoji-dance-${danceStyle} inline-block select-none pointer-events-none mx-0.5`;
        span.textContent = emoji;
        fragment.appendChild(span);

        lastIndex = emojiRegex.lastIndex;
      }

      // Append any trailing text slice
      if (lastIndex < text.length) {
        fragment.appendChild(document.createTextNode(text.substring(lastIndex)));
      }

      parent.replaceChild(fragment, node);
    }
  } else {
    // Safely iterate static array of children to prevent active DOM modifications from resetting loop state
    const children = Array.from(node.childNodes);
    for (const child of children) {
      makeEmojisDance(child);
    }
  }
}


