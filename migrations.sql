-- Migration file for Supabase "Falta Quanto?"
-- Senior Database Engineer Edition

-- 1. Limpeza de tabelas antigas (Garante que os tipos sejam corrigidos para UUID)
DROP TABLE IF EXISTS public.deadlines CASCADE;
DROP TABLE IF EXISTS public.grades CASCADE;
DROP TABLE IF EXISTS public.subjects CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;

-- 2. Tabela de Perfis de Usuário (vinculada ao Auth do Supabase)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  school TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabela de Matérias
CREATE TABLE public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, name)
);

-- 4. Tabela de Notas (4 Notas + Recuperação)
CREATE TABLE public.grades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  n1 NUMERIC CHECK (n1 >= 0 AND n1 <= 10),
  n2 NUMERIC CHECK (n2 >= 0 AND n2 <= 10),
  n3 NUMERIC CHECK (n3 >= 0 AND n3 <= 10),
  n4 NUMERIC CHECK (n4 >= 0 AND n4 <= 10),
  recovery NUMERIC CHECK (recovery >= 0 AND recovery <= 10),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tabela de Prazos (Agenda)
CREATE TABLE public.deadlines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Habilitar Segurança (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deadlines ENABLE ROW LEVEL SECURITY;

-- 7. Trigger para criação automática de perfil após Signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, name, email, school)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', 'Estudante'),
    new.email,
    COALESCE(new.raw_user_meta_data->>'school', 'Não informada')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 8. Políticas de Acesso (RLS)
-- Users
CREATE POLICY "Ver próprio perfil" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Editar próprio perfil" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Trigger insere perfil" ON public.users FOR INSERT WITH CHECK (true);

-- Outras tabelas ( subjects, grades, deadlines )
CREATE POLICY "Gerenciar matérias" ON public.subjects FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Gerenciar notas" ON public.grades FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Gerenciar prazos" ON public.deadlines FOR ALL USING (auth.uid() = user_id);

-- 9. Permissões de Acesso (Grants)
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon;

-- 10. Índices de Performance
CREATE INDEX idx_grades_user ON public.grades(user_id);
CREATE INDEX idx_deadlines_user ON public.deadlines(user_id);
CREATE INDEX idx_subjects_user ON public.subjects(user_id);
