-- Allow authenticated users to insert their own profile (recovery fallback)
CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
