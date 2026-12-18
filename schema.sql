-- Supabase Dashboard > SQL Editor me poora paste karke Run karo.
create extension if not exists "pgcrypto";

create table if not exists properties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  city text not null,
  locality text not null,
  type text not null check (type in ('Apartment','Villa','Plot')),
  bedrooms int not null default 0,
  bathrooms int not null default 0,
  area_sqft int not null,
  price bigint not null,
  image_url text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  message text,
  property_id uuid references properties(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table properties enable row level security;
alter table leads enable row level security;

-- Visitors sirf active properties dekh sakte hain.
create policy "public read active properties" on properties for select using (is_active = true);
-- Visitors leads insert kar sakte hain, par padh nahi sakte (leads sirf dashboard me dikhengi).
create policy "public insert leads" on leads for insert with check (true);

insert into properties (title,city,locality,type,bedrooms,bathrooms,area_sqft,price,image_url,is_featured) values
('3 BHK with park view','Noida','Sector 150','Apartment',3,3,1650,14500000,'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',true),
('Corner villa with garden','Pune','Hinjewadi','Villa',4,4,3200,38500000,'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',false),
('2 BHK near metro','Gurugram','Sector 82','Apartment',2,2,1120,7800000,'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',false),
('East-facing residential plot','Jaipur','Mansarovar','Plot',0,0,2400,9600000,'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800',false);
