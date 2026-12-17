-- Run once in Supabase > SQL Editor. Safe to run again.
create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security; -- no policies: managed only from the SQL editor

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(name) between 2 and 120),
  gender text not null check (gender in ('boys','girls','unisex')),
  area text not null default '', city text not null default '', address text not null default '',
  summary text not null default '', description text not null default '',
  food text not null default '', extra text not null default '',
  rooms jsonb not null default '[]', facilities jsonb not null default '[]',
  rules jsonb not null default '[]', landmarks jsonb not null default '[]',
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  maps_url text not null default '' check (maps_url = '' or maps_url like 'https://%'),
  media jsonb not null default '[]', cover_id text not null default '',
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (id int primary key check (id = 1), data jsonb not null default '{}');

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (length(name) between 2 and 80),
  mobile text not null check (mobile ~ '^[6-9][0-9]{9}$'),
  pg_name text not null default '' check (length(pg_name) <= 120),
  room_type text not null default '' check (length(room_type) <= 40),
  message text not null default '' check (length(message) <= 1000),
  handled boolean not null default false
);

-- Basic flood protection for the public form.
create or replace function public.limit_enquiries() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.enquiries where mobile = new.mobile and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from public.enquiries where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'Too many enquiries. Please contact us on WhatsApp.';
  end if;
  new.handled := false; new.created_at := now();
  return new;
end $$;
drop trigger if exists limit_enquiries on public.enquiries;
create trigger limit_enquiries before insert on public.enquiries for each row execute function public.limit_enquiries();

alter table public.properties enable row level security;
alter table public.site_settings enable row level security;
alter table public.enquiries enable row level security;

drop policy if exists "read published" on public.properties;
create policy "read published" on public.properties for select using (published or public.is_admin());
drop policy if exists "admin writes properties" on public.properties;
create policy "admin writes properties" on public.properties for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "read settings" on public.site_settings;
create policy "read settings" on public.site_settings for select using (true);
drop policy if exists "admin writes settings" on public.site_settings;
create policy "admin writes settings" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "anyone can enquire" on public.enquiries;
create policy "anyone can enquire" on public.enquiries for insert to anon, authenticated with check (true);
drop policy if exists "admin reads enquiries" on public.enquiries;
create policy "admin reads enquiries" on public.enquiries for select to authenticated using (public.is_admin());
drop policy if exists "admin updates enquiries" on public.enquiries;
create policy "admin updates enquiries" on public.enquiries for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin deletes enquiries" on public.enquiries;
create policy "admin deletes enquiries" on public.enquiries for delete to authenticated using (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.properties, public.site_settings to anon, authenticated;
grant insert on public.enquiries to anon, authenticated;
grant insert, update, delete on public.properties, public.site_settings to authenticated;
grant select, update, delete on public.enquiries to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- Photos and videos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800, array['image/webp','image/jpeg','image/png','video/mp4','video/webm'])
on conflict (id) do update set allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "admin manages media" on storage.objects;
create policy "admin manages media" on storage.objects for all to authenticated
  using (bucket_id = 'media' and public.is_admin()) with check (bucket_id = 'media' and public.is_admin());

-- Blog
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(title) between 4 and 140),
  excerpt text not null default '' check (length(excerpt) <= 220),
  body text not null default '',
  published boolean not null default false,
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Public reviews: anyone can submit, nothing shows until the owner approves it
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (length(name) between 2 and 60),
  city text not null default '' check (length(city) <= 60),
  pg_name text not null default '' check (length(pg_name) <= 120),
  rating int not null check (rating between 1 and 5),
  comment text not null check (length(comment) between 10 and 400),
  approved boolean not null default false
);
create or replace function public.limit_reviews() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.reviews where created_at > now() - interval '1 hour') >= 20 then
    raise exception 'Too many reviews right now. Please try again later.';
  end if;
  new.approved := false; new.created_at := now();
  return new;
end $$;
drop trigger if exists limit_reviews on public.reviews;
create trigger limit_reviews before insert on public.reviews for each row execute function public.limit_reviews();

alter table public.posts enable row level security;
alter table public.reviews enable row level security;
drop policy if exists "read published posts" on public.posts;
create policy "read published posts" on public.posts for select using (published or public.is_admin());
drop policy if exists "admin writes posts" on public.posts;
create policy "admin writes posts" on public.posts for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "read approved reviews" on public.reviews;
create policy "read approved reviews" on public.reviews for select using (approved or public.is_admin());
drop policy if exists "anyone can review" on public.reviews;
create policy "anyone can review" on public.reviews for insert to anon, authenticated with check (true);
drop policy if exists "admin updates reviews" on public.reviews;
create policy "admin updates reviews" on public.reviews for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin deletes reviews" on public.reviews;
create policy "admin deletes reviews" on public.reviews for delete to authenticated using (public.is_admin());
grant select on public.posts, public.reviews to anon, authenticated;
grant insert on public.reviews to anon, authenticated;
grant insert, update, delete on public.posts to authenticated;
grant update, delete on public.reviews to authenticated;

-- Starter articles (added only while the blog is empty)
insert into public.posts (slug, title, excerpt, body, published)
select * from (values
  ('how-to-choose-a-pg', 'How to choose a PG: a checklist before you pay', 'What to check on a PG visit: the room, water, power, food, safety and the real monthly cost.', 'Photos help you shortlist, but a visit tells you what living there is like. Take this checklist with you.

## The room
- How many people share it, and is there a cupboard and study space for each?
- Is there daylight and ventilation? Look for damp patches.
- If it is an AC room, how is the electricity for the AC charged?

## Daily needs
- Check water pressure in the bathroom and ask about timings.
- Ask what happens during a power cut.
- Test mobile signal and Wi-Fi inside the room, not just at the gate.

## Food
Ask which meals are included, what they cost and whether you can see the kitchen. If possible, visit around a meal time.

## Safety and rules
- Who can enter the building, and when does the gate close?
- What are the rules for visitors and late returns?

## Money
Write down the rent, security deposit, electricity, food and any other charge. Ask for the terms in writing and keep every payment receipt.', true),
  ('pg-security-deposit-questions', 'Security deposit and notice period: questions to ask', 'Understand when your deposit comes back, what can be deducted and how much notice you must give.', 'Most disagreements about a PG happen when a resident leaves. A few questions at the start can prevent them.

## Ask these before paying
- How much is the deposit, and is it separate from the first month''s rent?
- How many days'' notice must I give before leaving?
- What can be deducted from the deposit?
- When and how will the balance be returned?

## Keep a record
- Get the terms in writing, signed or sent on WhatsApp.
- Take a receipt for the deposit.
- Photograph the room on the day you move in, including any existing damage.

If anything is unclear, ask for it to be added to the written terms before you pay.', true),
  ('single-double-triple-sharing', 'Single, double or triple sharing: which suits you?', 'Compare privacy, cost and study comfort before choosing how many people share your room.', 'The number of people in a room changes both your rent and your daily routine.

## Single sharing
The most privacy and the easiest to study in. It usually costs the most.

## Double sharing
A common middle path: you split the room with one person, so routines matter. Ask who you would share with and whether you can change rooms.

## Triple sharing
Usually the lowest rent. Check that each person has storage, a charging point and enough room to move around.

## How to decide
Think about when you sleep and study, how often you take calls and what you can comfortably pay every month, including food and electricity.', true),
  ('ac-or-non-ac-pg-room', 'AC or non-AC PG room: what to ask about cost', 'Before choosing an AC room, find out how electricity is billed and what the full monthly cost will be.', 'An AC room can make summer much easier, but the rent is only part of the cost.

## Questions for an AC room
- Is electricity included in the rent or billed separately?
- Is there a separate meter, and what is the rate per unit?
- How is the bill split between roommates?
- Does the AC run during a power cut?

## Questions for a non-AC room
- Does the room have a working fan and a window that opens?
- Is a cooler allowed, and is there an extra charge?

Compare the total you expect to pay in a summer month, not only the advertised rent.', true)
) as starter(slug, title, excerpt, body, published)
where not exists (select 1 from public.posts);
