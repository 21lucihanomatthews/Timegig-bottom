export interface Gig {
  id: number;
  title: string;
  company: string;
  location: string;
  province: string;
  pay: string;
  type: string;
  time: string;
  image: string;
  images?: string[];
  description: string;
  interested?: number;
  viewers?: number;
}

export interface Seeker {
  id: number;
  name: string;
  role: string;
  rate: string;
  rating: number;
  reviews: number;
  location: string;
  province: string;
  init: string;
  image: string;
  images?: string[];
  bio: string;
  interested?: number;
  viewers?: number;
  employmentStatus?: string;
}

export interface MarketItem {
  id: number;
  name: string;
  price: string;
  category: string;
  image: string;
  images?: string[];
  location: string;
  province: string;
  description: string;
  interested?: number;
  viewers?: number;
}

export interface UserProfile {
  id: string | number;
  name: string;
  role: string;
  bio: string;
  profilePictureUrl: string;
  images: string[];
  location: string;
  province: string;
  joinedDate: string;
  privacy: 'public' | 'private' | 'hidden';
  walletId: string;
  balance?: number;
  contactEmail?: string;
  contactPhone?: string;
  isAdmin?: boolean;
  isVerified?: boolean;
  idDocumentUrl?: string;
  loginPin?: string;
  employmentStatus?: string;
}

export interface CoinTransaction {
  id: string;
  userId: string | number;
  userName: string;
  coins: number;
  price: string;
  status: 'pending' | 'approved' | 'declined';
  popUrl: string;
  timestamp: string;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  isRead: boolean;
  type: 'gig' | 'seeker' | 'market';
}

export interface TimelineComment {
  id: string;
  userId: string | number;
  userName: string;
  userAvatar: string;
  content: string;
  timestamp: string;
}

export interface TimelinePost {
  id: string;
  userId: string | number;
  userName: string;
  userAvatar: string;
  content: string;
  images: string[];
  likes: string[]; // List of userIds who liked the post
  comments: TimelineComment[];
  timestamp: string;
}

export interface TimelineShort {
  id: string;
  userId: string | number;
  userName: string;
  userAvatar: string;
  mediaUrl: string; // Could be video or high-quality portrait image
  mediaType: 'video' | 'image';
  caption: string;
  likesCount: number;
  commentsCount: number;
  timestamp: string;
}

