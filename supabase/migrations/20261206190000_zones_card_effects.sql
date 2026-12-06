-- Modalità a zone (docs/ZONES.md): the admin sets a character's effect from the EDITOR.
--   * zone_cards.effect: null = the engine's own effect (zones-effects-*.ts); otherwise a template
--     of packages/game-engine/src/zones-templates.ts and its values, {"template": "...",
--     "params": {...}}. The engine checks the template and the ranges (checkZoneEffectSpec): the
--     Edge Function leaves aside a spec that does not check out, and copies the specs of a match's
--     cards into its setup, so an edit never changes a match under way;
--   * admin_save_zone_effect: admins only; checks the shape here, the values in the engine (the
--     EDITOR checks them before saving, the Edge Function again when it reads them).

alter table public.zone_cards add column effect jsonb;

alter table public.zone_cards add constraint zone_cards_effect_shape check (
  effect is null
  or (
    jsonb_typeof(effect) = 'object'
    and jsonb_typeof(effect -> 'template') = 'string'
    and (effect ->> 'template') ~ '^[a-z_]{1,40}$'
    and jsonb_typeof(coalesce(effect -> 'params', '{}'::jsonb)) = 'object'
    and length(effect::text) <= 2000
  )
);

create function public.admin_save_zone_effect(p_definition uuid, p_effect jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not_admin' using errcode = '42501';
  end if;
  if not exists (select 1 from public.zone_cards where definition_id = p_definition) then
    raise exception 'zone_no_values' using errcode = '22023';
  end if;
  if p_effect is not null and (
    jsonb_typeof(p_effect) <> 'object'
    or jsonb_typeof(p_effect -> 'template') is distinct from 'string'
    or (p_effect ->> 'template') !~ '^[a-z_]{1,40}$'
    or jsonb_typeof(coalesce(p_effect -> 'params', '{}'::jsonb)) <> 'object'
    or length(p_effect::text) > 2000
  ) then
    raise exception 'invalid_request' using errcode = '22023';
  end if;
  update public.zone_cards
  set effect = p_effect, updated_at = now(), updated_by = auth.uid()
  where definition_id = p_definition;
end;
$$;

revoke execute on function public.admin_save_zone_effect(uuid, jsonb) from public, anon;
grant execute on function public.admin_save_zone_effect(uuid, jsonb) to authenticated;
