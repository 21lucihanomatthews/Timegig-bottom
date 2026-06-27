-- Create Profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name TEXT,
  role TEXT,
  bio TEXT,
  profile_picture_url TEXT,
  images TEXT[],
  location TEXT,
  province TEXT,
  joined_date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  privacy TEXT CHECK (privacy IN ('public', 'private', 'hidden')),
  wallet_id TEXT,
  balance NUMERIC DEFAULT 0,
  contact_email TEXT,
  contact_phone TEXT,
  is_admin BOOLEAN DEFAULT false,
  is_verified BOOLEAN DEFAULT false,
  id_document_url TEXT,
  login_pin TEXT
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON profiles FOR UPDATE USING (auth.uid() = id);

-- Create Gigs table
CREATE TABLE gigs (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  company TEXT,
  location TEXT,
  province TEXT,
  pay TEXT,
  type TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  image TEXT,
  images TEXT[],
  description TEXT,
  interested INTEGER DEFAULT 0,
  viewers INTEGER DEFAULT 0
);

ALTER TABLE gigs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Gigs are viewable by everyone." ON gigs FOR SELECT USING (true);

-- Create Seekers table
CREATE TABLE seekers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT,
  rate TEXT,
  rating NUMERIC DEFAULT 0,
  reviews INTEGER DEFAULT 0,
  location TEXT,
  province TEXT,
  init TEXT,
  image TEXT,
  images TEXT[],
  bio TEXT,
  interested INTEGER DEFAULT 0,
  viewers INTEGER DEFAULT 0
);

ALTER TABLE seekers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Seekers are viewable by everyone." ON seekers FOR SELECT USING (true);

-- Create Market Items table
CREATE TABLE market_items (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  price TEXT,
  category TEXT,
  image TEXT,
  images TEXT[],
  location TEXT,
  province TEXT,
  description TEXT,
  interested INTEGER DEFAULT 0,
  viewers INTEGER DEFAULT 0
);

ALTER TABLE market_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Market items are viewable by everyone." ON market_items FOR SELECT USING (true);

-- Create Transactions table
CREATE TABLE coin_transactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  user_name TEXT,
  coins NUMERIC,
  price TEXT,
  status TEXT CHECK (status IN ('pending', 'approved', 'declined')),
  pop_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE coin_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own transactions." ON coin_transactions FOR SELECT USING (auth.uid() = user_id);

-- Create Notifications table
CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT,
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  is_read BOOLEAN DEFAULT false,
  type TEXT CHECK (type IN ('gig', 'seeker', 'market'))
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own notifications." ON notifications FOR SELECT USING (auth.uid() = user_id);
