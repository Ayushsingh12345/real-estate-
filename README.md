# Nivas – Real estate website
Static site (HTML/CSS/JS) + Supabase (database) + Vercel (hosting) + GitHub (code).

## 1. Supabase
1. supabase.com par new project banao.
2. SQL Editor me `supabase/schema.sql` paste karke Run karo (tables, security rules, 4 sample homes).
3. Project Settings > API se `Project URL` aur `anon public` key copy karo.
4. `js/config.js` me dono paste karo.

## 2. GitHub
```bash
cd nivas
git init && git add . && git commit -m "Initial real estate site"
git branch -M main
git remote add origin https://github.com/<username>/nivas.git
git push -u origin main
```
(Pehle github.com par empty repo `nivas` banao.)

## 3. Vercel
1. vercel.com > Add New > Project > GitHub repo `nivas` import karo.
2. Framework Preset: **Other**. Build command aur output directory khali chhodo. Deploy.
3. Aage se `git push` karoge to site automatically update hogi.

## Properties/leads manage karna
Supabase > Table Editor: `properties` me naye homes add karo, `leads` me aayi hui inquiries dekho.
