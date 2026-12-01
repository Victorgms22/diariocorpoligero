
CREATE TABLE public.buyers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE CHECK (email = lower(email)),
  name text, phone text, cakto_order_id text, cakto_ref_id text, product_id text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','revoked')),
  purchased_at timestamptz, revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.buyers TO service_role;
ALTER TABLE public.buyers ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cakto_order_id text NOT NULL, event text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(), raw jsonb,
  UNIQUE (cakto_order_id, event)
);
GRANT ALL ON public.webhook_events TO service_role;
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_active_buyer()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.buyers WHERE email = lower(coalesce(auth.jwt() ->> 'email','')) AND status = 'active')
$$;
REVOKE EXECUTE ON FUNCTION public.is_active_buyer() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_active_buyer() TO authenticated, service_role;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text, water_goal int NOT NULL DEFAULT 8 CHECK (water_goal BETWEEN 1 AND 30),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile select" ON public.profiles FOR SELECT TO authenticated USING (id = (select auth.uid()) AND (select public.is_active_buyer()));
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = (select auth.uid()) AND (select public.is_active_buyer()));
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (id = (select auth.uid()) AND (select public.is_active_buyer())) WITH CHECK (id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, name)
  VALUES (NEW.id, (SELECT b.name FROM public.buyers b WHERE b.email = lower(NEW.email) LIMIT 1))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.plan_checks (
  user_id uuid NOT NULL, day int NOT NULL CHECK (day BETWEEN 1 AND 7),
  meal text NOT NULL CHECK (meal IN ('desayuno','almuerzo','merienda','cena')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day, meal)
);
CREATE TABLE public.meals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL,
  eaten_on date NOT NULL DEFAULT current_date,
  meal_type text NOT NULL CHECK (meal_type IN ('desayuno','almuerzo','merienda','cena','snack')),
  description text NOT NULL, feeling text CHECK (feeling IN ('bien','normal','mal')),
  satiety int CHECK (satiety BETWEEN 1 AND 5), photo_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX meals_user_date_idx ON public.meals (user_id, eaten_on DESC);
CREATE TABLE public.water_logs (
  user_id uuid NOT NULL, log_date date NOT NULL, glasses int NOT NULL DEFAULT 0 CHECK (glasses >= 0),
  PRIMARY KEY (user_id, log_date)
);
CREATE TABLE public.cravings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL,
  craving text NOT NULL, craved_at timestamptz NOT NULL DEFAULT now(),
  intensity int NOT NULL CHECK (intensity BETWEEN 1 AND 5), controlled boolean NOT NULL,
  alternative text, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cravings_user_idx ON public.cravings (user_id, craved_at DESC);
CREATE TABLE public.shopping_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL,
  name text NOT NULL, category text NOT NULL DEFAULT 'otros' CHECK (category IN ('frutas','proteinas','granos','lacteos','otros')),
  checked boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX shopping_user_idx ON public.shopping_items (user_id, created_at);
CREATE TABLE public.body_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL,
  logged_on date NOT NULL DEFAULT current_date,
  weight numeric(5,1), waist numeric(5,1), hip numeric(5,1),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX body_logs_user_idx ON public.body_logs (user_id, logged_on);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['plan_checks','meals','water_logs','cravings','shopping_items','body_logs'] LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "own select" ON public.%I FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND (select public.is_active_buyer()))', t);
    EXECUTE format('CREATE POLICY "own insert" ON public.%I FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND (select public.is_active_buyer()))', t);
    EXECUTE format('CREATE POLICY "own update" ON public.%I FOR UPDATE TO authenticated USING (user_id = (select auth.uid()) AND (select public.is_active_buyer())) WITH CHECK (user_id = (select auth.uid()))', t);
    EXECUTE format('CREATE POLICY "own delete" ON public.%I FOR DELETE TO authenticated USING (user_id = (select auth.uid()) AND (select public.is_active_buyer()))', t);
  END LOOP;
END $$;

CREATE POLICY "own photos select" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'meal-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "own photos insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'meal-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text AND (select public.is_active_buyer()));
CREATE POLICY "own photos delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'meal-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text);
