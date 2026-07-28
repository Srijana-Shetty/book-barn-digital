create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  has_owner boolean;
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.email)
  on conflict (id) do nothing;

  select exists (select 1 from public.user_roles where role = 'owner') into has_owner;

  insert into public.user_roles (user_id, role)
  values (new.id, case when has_owner then 'customer'::app_role else 'owner'::app_role end)
  on conflict do nothing;
  return new;
end
$$;

insert into public.user_roles (user_id, role)
select id, 'owner'::app_role from auth.users order by created_at limit 1
on conflict do nothing;