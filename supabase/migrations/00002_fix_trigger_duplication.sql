-- Robust handle_new_user that prevents duplicate insertion errors
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_count int;
  existing_id uuid;
BEGIN
  -- Check if profile already exists to avoid unique constraint violation
  SELECT id INTO existing_id FROM public.profiles WHERE id = NEW.id;
  IF existing_id IS NOT NULL THEN
    RETURN NEW;
  END IF;

  SELECT COUNT(*) INTO user_count FROM public.profiles;
  
  INSERT INTO public.profiles (id, email, role)
  VALUES (
    NEW.id,
    NEW.email,
    CASE WHEN user_count = 0 THEN 'admin'::public.user_role ELSE 'user'::public.user_role END
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
END;
$$;
