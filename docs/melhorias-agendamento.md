# Melhorias de UX – Sistema de Agendamento (visão do cliente)

**Site:** https://agendamento.jeimilimendes.com.br/
**Telas avaliadas:** Dashboard, Agendamentos (incl. modal "Novo agendamento"), Serviços, Profissionais
**Data da avaliação:** 30/11/2026

## Contexto

O sistema está funcional e o visual é limpo e consistente (paleta rosa, navegação simples). Porém, a experiência ainda parece um **painel administrativo** e não uma área pensada para o **cliente final** que quer marcar um horário. As tarefas abaixo estão em ordem de prioridade.

> Antes de implementar, explore o código para entender a estrutura atual (rotas, componentes, modelo de dados de agendamento/serviço/profissional) e mantenha o padrão visual existente.

---

## 1. Fluxo de agendamento (prioridade alta)

Modal atual: campos `Serviço`, `Profissional` e `Data e horário` (input `datetime-local` livre) + botões `Cancelar` / `Salvar`.

- [ ] **Horários disponíveis em vez de data/hora livre**: trocar o input `datetime-local` por seleção de data (calendário) + lista de horários livres do profissional escolhido, considerando a duração do serviço e os agendamentos existentes.
- [ ] **Filtrar profissionais pelo serviço**: depois que o serviço for escolhido, mostrar só os profissionais que o atendem. Se não existir relação serviço↔profissional no modelo de dados, criar.
- [ ] **Validações no backend e no frontend**:
  - bloquear datas e horários no passado;
  - bloquear conflito de horário (mesmo profissional com dois atendimentos sobrepostos, considerando a duração);
  - respeitar o horário de funcionamento.
- [ ] **Resumo antes de confirmar**: mostrar serviço, profissional, data/hora, duração e preço. Renomear o botão `Salvar` para `Confirmar agendamento`.
- [ ] **Campo opcional "Observações"** (ex.: "cabelo longo", "alergia a esmalte X").
- [ ] **Feedback de sucesso**: depois de salvar, mostrar uma confirmação clara (toast ou tela de sucesso com o resumo).
- [ ] *(Opcional / futuro)* Lembrete por WhatsApp ou e-mail.

## 2. Linguagem e informações voltadas ao cliente

- [ ] **Remover a coluna "Cliente"** da tabela de Agendamentos quando quem está logado é um cliente, porque ela repete o próprio nome em todas as linhas.
- [ ] **Dashboard**: em "Próximos agendamentos", trocar `com Ana Souza · Jeimili Siqueira` por `com Ana Souza` quando o usuário for o cliente.
- [ ] **Renomear "Excluir" para "Cancelar agendamento"** e:
  - pedir confirmação com um modal próprio (não usar `window.confirm`);
  - mostrar a política de cancelamento (ex.: até 2h antes; deixar configurável).
- [ ] **Status do agendamento**: exibir um badge (Confirmado / Pendente / Concluído / Cancelado).
- [ ] **Histórico**: separar "Próximos" e "Anteriores" na tela de Agendamentos.
- [ ] Ajustar o texto de "Editar" para **"Remarcar"**, se a edição for só de data/horário.

## 3. Dashboard

- [ ] Remover ou repensar os cards **"Serviços: 3"** e **"Profissionais: 2"**, que não ajudam o cliente.
- [ ] **"Hoje"** e **"Próximos"** repetem a mesma informação quando os agendamentos são do dia. Substituir por um **card de destaque "Seu próximo horário"** (ex.: "Hoje às 18:00 – Corte de cabelo com Ana Souza") com ações `Remarcar` e `Cancelar`.
- [ ] Adicionar um **CTA principal "Agendar"** em destaque.
- [ ] **Corrigir a formatação de data**: hoje aparece `Seg., 30 De Nov.`, com "De" em maiúscula. Usar `seg., 30 de nov.` (ou `Segunda, 30 de novembro`). Mostrar **"Hoje"** / **"Amanhã"** quando for o caso.

## 4. Telas Serviços e Profissionais

- [ ] **Serviços**: botão `Agendar` em cada linha/card, que abre o modal com o serviço já preenchido.
- [ ] **Serviços**: adicionar descrição curta e foto/ícone (campos opcionais no modelo).
- [ ] **Profissionais**: botão `Agendar com [nome]`, que abre o modal com o profissional já preenchido.
- [ ] **Profissionais**: foto real (avatar) com fallback para as iniciais, especialidades e lista de serviços que atende.

## 5. Visual e acessibilidade

- [ ] **Contraste**: textos cinza-claro sobre fundo rosa-claro, o botão "Excluir" cinza e os números finos dos cards estão com contraste baixo. Garantir pelo menos WCAG AA (4.5:1 para texto normal).
- [ ] Aumentar o peso da fonte dos números dos cards do Dashboard.
- [ ] **Identidade**: substituir o logo placeholder (bolinha rosa) pela marca do salão e usar o nome do estabelecimento no `<title>` da página (hoje é "Agendamentos").
- [ ] **Espaço vazio** abaixo do conteúdo: considerar um rodapé com endereço, horário de funcionamento e botão de WhatsApp.
- [ ] Garantir estados de foco visíveis e `aria-label` nos botões de ícone (ex.: o "×" do modal).

## 6. Responsividade (verificar)

- [ ] Testar todas as telas em ~375–390px de largura. Existe no DOM um layout alternativo de cartões, provavelmente a versão mobile, mas ele não foi validado visualmente.
- [ ] No mobile, o modal de agendamento deve ocupar a tela inteira (ou virar bottom sheet), e os botões devem ter área de toque de pelo menos 44px.

---

## Critérios de aceite gerais

- O cliente consegue agendar sem precisar adivinhar horários disponíveis.
- Não é possível criar agendamento no passado nem com conflito de horário.
- Nenhuma tela mostra informação redundante do próprio usuário.
- Textos passam no contraste WCAG AA.
- Todas as telas funcionam bem no celular.
