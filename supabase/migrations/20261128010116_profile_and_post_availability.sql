alter table public.profiles drop constraint profiles_career_stage_check;
alter table public.profiles add constraint profiles_career_stage_check check (career_stage in ('Undergraduate student','Master’s student','PhD student','Professor','Industry professional','Other researcher'));
create table public.notification_preferences (
 user_id uuid primary key references public.profiles(id) on delete cascade,
 email_enabled boolean not null default false
);
alter table public.notification_preferences enable row level security;
grant select,insert,update on public.notification_preferences to authenticated;
create policy own_preferences on public.notification_preferences for all to authenticated using ((select auth.uid())=user_id and private.is_verified_member()) with check ((select auth.uid())=user_id and private.is_verified_member());
create function private.valid_post_availability(slots jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare item jsonb; a timestamptz; b timestamptz;
begin
 if jsonb_typeof(slots) <> 'array' then return false; end if;
 if jsonb_array_length(slots)>12 then return false; end if;
 for item in select * from jsonb_array_elements(slots) loop
  if jsonb_typeof(item)<>'object' or not (item ?& array['start','end','zone']) then return false; end if;
  a := (item->>'start')::timestamptz; b := (item->>'end')::timestamptz;
  if a is null or b is null or not isfinite(a) or not isfinite(b) or b<=a or b-a>interval '24 hours' or not exists(select 1 from pg_timezone_names where name=item->>'zone') then return false; end if;
 end loop;
 return true;
exception when others then return false;
end $$;
revoke all on function private.valid_post_availability(jsonb) from public;
grant execute on function private.valid_post_availability(jsonb) to authenticated;
alter table public.posts add column availability_slots jsonb not null default '[]'::jsonb check (private.valid_post_availability(availability_slots));
grant update(availability_slots) on public.posts to authenticated;
