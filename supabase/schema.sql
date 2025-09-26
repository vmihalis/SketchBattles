-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create games table
CREATE TABLE IF NOT EXISTS games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  guest_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  room_code TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'waiting' CHECK (status IN ('waiting', 'playing', 'finished')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on room_code for faster lookups
CREATE INDEX idx_games_room_code ON games(room_code);

-- Create rounds table
CREATE TABLE IF NOT EXISTS rounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID REFERENCES games(id) ON DELETE CASCADE,
  round_number INTEGER NOT NULL,
  prompt TEXT NOT NULL,
  winner_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create drawings table
CREATE TABLE IF NOT EXISTS drawings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  round_id UUID REFERENCES rounds(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  image_url TEXT,
  score NUMERIC,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE drawings ENABLE ROW LEVEL SECURITY;

-- Create policies for users table
CREATE POLICY "Users can view all users" ON users
  FOR SELECT USING (true);

CREATE POLICY "Users can insert their own record" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own record" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Create policies for games table
CREATE POLICY "Anyone can view games" ON games
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create games" ON games
  FOR INSERT WITH CHECK (auth.uid() = host_user_id);

CREATE POLICY "Game participants can update games" ON games
  FOR UPDATE USING (
    auth.uid() = host_user_id OR
    auth.uid() = guest_user_id
  );

-- Create policies for rounds table
CREATE POLICY "Game participants can view rounds" ON rounds
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM games
      WHERE games.id = rounds.game_id
      AND (games.host_user_id = auth.uid() OR games.guest_user_id = auth.uid())
    )
  );

CREATE POLICY "Game participants can insert rounds" ON rounds
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM games
      WHERE games.id = rounds.game_id
      AND (games.host_user_id = auth.uid() OR games.guest_user_id = auth.uid())
    )
  );

CREATE POLICY "Game participants can update rounds" ON rounds
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM games
      WHERE games.id = rounds.game_id
      AND (games.host_user_id = auth.uid() OR games.guest_user_id = auth.uid())
    )
  );

-- Create policies for drawings table
CREATE POLICY "Game participants can view drawings" ON drawings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM rounds
      JOIN games ON games.id = rounds.game_id
      WHERE rounds.id = drawings.round_id
      AND (games.host_user_id = auth.uid() OR games.guest_user_id = auth.uid())
    )
  );

CREATE POLICY "Users can insert their own drawings" ON drawings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own drawings" ON drawings
  FOR UPDATE USING (auth.uid() = user_id);

-- Create storage bucket for drawings
INSERT INTO storage.buckets (id, name, public) VALUES ('drawings', 'drawings', true)
ON CONFLICT (id) DO NOTHING;

-- Create policy for storage bucket
CREATE POLICY "Anyone can view drawings" ON storage.objects
  FOR SELECT USING (bucket_id = 'drawings');

CREATE POLICY "Authenticated users can upload drawings" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'drawings' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their own drawings" ON storage.objects
  FOR UPDATE USING (bucket_id = 'drawings' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own drawings" ON storage.objects
  FOR DELETE USING (bucket_id = 'drawings' AND auth.uid()::text = (storage.foldername(name))[1]);