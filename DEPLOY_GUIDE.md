# Guia Completo: Colocar o **west /tech** Online com Login Real, Pagamentos e Push

Este guia mostra passo a passo como passar o site **west /tech (Dionywest Tech)** do modo demonstração local para **produção real online**.

---

## 1. Criar a Base de Dados, Storage e Login Admin (Supabase — plano grátis)

1. Cria uma conta em **https://supabase.com** e clica em **New Project** (ex.: `west-tech`).
2. No menu lateral, abre **SQL Editor → New Query**.
3. Copia todo o conteúdo de `supabase/schema.sql`, cola e clica em **Run**.
   - Isto cria as tabelas (`site_settings`, `articles`, `downloads`, `orders`, `notifications`, `push_subscriptions`), os buckets de ficheiros (`public-assets` e `premium-files`) e a segurança **Row Level Security (RLS)**.
4. Cria a tua conta de Administrador:
   - Vai a **Authentication → Users → Add User → Create new user**.
   - Coloca o teu email (ex.: `admin@westtech.ao`) e uma palavra-passe forte.
   - Depois de criar, clica no utilizador e em **Raw App Meta Data** adiciona:
     ```json
     { "role": "admin" }
     ```
   - Grava! Assim **só tu** consegues publicar artigos, editar o site ou enviar notificações.
5. Copia as tuas chaves em **Project Settings → API**:
   - `Project URL`
   - `anon public key`
6. Abre `js/config.js`, cola essas duas chaves e muda:
   ```js
   USE_SUPABASE: true
   ```

---

## 2. Ligar Pagamentos Reais (Angola, Brasil e Internacional)

As chaves secretas **NUNCA** ficam no navegador — ficam protegidas nas Edge Functions do Supabase (`supabase/functions/`).

Instala o Supabase CLI no teu computador:
```bash
npm install -g supabase
supabase login
supabase link --project-ref TEU_PROJECT_REF
```

Define apenas os segredos dos métodos que quiseres usar:

| Método | Gateway Recomendado | Segredos (`supabase secrets set ...`) |
|---|---|---|
| **Multicaixa Express / Referência (Angola)** | **ProxyPay** ou **AppyPay** | `PROXYPAY_API_KEY=...` e `PROXYPAY_ENTITY=00419` |
| **Visa / Mastercard / Apple Pay / Google Pay** | **Stripe** | `STRIPE_SECRET_KEY=sk_live_...` |
| **PayPal** | **PayPal Developer** | `PAYPAL_CLIENT_ID=...` e `PAYPAL_CLIENT_SECRET=...` |
| **Pix (Brasil)** | **Mercado Pago** | `MERCADOPAGO_ACCESS_TOKEN=APP_USR-...` |

Depois faz deploy das Edge Functions:
```bash
supabase secrets set SITE_URL=https://teu-dominio.com
supabase functions deploy create-checkout
supabase functions deploy payment-webhook
supabase functions deploy send-push
```

> **Importante (Segurança dos ficheiros pagos):** sobe os teus ficheiros `.zip`, `.pdf` ou packs Premium para o bucket **privado** `premium-files` no Supabase Storage. A função `payment-webhook` só gera um link temporário assinado (10 min) depois de confirmar que o pedido está com `status = 'paid'`.

> **Webhooks:** no painel da Stripe, ProxyPay ou Mercado Pago, configura o URL de webhook para:
> `https://TEU-PROJECT-REF.supabase.co/functions/v1/payment-webhook?provider=stripe`
> (substituindo `stripe` por `multicaixa` ou `pix` conforme o gateway).

---

## 3. Ativar Notificações Web Push Reais (mesmo com o site fechado)

1. No terminal, gera um par de chaves VAPID grátis:
   ```bash
   npx web-push generate-vapid-keys
   ```
2. Guarda a chave **privada** no servidor:
   ```bash
   supabase secrets set VAPID_PUBLIC_KEY="SUA_CHAVE_PUBLICA" VAPID_PRIVATE_KEY="SUA_CHAVE_PRIVADA" VAPID_SUBJECT="mailto:admin@westtech.ao"
   ```
3. Cola apenas a `VAPID_PUBLIC_KEY` em `js/config.js`.
4. O ficheiro `sw.js` na raiz do site já está pronto para receber e abrir os alertas automaticamente! (O site precisa estar em **HTTPS** — a Vercel/Netlify/Cloudflare já dão HTTPS grátis).

---

## 4. Publicar Online (Grátis)

A forma mais rápida de colocar **west /tech** no ar com HTTPS automático:

- **Vercel** (`https://vercel.com`): liga o teu repositório GitHub e seleciona a pasta `west-tech` (framework: *Other / Static*).
- **Netlify** (`https://netlify.com`): arrasta a pasta `west-tech` diretamente para o painel **Deploy manually**!
- **Cloudflare Pages**: liga o GitHub e publica sem precisar de *build command*.

Depois adiciona o teu domínio próprio (ex.: `westtech.ao` ou `westtech.tech`) nas configurações de domínio do painel!
