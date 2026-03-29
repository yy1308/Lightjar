-- LightJar Phase 1 Database Schema

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- Families table
create table families (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  invite_code text unique not null default substr(md5(random()::text), 1, 8),
  weekly_time_limit integer not null default 420, -- minutes
  weekday_multiplier numeric(3,1) not null default 2.0,
  weekend_multiplier numeric(3,1) not null default 1.0,
  homework_deadline_hour integer not null default 19,
  created_at timestamptz not null default now()
);

-- User profiles (extends Supabase auth.users)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  family_id uuid references families(id) on delete cascade,
  display_name text not null,
  role text not null check (role in ('parent', 'child', 'grandparent')),
  avatar_url text,
  level integer not null default 1,
  exp integer not null default 0,
  trust_level integer not null default 0 check (trust_level between 0 and 4),
  created_at timestamptz not null default now()
);

-- Task templates (defined by parents)
create table task_templates (
  id uuid primary key default uuid_generate_v4(),
  family_id uuid not null references families(id) on delete cascade,
  title text not null,
  description text not null default '',
  tier text not null check (tier in ('S', 'A', 'B')),
  coins_reward integer not null,
  stardust_reward integer not null default 0,
  daily_limit integer not null default 1,
  requires_evidence boolean not null default false,
  evidence_type text check (evidence_type in ('photo', 'audio', 'screenshot')),
  is_active boolean not null default true,
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now()
);

-- Task submissions (by children)
create table task_submissions (
  id uuid primary key default uuid_generate_v4(),
  template_id uuid not null references task_templates(id) on delete cascade,
  child_id uuid not null references profiles(id),
  family_id uuid not null references families(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  evidence_url text,
  note text,
  reviewed_by uuid references profiles(id),
  reviewed_at timestamptz,
  bonus_stardust integer not null default 0,
  created_at timestamptz not null default now()
);

-- Currency transactions ledger
create table currency_transactions (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid not null references profiles(id) on delete cascade,
  family_id uuid not null references families(id) on delete cascade,
  type text not null check (type in ('earn', 'spend', 'bonus', 'expire')),
  coins_amount integer not null default 0,
  stardust_amount integer not null default 0,
  description text not null default '',
  reference_id uuid,
  created_at timestamptz not null default now()
);

-- Screen time sessions
create table screen_time_sessions (
  id uuid primary key default uuid_generate_v4(),
  child_id uuid not null references profiles(id) on delete cascade,
  family_id uuid not null references families(id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  minutes_used integer not null default 0,
  coins_spent integer not null default 0,
  multiplier numeric(3,1) not null default 1.0,
  created_at timestamptz not null default now()
);

-- Daily sign-in records
create table sign_ins (
  id uuid primary key default uuid_generate_v4(),
  child_id uuid not null references profiles(id) on delete cascade,
  family_id uuid not null references families(id) on delete cascade,
  date date not null default current_date,
  streak_days integer not null default 1,
  bonus_coins integer not null default 0,
  bonus_stardust integer not null default 0,
  created_at timestamptz not null default now(),
  unique (child_id, date) -- one sign-in per day per child
);

-- Gacha pools (seasonal reward draws)
create table gacha_pools (
  id uuid primary key default uuid_generate_v4(),
  family_id uuid not null references families(id) on delete cascade,
  name text not null,
  description text not null default '',
  cost_stardust integer not null default 3,
  is_active boolean not null default true,
  season_start date not null,
  season_end date not null,
  created_at timestamptz not null default now()
);

-- Gacha items within pools
create table gacha_items (
  id uuid primary key default uuid_generate_v4(),
  pool_id uuid not null references gacha_pools(id) on delete cascade,
  name text not null,
  description text not null default '',
  rarity text not null check (rarity in ('common', 'rare', 'epic', 'legendary')),
  total_quantity integer not null default 1,
  remaining_quantity integer not null default 1,
  icon text not null default ''
);

-- Gacha draw history
create table gacha_draws (
  id uuid primary key default uuid_generate_v4(),
  pool_id uuid not null references gacha_pools(id) on delete cascade,
  child_id uuid not null references profiles(id) on delete cascade,
  item_id uuid not null references gacha_items(id),
  created_at timestamptz not null default now()
);

-- Homework completion tracking (daily boolean)
create table homework_status (
  id uuid primary key default uuid_generate_v4(),
  child_id uuid not null references profiles(id) on delete cascade,
  family_id uuid not null references families(id) on delete cascade,
  date date not null default current_date,
  completed boolean not null default false,
  completed_at timestamptz,
  confirmed_by uuid references profiles(id),
  unique (child_id, date)
);

-- Indexes for common queries
create index idx_profiles_family on profiles(family_id);
create index idx_task_templates_family on task_templates(family_id);
create index idx_task_submissions_family_status on task_submissions(family_id, status);
create index idx_task_submissions_child on task_submissions(child_id, created_at desc);
create index idx_currency_transactions_profile on currency_transactions(profile_id, created_at desc);
create index idx_screen_time_child on screen_time_sessions(child_id, started_at desc);
create index idx_sign_ins_child on sign_ins(child_id, date desc);
create index idx_gacha_draws_child on gacha_draws(child_id, created_at desc);
create index idx_homework_child_date on homework_status(child_id, date);

-- Row Level Security
alter table families enable row level security;
alter table profiles enable row level security;
alter table task_templates enable row level security;
alter table task_submissions enable row level security;
alter table currency_transactions enable row level security;
alter table screen_time_sessions enable row level security;
alter table sign_ins enable row level security;
alter table gacha_pools enable row level security;
alter table gacha_items enable row level security;
alter table gacha_draws enable row level security;
alter table homework_status enable row level security;

-- RLS Policies: family members can read their family's data

-- Profiles: users can read profiles in their family
create policy "Users can view own profile"
  on profiles for select using (id = auth.uid());
create policy "Users can view family profiles"
  on profiles for select using (
    family_id in (select family_id from profiles where id = auth.uid())
  );
create policy "Users can update own profile"
  on profiles for update using (id = auth.uid());
create policy "Users can insert own profile"
  on profiles for insert with check (id = auth.uid());

-- Families: members can read, parents can update
create policy "Family members can view family"
  on families for select using (
    id in (select family_id from profiles where id = auth.uid())
  );
create policy "Parents can update family"
  on families for update using (
    id in (select family_id from profiles where id = auth.uid() and role = 'parent')
  );
create policy "Anyone can create a family"
  on families for insert with check (true);

-- Task templates: family can read, parents can manage
create policy "Family can view tasks"
  on task_templates for select using (
    family_id in (select family_id from profiles where id = auth.uid())
  );
create policy "Parents can manage tasks"
  on task_templates for all using (
    family_id in (select family_id from profiles where id = auth.uid() and role = 'parent')
  );

-- Task submissions: family can read, children submit, parents review
create policy "Family can view submissions"
  on task_submissions for select using (
    family_id in (select family_id from profiles where id = auth.uid())
  );
create policy "Children can submit tasks"
  on task_submissions for insert with check (
    child_id = auth.uid()
  );
create policy "Parents can update submissions"
  on task_submissions for update using (
    family_id in (select family_id from profiles where id = auth.uid() and role = 'parent')
  );

-- Currency transactions: own data only
create policy "Users can view own transactions"
  on currency_transactions for select using (profile_id = auth.uid());
create policy "System can insert transactions"
  on currency_transactions for insert with check (
    profile_id = auth.uid() or
    family_id in (select family_id from profiles where id = auth.uid() and role = 'parent')
  );

-- Screen time: family can view, child owns
create policy "Family can view screen time"
  on screen_time_sessions for select using (
    family_id in (select family_id from profiles where id = auth.uid())
  );
create policy "Children can manage own sessions"
  on screen_time_sessions for all using (child_id = auth.uid());

-- Sign-ins: family can view, child inserts own
create policy "Family can view sign-ins"
  on sign_ins for select using (
    family_id in (select family_id from profiles where id = auth.uid())
  );
create policy "Children can sign in"
  on sign_ins for insert with check (child_id = auth.uid());

-- Gacha: family can view pools/items, parents manage, children draw
create policy "Family can view gacha pools"
  on gacha_pools for select using (
    family_id in (select family_id from profiles where id = auth.uid())
  );
create policy "Parents manage gacha pools"
  on gacha_pools for all using (
    family_id in (select family_id from profiles where id = auth.uid() and role = 'parent')
  );
create policy "Family can view gacha items"
  on gacha_items for select using (
    pool_id in (
      select id from gacha_pools where family_id in (
        select family_id from profiles where id = auth.uid()
      )
    )
  );
create policy "Parents manage gacha items"
  on gacha_items for all using (
    pool_id in (
      select id from gacha_pools where family_id in (
        select family_id from profiles where id = auth.uid() and role = 'parent'
      )
    )
  );
create policy "Family can view draws"
  on gacha_draws for select using (
    pool_id in (
      select id from gacha_pools where family_id in (
        select family_id from profiles where id = auth.uid()
      )
    )
  );
create policy "Children can draw"
  on gacha_draws for insert with check (child_id = auth.uid());

-- Homework status: family can view, parents/grandparents can manage
create policy "Family can view homework"
  on homework_status for select using (
    family_id in (select family_id from profiles where id = auth.uid())
  );
create policy "Parents can manage homework"
  on homework_status for all using (
    family_id in (select family_id from profiles where id = auth.uid() and role in ('parent', 'grandparent'))
  );
create policy "Children can insert homework"
  on homework_status for insert with check (child_id = auth.uid());
