-- =============================================================================
-- Avisa toda a equipe (no site e por e-mail) que a coleção de Natal chegou.
-- Fica separado do SQL 016 porque usa o tipo de aviso 'novidade' criado lá.
-- Rodar de novo não repete o aviso.
-- =============================================================================

-- Aviso para toda a equipe (no site e por e-mail).
do $$
declare v_member record;
begin
  for v_member in select id, split_part(full_name, ' ', 1) as first from public.profiles where is_active loop
    perform public.notify(v_member.id, 'novidade',
      v_member.first || ', a coleção de Natal chegou na Loja!',
      'Gorro, roupa de Papai Noel e de Mamãe Noel, rena e duende estão grátis para toda a equipe até 5 de janeiro. '
      || 'É só abrir a Loja e tocar em Usar para deixar seu avatar no clima de Natal. Depois do dia 5, as peças voltam para o Polo Norte.',
      '/loja', 'novidade:natal-2026:' || v_member.id, false);
  end loop;
end $$;
