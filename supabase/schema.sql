-- =====================================================================
-- Tahmin Oyunu (OPIM 410) — Supabase şeması
-- Xiang, Dorst & Gershman (2025) Deney 1b replikasyonu
--
-- Erişim: sitenin publishable (anon) anahtarı yalnızca KAYIT EKLEYEBİLİR.
-- Okuma, güncelleme, silme yapamaz. Veriyi Supabase panelinden
-- (Table Editor → Export CSV) ya da SQL Editor'dan okursun.
-- =====================================================================

create table if not exists public.participants (
  code              text primary key check (code ~ '^(000|[13][0-9]{2})$'),  -- 1XX: istatistik almamış, 3XX: almış, 000: test
  lang              text check (lang in ('tr', 'en')),
  sequences         text not null check (sequences ~ '^[RB]{8}(,[RB]{8}){17}$'),  -- 18 dizi, virgülle
  next_outcomes     text check (next_outcomes ~ '^[RB]{18}$'),                    -- 9. dönüşler (gösterilmedi)
  user_agent        text,
  screen            text,
  client_started_at timestamptz,
  created_at        timestamptz not null default now(),
  completed_at      timestamptz,
  check_attempts    int,
  stats_group       text generated always as
                      (case left(code, 1) when '1' then 'no_stats' when '3' then 'stats' else 'test' end) stored
);

create table if not exists public.trials (
  id           bigint generated always as identity primary key,
  code         text not null references public.participants(code) on delete cascade,
  trial        int  not null check (trial between 1 and 18),
  sequence     text not null check (sequence ~ '^[RB]{8}$'),
  n_red        int,
  last_color   text check (last_color in ('red', 'black')),
  streak_len   int  check (streak_len between 1 and 8),
  p_black      int  check (p_black between 0 and 100),          -- çubuk: 9.'da siyah olasılığı (%), kırmızı = 100 - p_black
  p_repeat     int  check (p_repeat between 0 and 100),         -- çubuktan: son rengin tekrar olasılığı (%)
  slider_ms    int,
  slider_timed_out boolean not null default false,
  prediction   text check (prediction in ('red', 'black')),     -- null = süre doldu
  repeat       boolean,                                          -- tahmin = son renk mi?
  timed_out    boolean not null default false,
  decision_ms  int,
  plays        int,                                              -- tur kaç kez oynatıldı (sayfa yenilenirse >1)
  client_ts    timestamptz,
  created_at   timestamptz not null default now(),
  unique (code, trial)
);

-- Bir tur kaydı, o katılımcıya atanmış diziyle birebir aynı olmalı ve oturum bitmemiş olmalı.
create or replace function public.trial_ok(p_code text, p_trial int, p_sequence text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.participants p
    where p.code = p_code
      and p.completed_at is null
      and split_part(p.sequences, ',', p_trial) = p_sequence
  );
$$;

-- Oturumu tamamlandı olarak işaretler (sitenin sonunda çağrılır).
create or replace function public.complete_session(p_code text, p_check_attempts int default null)
returns void
language sql volatile security definer set search_path = public
as $$
  update public.participants
     set completed_at = now(), check_attempts = p_check_attempts
   where code = p_code and completed_at is null;
$$;

alter table public.participants enable row level security;
alter table public.trials       enable row level security;

drop policy if exists "anon can register" on public.participants;
create policy "anon can register" on public.participants
  for insert to anon with check (completed_at is null);

drop policy if exists "anon can add own trials" on public.trials;
create policy "anon can add own trials" on public.trials
  for insert to anon with check (public.trial_ok(code, trial, sequence));

revoke all on public.participants, public.trials from anon, authenticated;
grant insert on public.participants, public.trials to anon;

revoke all on function public.trial_ok(text, int, text)          from public, anon, authenticated;
revoke all on function public.complete_session(text, int)        from public, anon, authenticated;
grant execute on function public.trial_ok(text, int, text)       to anon;
grant execute on function public.complete_session(text, int)     to anon;
