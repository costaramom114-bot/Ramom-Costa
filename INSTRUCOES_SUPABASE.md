# Guia de Configuração - Supabase

Siga estes passos para ativar o banco de dados do seu app "Falta Quanto?":

### 1. Criar o Projeto no Supabase
1. Acesse [supabase.com](https://supabase.com/) e crie uma conta gratuita.
2. Crie um "New Project" com o nome `Falta Quanto`.
3. Defina uma senha para o banco de dados e escolha a região mais próxima (ex: South America/São Paulo).

### 2. Criar as Tabelas (Migrations)
1. No painel do seu projeto no Supabase, clique em **SQL Editor** no menu lateral esquerdo.
2. Clique em **New Query**.
3. Abra o arquivo `migrations.sql` que eu criei na raiz do seu projeto aqui no editor.
4. Copie todo o conteúdo desse arquivo e cole no editor do Supabase.
5. Clique em **Run**.

### 3. Configurar as Chaves de API
1. No Supabase, vá em **Project Settings** (ícone de engrenagem) > **API**.
2. Você precisará de duas informações:
   - **Project URL**
   - **anon public (key)**
3. No painel do **AI Studio Build**, vá no menu de **Configurações (Settings)** ou procure por **Secrets**.
4. Adicione as seguintes variáveis (ou edite o seu arquivo `.env` se estiver rodando localmente):
   - `NEXT_PUBLIC_SUPABASE_URL`: (Cole a sua Project URL)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: (Cole a sua anon public key)

### 4. Como funciona a Sincronização?
- O app salva os dados **imediatamente** no Supabase assim que você digita uma nota ou adiciona um prazo.
- Caso o Supabase esteja fora do ar ou sem as chaves, o app continuará funcionando usando o `LocalStorage` do seu navegador como backup automático.

---
**Dica:** Você pode ver os dados salvos clicando em **Table Editor** no painel do Supabase e selecionando as tabelas `users`, `grades` ou `deadlines`.
