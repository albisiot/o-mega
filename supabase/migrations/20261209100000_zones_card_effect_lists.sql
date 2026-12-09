-- Modalità a zone (docs/ZONES.md): a character may have more than one effect from the EDITOR.
--   * zone_cards.effect: null = the engine's own effect; otherwise one spec {"template": "...",
--     "params": {...}} (the shape saved so far) or a list of 1 to 3 specs, which act in that order.
--     In a list the template "own" stands for the card's own effect of the engine, so an admin can
--     add effects to it. The engine checks the rest (checkZoneCardEffect in
--     packages/game-engine/src/zones-templates.ts: the templates, the values, «none» alone, «own»,
--     one «Attiva» and one «Obiettivo» at most); the Edge Function leaves aside an effect that does
--     not check out, and the card keeps its own;
--   * zone_effect_ok: the shape, for the table's check and for admin_save_zone_effect (3 is
--     ZONE_MAX_CARD_EFFECTS of the engine).

create function public.zone_effect_item_ok(p_item jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    jsonb_typeof(p_item) = 'object'
    and jsonb_typeof(p_item -> 'template') = 'string'
    and (p_item ->> 'template') ~ '^[a-z_]{1,40}$'
    and jsonb_typeof(coalesce(p_item -> 'params', '{}'::jsonb)) = 'object',
    false
  )
$$;

create function public.zone_effect_ok(p_effect jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_effect is null or (
    length(p_effect::text) <= 3000
    and case jsonb_typeof(p_effect)
      when 'object' then public.zone_effect_item_ok(p_effect)
      when 'array' then
        jsonb_array_length(p_effect) between 1 and 3
        and not exists (select 1 from jsonb_array_elements(p_effect) as e(item) where not public.zone_effect_item_ok(e.item))
      else false
    end
  )
$$;

alter table public.zone_cards drop constraint zone_cards_effect_shape;
alter table public.zone_cards add constraint zone_cards_effect_shape check (public.zone_effect_ok(effect));

create or replace function public.admin_save_zone_effect(p_definition uuid, p_effect jsonb)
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
  if not public.zone_effect_ok(p_effect) then
    raise exception 'invalid_request' using errcode = '22023';
  end if;
  update public.zone_cards
  set effect = p_effect, updated_at = now(), updated_by = auth.uid()
  where definition_id = p_definition;
end;
$$;
