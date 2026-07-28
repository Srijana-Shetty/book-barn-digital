-- ============ helpers ============
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

create type public.app_role as enum ('owner','admin','inventory_manager','staff','customer');

-- ============ profiles ============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  avatar_url text,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.has_any_role(_user_id uuid, _roles public.app_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = any(_roles))
$$;

create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_any_role(_user_id, array['owner','admin','staff']::public.app_role[])
$$;

create or replace function public.can_manage_content(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_any_role(_user_id, array['owner','admin','inventory_manager']::public.app_role[])
$$;

create or replace function public.is_admin(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_any_role(_user_id, array['owner','admin']::public.app_role[])
$$;

create policy "profiles_select_own_or_staff" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_staff(auth.uid()));
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles_update_own_or_admin" on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin(auth.uid()));
create trigger profiles_updated before update on public.profiles for each row execute function public.set_updated_at();

create policy "user_roles_select_own_or_admin" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.is_admin(auth.uid()));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.email)
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'customer')
  on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ catalogue ============
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  sort_order int not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.authors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  bio text,
  image_url text,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.publishers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  website text,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  subtitle text,
  description text,
  author_id uuid references public.authors(id) on delete set null,
  publisher_id uuid references public.publishers(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  isbn text,
  language text default 'English',
  edition text,
  pages int,
  price numeric(10,2) not null default 0,
  discount_price numeric(10,2),
  quantity int not null default 0,
  cover_url text,
  tags text[] not null default '{}',
  is_featured boolean not null default false,
  is_bestseller boolean not null default false,
  is_new_arrival boolean not null default false,
  visibility boolean not null default true,
  status text not null default 'published',
  views int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index books_visible_idx on public.books (visibility, status);
create table public.book_images (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  image_url text not null,
  alt_text text,
  sort_order int not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.inventory (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  change int not null,
  reason text not null default 'adjustment',
  note text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============ commerce ============
create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text,
  full_name text not null,
  phone text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  pincode text not null,
  country text not null default 'India',
  is_default boolean not null default false,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text,
  discount_type text not null default 'percent',
  discount_value numeric(10,2) not null default 0,
  min_order numeric(10,2) not null default 0,
  expires_at timestamptz,
  usage_limit int,
  used_count int not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('BB-' || to_char(now(),'YYMMDD') || '-' || upper(substr(md5(random()::text),1,6))),
  user_id uuid references auth.users(id) on delete set null,
  shipping_address_id uuid references public.addresses(id) on delete set null,
  billing_address_id uuid references public.addresses(id) on delete set null,
  subtotal numeric(10,2) not null default 0,
  discount numeric(10,2) not null default 0,
  shipping numeric(10,2) not null default 0,
  tax numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  coupon_code text,
  payment_status text not null default 'pending',
  status text not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  book_id uuid references public.books(id) on delete set null,
  title text not null,
  unit_price numeric(10,2) not null default 0,
  quantity int not null default 1,
  total numeric(10,2) not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  provider text not null default 'razorpay',
  provider_order_id text,
  provider_payment_id text,
  amount numeric(10,2) not null default 0,
  currency text not null default 'INR',
  method text,
  status text not null default 'created',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.wishlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, book_id)
);
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text,
  link text,
  is_read boolean not null default false,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============ site content ============
create table public.website_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null default '{}'::jsonb,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.hero_banners (
  id uuid primary key default gen_random_uuid(),
  heading text not null,
  subheading text,
  description text,
  image_url text,
  overlay_opacity numeric(3,2) not null default 0.55,
  primary_label text,
  primary_href text,
  secondary_label text,
  secondary_href text,
  sort_order int not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.service_sections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  icon text not null default 'BookOpen',
  image_url text,
  sort_order int not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.gallery (
  id uuid primary key default gen_random_uuid(),
  title text,
  image_url text not null,
  category text,
  sort_order int not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.faq (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order int not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  status text not null default 'unread',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============ grants ============
grant select on public.categories, public.authors, public.publishers, public.books,
  public.book_images, public.hero_banners, public.service_sections, public.gallery,
  public.faq, public.website_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.authors, public.publishers, public.books,
  public.book_images, public.hero_banners, public.service_sections, public.gallery,
  public.faq, public.website_settings, public.inventory, public.coupons to authenticated;
grant select on public.inventory, public.coupons to authenticated;
grant select, insert, update, delete on public.addresses, public.orders, public.order_items,
  public.wishlist, public.notifications, public.payments to authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;
grant all on public.categories, public.authors, public.publishers, public.books, public.book_images,
  public.inventory, public.addresses, public.coupons, public.orders, public.order_items,
  public.payments, public.wishlist, public.notifications, public.website_settings,
  public.hero_banners, public.service_sections, public.gallery, public.faq,
  public.contact_messages to service_role;

-- ============ RLS ============
alter table public.categories enable row level security;
alter table public.authors enable row level security;
alter table public.publishers enable row level security;
alter table public.books enable row level security;
alter table public.book_images enable row level security;
alter table public.inventory enable row level security;
alter table public.addresses enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.wishlist enable row level security;
alter table public.notifications enable row level security;
alter table public.website_settings enable row level security;
alter table public.hero_banners enable row level security;
alter table public.service_sections enable row level security;
alter table public.gallery enable row level security;
alter table public.faq enable row level security;
alter table public.contact_messages enable row level security;

-- public content read
create policy "categories_public_read" on public.categories for select to anon, authenticated using (status = 'active');
create policy "authors_public_read" on public.authors for select to anon, authenticated using (status = 'active');
create policy "publishers_public_read" on public.publishers for select to anon, authenticated using (status = 'active');
create policy "books_public_read" on public.books for select to anon, authenticated
  using ((visibility = true and status = 'published') or public.can_manage_content(auth.uid()));
create policy "book_images_public_read" on public.book_images for select to anon, authenticated using (status = 'active');
create policy "hero_public_read" on public.hero_banners for select to anon, authenticated using (status = 'active');
create policy "services_public_read" on public.service_sections for select to anon, authenticated using (status = 'active');
create policy "gallery_public_read" on public.gallery for select to anon, authenticated using (status = 'active');
create policy "faq_public_read" on public.faq for select to anon, authenticated using (status = 'active');
create policy "settings_public_read" on public.website_settings for select to anon, authenticated using (status = 'active');

-- content management
create policy "categories_manage" on public.categories for all to authenticated using (public.can_manage_content(auth.uid())) with check (public.can_manage_content(auth.uid()));
create policy "authors_manage" on public.authors for all to authenticated using (public.can_manage_content(auth.uid())) with check (public.can_manage_content(auth.uid()));
create policy "publishers_manage" on public.publishers for all to authenticated using (public.can_manage_content(auth.uid())) with check (public.can_manage_content(auth.uid()));
create policy "books_manage" on public.books for all to authenticated using (public.can_manage_content(auth.uid())) with check (public.can_manage_content(auth.uid()));
create policy "book_images_manage" on public.book_images for all to authenticated using (public.can_manage_content(auth.uid())) with check (public.can_manage_content(auth.uid()));
create policy "inventory_manage" on public.inventory for all to authenticated using (public.can_manage_content(auth.uid())) with check (public.can_manage_content(auth.uid()));
create policy "hero_manage" on public.hero_banners for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy "services_manage" on public.service_sections for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy "gallery_manage" on public.gallery for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy "faq_manage" on public.faq for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy "settings_manage" on public.website_settings for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy "coupons_read" on public.coupons for select to authenticated using (status = 'active' or public.is_admin(auth.uid()));
create policy "coupons_manage" on public.coupons for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- customer-owned
create policy "addresses_own" on public.addresses for all to authenticated using (user_id = auth.uid() or public.is_staff(auth.uid())) with check (user_id = auth.uid());
create policy "wishlist_own" on public.wishlist for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notifications_own" on public.notifications for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "orders_own_read" on public.orders for select to authenticated using (user_id = auth.uid() or public.is_staff(auth.uid()));
create policy "orders_own_insert" on public.orders for insert to authenticated with check (user_id = auth.uid());
create policy "orders_staff_update" on public.orders for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "order_items_read" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_staff(auth.uid()))));
create policy "order_items_insert" on public.order_items for insert to authenticated
  with check (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "payments_read" on public.payments for select to authenticated using (user_id = auth.uid() or public.is_staff(auth.uid()));

-- messages
create policy "messages_public_insert" on public.contact_messages for insert to anon, authenticated with check (true);
create policy "messages_staff_read" on public.contact_messages for select to authenticated using (public.is_staff(auth.uid()));
create policy "messages_staff_update" on public.contact_messages for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "messages_admin_delete" on public.contact_messages for delete to authenticated using (public.is_admin(auth.uid()));

-- updated_at triggers
do $$ declare t text;
begin
  foreach t in array array['categories','authors','publishers','books','book_images','inventory','addresses','coupons','orders','order_items','payments','wishlist','notifications','website_settings','hero_banners','service_sections','gallery','faq','contact_messages']
  loop
    execute format('create trigger %I_updated before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ============ seed ============
insert into public.website_settings (key, value) values
('business', '{"name":"The Book Barn","tagline":"More Than a Bookstore","company":"Emerald Enterprises","logo_url":null,"favicon_url":null,"description":"The Book Barn is a one-stop destination for academic books, story books, competitive books, school supplies, office supplies, printing, Xerox services, book fairs, exhibitions and library setup."}'::jsonb),
('contact', '{"address_lines":["Shop No. 6","Hennur Bagalur Main Road","Next to Sriram Luxor Apartments","Kannur","Bangalore - 560077"],"phones":["+91 96117 72177","+91 70229 95778"],"email":"print.emeraldenterprises@gmail.com","whatsapp":"919611772177","map_embed_url":"https://www.google.com/maps?q=Hennur%20Bagalur%20Main%20Road%2C%20Kannur%2C%20Bangalore%20560077&output=embed","map_link":"https://www.google.com/maps/search/?api=1&query=Hennur+Bagalur+Main+Road+Kannur+Bangalore+560077"}'::jsonb),
('hours', '{"weekday":"Monday - Saturday: 9:00 AM - 9:00 PM","sunday":"Sunday: 10:00 AM - 2:00 PM"}'::jsonb),
('social', '{"facebook":"#","instagram":"#","twitter":"#","youtube":"#"}'::jsonb);

insert into public.hero_banners (heading, subheading, primary_label, primary_href, secondary_label, secondary_href, sort_order) values
('More Than a Bookstore','Academic Books, Story Books, Printing, Xerox, School Supplies, Library Setup and much more.','Explore Services','/services','Contact Us','/contact',0);

insert into public.service_sections (title, slug, description, icon, sort_order) values
('Academic Books','academic-books','Curated textbooks and reference titles for every board, class and syllabus.','GraduationCap',1),
('Story Books','story-books','Picture books, chapter books and timeless classics for every young reader.','BookOpen',2),
('Competitive Books','competitive-books','Trusted preparation material for entrance and competitive examinations.','Trophy',3),
('Activity Books','activity-books','Colouring, puzzles and skill-building workbooks that make learning joyful.','Palette',4),
('STEAM Books','steam-books','Science, technology, engineering, art and maths titles that spark curiosity.','FlaskConical',5),
('School Supplies','school-supplies','Notebooks, stationery, geometry sets and everything a classroom needs.','Backpack',6),
('Office Supplies','office-supplies','Files, paper, stationery and daily essentials for busy workplaces.','Briefcase',7),
('Printing','printing','High-quality colour and black-and-white printing for every requirement.','Printer',8),
('Xerox','xerox','Fast, crisp photocopying with bulk and same-day turnaround.','Copy',9),
('Library Setup','library-setup','End-to-end library planning, cataloguing and stocking for institutions.','Library',10),
('Book Fairs','book-fairs','On-site book fairs organised for schools and communities.','Tent',11),
('School Exhibitions','school-exhibitions','Curated exhibitions that bring reading culture into your campus.','Presentation',12);

insert into public.faq (question, answer, sort_order) values
('Do you supply books for all school boards?','Yes. We stock academic titles across CBSE, ICSE, State Board and international curricula, and we can source specific requirements on request.',1),
('Can you set up a library for our school?','Absolutely. We handle everything from shelving and cataloguing to curated title selection for schools, colleges, institutions and corporate libraries.',2),
('Do you take bulk printing orders?','Yes. We handle printing, photocopy, binding, lamination, project printing and poster printing, including large bulk orders.',3),
('Do you organise book fairs?','We organise on-campus book fairs and exhibitions for schools and institutions across Bangalore. Contact us to plan dates.',4);