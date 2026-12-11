CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;
CREATE TABLE public.fridgechef_knowledge (id text PRIMARY KEY, title text NOT NULL, content text NOT NULL, source_url text NOT NULL, kind text NOT NULL, embedding extensions.vector(3072) NOT NULL);
GRANT ALL ON public.fridgechef_knowledge TO service_role;
ALTER TABLE public.fridgechef_knowledge ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.fridgechef_snapshots (session_hash text PRIMARY KEY, content text NOT NULL, embedding extensions.vector(3072) NOT NULL, expires_at timestamptz NOT NULL DEFAULT now() + interval '1 hour');
GRANT ALL ON public.fridgechef_snapshots TO service_role;
ALTER TABLE public.fridgechef_snapshots ENABLE ROW LEVEL SECURITY;
CREATE INDEX fridgechef_snapshots_expiry_idx ON public.fridgechef_snapshots(expires_at);
CREATE TABLE public.fridgechef_request_limits (session_hash text PRIMARY KEY, window_start timestamptz NOT NULL DEFAULT now(), requests integer NOT NULL DEFAULT 0);
GRANT ALL ON public.fridgechef_request_limits TO service_role;
ALTER TABLE public.fridgechef_request_limits ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.fridgechef_take_request(p_session_hash text) RETURNS boolean LANGUAGE plpgsql SET search_path = public AS $$
DECLARE n integer;
BEGIN
 INSERT INTO public.fridgechef_request_limits(session_hash, requests) VALUES(p_session_hash, 1)
 ON CONFLICT(session_hash) DO UPDATE SET requests = CASE WHEN fridgechef_request_limits.window_start < now() - interval '10 minutes' THEN 1 ELSE fridgechef_request_limits.requests + 1 END, window_start = CASE WHEN fridgechef_request_limits.window_start < now() - interval '10 minutes' THEN now() ELSE fridgechef_request_limits.window_start END RETURNING requests INTO n;
 RETURN n <= 30;
END; $$;
REVOKE ALL ON FUNCTION public.fridgechef_take_request(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fridgechef_take_request(text) TO service_role;
CREATE FUNCTION public.fridgechef_match(p_embedding extensions.vector(3072), p_session_hash text, p_threshold double precision DEFAULT 0.35, p_limit integer DEFAULT 8) RETURNS TABLE(id text, title text, content text, similarity double precision, kind text) LANGUAGE sql STABLE SET search_path = public, extensions AS $$
 SELECT d.id, d.title, d.content, 1 - (d.embedding <=> p_embedding) AS similarity, d.kind FROM (
 SELECT k.id, k.title, k.content, k.embedding, k.kind FROM public.fridgechef_knowledge k
 UNION ALL SELECT 'live-fridge', 'My Fridge and Expiry Tracker', s.content, s.embedding, 'fridge' FROM public.fridgechef_snapshots s WHERE s.session_hash = p_session_hash AND s.expires_at > now()
 ) d WHERE 1 - (d.embedding <=> p_embedding) >= greatest(p_threshold, 0.35) ORDER BY d.embedding <=> p_embedding LIMIT least(greatest(p_limit,1),12);
$$;
REVOKE ALL ON FUNCTION public.fridgechef_match(extensions.vector,text,double precision,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fridgechef_match(extensions.vector,text,double precision,integer) TO service_role;