-- =============================================================================
-- Gestores de contas podem corrigir o nickname de um integrante.
-- O nickname é o que a pessoa usa para entrar; a senha não muda.
-- A troca fica no histórico (trigger log_activity da tabela profiles).
-- =============================================================================
create or replace function public.admin_set_nickname(p_id uuid, p_nickname text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_account_manager() then
    raise exception 'Apenas gestores de contas podem alterar nicknames.' using errcode = '42501';
  end if;

  update public.profiles set nickname = lower(btrim(p_nickname)) where id = p_id;
  if not found then
    raise exception 'Integrante não encontrado.' using errcode = 'P0002';
  end if;
end;
$$;

revoke execute on function public.admin_set_nickname(uuid, text) from public, anon;
grant execute on function public.admin_set_nickname(uuid, text) to authenticated;
