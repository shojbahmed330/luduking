CREATE TABLE public.group_members (
  email text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.group_members TO authenticated;
GRANT ALL ON public.group_members TO service_role;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin manages group members" ON public.group_members
  FOR SELECT TO authenticated USING ((select public.is_group_admin()));

INSERT INTO public.group_members (email)
SELECT lower(email) FROM auth.users WHERE email IS NOT NULL
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.is_group_member()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.group_members
    WHERE email = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
$$;
REVOKE EXECUTE ON FUNCTION public.is_group_member() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_group_member() TO authenticated, service_role;

DROP POLICY "Authenticated users can insert match_results" ON public.match_results;
DROP POLICY "Authenticated users can select match_results" ON public.match_results;
CREATE POLICY "Group members can insert match_results" ON public.match_results FOR INSERT TO authenticated WITH CHECK ((select public.is_group_member()));
CREATE POLICY "Group members can select match_results" ON public.match_results FOR SELECT TO authenticated USING ((select public.is_group_member()));

DROP POLICY "Authenticated users can insert expenses" ON public.expenses;
DROP POLICY "Authenticated users can select expenses" ON public.expenses;
CREATE POLICY "Group members can insert expenses" ON public.expenses FOR INSERT TO authenticated WITH CHECK ((select public.is_group_member()));
CREATE POLICY "Group members can select expenses" ON public.expenses FOR SELECT TO authenticated USING ((select public.is_group_member()));

DROP POLICY "Authenticated users can insert payments" ON public.payments;
DROP POLICY "Authenticated users can select payments" ON public.payments;
CREATE POLICY "Group members can insert payments" ON public.payments FOR INSERT TO authenticated WITH CHECK ((select public.is_group_member()));
CREATE POLICY "Group members can select payments" ON public.payments FOR SELECT TO authenticated USING ((select public.is_group_member()));

DROP POLICY "Authenticated users can insert matches" ON public.matches;
DROP POLICY "Authenticated users can select matches" ON public.matches;
CREATE POLICY "Group members can insert matches" ON public.matches FOR INSERT TO authenticated WITH CHECK ((select public.is_group_member()));
CREATE POLICY "Group members can select matches" ON public.matches FOR SELECT TO authenticated USING ((select public.is_group_member()));