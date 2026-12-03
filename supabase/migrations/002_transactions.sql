create or replace function public.save_state(payload jsonb,expected_revision bigint) returns bigint language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); rev bigint; x jsonb; item jsonb;
begin
 if uid is null then raise exception 'authentication required'; end if;
 if octet_length(payload::text)>4000000 then raise exception 'backup exceeds 4 MB; export and archive older data'; end if;
 if payload->>'version' <> '1' or payload->>'demo' <> 'false' or jsonb_typeof(payload->'owned') <> 'array' or jsonb_typeof(payload->'wears') <> 'array' then raise exception 'invalid state'; end if;
 if jsonb_array_length(payload->'wears')>10000 or jsonb_array_length(payload->'owned')>1000 then raise exception 'backup limit exceeded'; end if;
 insert into public.app_states(user_id,payload,revision) values(uid,'{}',0) on conflict do nothing;
 select revision into rev from public.app_states where user_id=uid for update;
 if rev<>expected_revision then raise exception 'backup revision conflict'; end if;
 insert into public.profiles(user_id,display_name) values(uid,left(payload->'profile'->>'name',100)) on conflict(user_id) do update set display_name=excluded.display_name,updated_at=now();
 insert into public.user_preferences(user_id,preferences) values(uid,payload->'profile') on conflict(user_id) do update set preferences=excluded.preferences;
 delete from public.user_fragrances where user_id=uid;
 for x in select value from jsonb_array_elements(payload->'owned') loop
 insert into public.user_fragrances values(uid,x->>'fragranceId',x);
 end loop;
 delete from public.wear_logs where user_id=uid;
 for x in select value from jsonb_array_elements(payload->'wears') loop
 insert into public.wear_logs values(uid,x->>'id',(x->>'at')::timestamptz,x->'recommendation'->'context',x->'recommendation'->>'source');
 for item in select value from jsonb_array_elements(x->'recommendation'->'items') loop
 insert into public.wear_log_fragrances values(uid,x->>'id',item->>'fragranceId',(item->>'sprays')::int,item->'zones');
 end loop;
 if x ? 'rating' and x->'rating' <> 'null'::jsonb then insert into public.ratings values(uid,x->>'id',(x->'rating'->>'stars')::int,x->'rating'); end if;
 end loop;
 delete from public.combinations where user_id=uid;
 for x in select value from jsonb_array_elements(payload->'combinations') loop
 insert into public.combinations(user_id,id,title,notes) values(uid,x->>'id',left(x->>'name',200),x->>'notes');
 for item in select value from jsonb_array_elements(x->'items') loop
 insert into public.combination_fragrances values(uid,x->>'id',item->>'fragranceId',(item->>'sprays')::int,item->'zones');
 end loop;
 end loop;
 update public.app_states set payload=save_state.payload,revision=rev+1,updated_at=now() where user_id=uid;
 return rev+1;
end $$;
revoke all on function public.save_state(jsonb,bigint) from public,anon;
grant execute on function public.save_state(jsonb,bigint) to authenticated;
-- Service-only rate limiting. JWT identity is resolved in the Edge Function first.
create function public.consume_rate_limit(uid uuid,action_name text,max_hits int) returns boolean language plpgsql security definer set search_path='' as $$
declare hits_now int;
begin
 insert into private.rate_limits values(uid,action_name,date_trunc('hour',now()),1)
 on conflict(user_id,action,window_start) do update set hits=private.rate_limits.hits+1 returning hits into hits_now;
 delete from private.rate_limits where window_start < now()-interval '2 days';
 return hits_now<=max_hits;
end $$;
revoke all on function public.consume_rate_limit(uuid,text,int) from public,anon,authenticated;
grant execute on function public.consume_rate_limit(uuid,text,int) to service_role;
create function public.store_apple_token(uid uuid,token text) returns void language sql security definer set search_path='' as $$insert into private.apple_tokens values(uid,token) on conflict(user_id) do update set encrypted_token=excluded.encrypted_token;$$;
create function public.get_apple_token(uid uuid) returns text language sql security definer set search_path='' as $$select encrypted_token from private.apple_tokens where user_id=uid;$$;
revoke all on function public.store_apple_token(uuid,text) from public,anon,authenticated;
revoke all on function public.get_apple_token(uuid) from public,anon,authenticated;
grant execute on function public.store_apple_token(uuid,text),public.get_apple_token(uuid) to service_role;
