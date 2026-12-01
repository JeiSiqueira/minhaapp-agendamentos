import React, { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useCreateAgendamento, useUpdateAgendamento, useServicos, useProfissionais, useHorariosOcupados } from '../../api/hooks';
import { mensagemDeErro, useAuth } from '../../auth/AuthContext';
import Button from '../../components/Button';
import Select from '../../components/Select';
import Input from '../../components/Input';
import Alert from '../../components/Alert';
import { Agendamento, Profissional, Servico } from '../../types';
import { formatDuracao, formatHora, formatPreco, formatQuando, paraInputDia } from '../../utils/dateHelpers';
import { abreNoDia, horariosLivres } from '../../utils/horarios';

interface AgendamentoFormProps {
  /** Preenchido = remarcar esse agendamento. */
  agendamento?: Agendamento;
  /** Serviço já escolhido (ex.: botão "Agendar" na tela de Serviços). */
  servicoIdInicial?: number;
  onClose: () => void;
}

interface Resumo {
  servico: Servico;
  profissional: Profissional;
  inicio: string;
}

const ResumoAgendamento: React.FC<Resumo> = ({ servico, profissional, inicio }) => (
  <dl className="space-y-2 rounded-xl bg-pink-50 p-4 text-sm">
    {[
      ['Serviço', servico.nome],
      ['Profissional', profissional.nome],
      ['Quando', formatQuando(inicio)],
      ['Duração', formatDuracao(servico.duracaoMinutos)],
      ['Preço', formatPreco(servico.preco)],
    ].map(([rotulo, valor]) => (
      <div key={rotulo} className="flex justify-between gap-4">
        <dt className="text-gray-600">{rotulo}</dt>
        <dd className="text-right font-medium text-gray-800">{valor}</dd>
      </div>
    ))}
  </dl>
);

// O agendamento é sempre feito para quem está logado (a API usa o usuário do token).
const AgendamentoForm: React.FC<AgendamentoFormProps> = ({ agendamento, servicoIdInicial, onClose }) => {
  const { sessao } = useAuth();
  const queryClient = useQueryClient();
  const createMutation = useCreateAgendamento();
  const updateMutation = useUpdateAgendamento();
  const { data: servicos } = useServicos();
  const { data: profissionais } = useProfissionais();

  const [servicoId, setServicoId] = useState(servicoIdInicial ?? 0);
  const [profissionalId, setProfissionalId] = useState(0);
  const [dia, setDia] = useState(agendamento ? paraInputDia(new Date(agendamento.data)) : '');
  const [inicio, setInicio] = useState(agendamento?.data ?? '');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [confirmado, setConfirmado] = useState<Resumo | null>(null);

  // A API devolve só os nomes; ao remarcar, encontramos os ids pelos nomes
  useEffect(() => {
    if (!agendamento) return;
    const s = servicos?.find((x) => x.nome === agendamento.servico);
    const p = profissionais?.find((x) => x.nome === agendamento.profissional);
    if (s) setServicoId(s.id);
    if (p) setProfissionalId(p.id);
  }, [agendamento, servicos, profissionais]);

  const servico = servicos?.find((s) => s.id === servicoId);
  const profissional = profissionais?.find((p) => p.id === profissionalId);
  const ocupados = useHorariosOcupados(profissionalId, dia);

  const livres = useMemo(() => {
    if (!servico || !profissional || !dia) return [];
    const intervalos = (ocupados.data ?? [])
      .map((o) => ({ inicio: new Date(o.inicio), fim: new Date(o.fim) }))
      // Ao remarcar, o horário atual do próprio agendamento não conta como ocupado
      .filter((o) => !(agendamento && profissional.nome === agendamento.profissional
        && o.inicio.getTime() === new Date(agendamento.data).getTime()));
    return horariosLivres(dia, servico.duracaoMinutos, intervalos);
  }, [servico, profissional, dia, ocupados.data, agendamento]);

  // Se o horário escolhido deixou de estar livre (trocou serviço, profissional ou dia), limpa a escolha
  const pronto = !!(servico && profissional && dia) && !ocupados.isLoading;
  useEffect(() => {
    if (pronto && inicio && !livres.some((h) => h.getTime() === new Date(inicio).getTime())) setInicio('');
  }, [pronto, livres, inicio]);

  const confirmar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!servico || !profissional || !inicio) return;
    setErro(null);
    setEnviando(true);
    const corpo = { usuarioId: agendamento?.usuarioId ?? sessao!.usuarioId, servicoId, profissionalId, data: new Date(inicio).toISOString() };
    try {
      if (agendamento) await updateMutation.mutateAsync({ id: agendamento.id, ...corpo });
      else await createMutation.mutateAsync(corpo);
      setConfirmado({ servico, profissional, inicio });
    } catch (err) {
      setErro(mensagemDeErro(err, 'Não foi possível concluir o agendamento.'));
      // Alguém pode ter reservado o horário agora: atualiza a lista
      queryClient.invalidateQueries({ queryKey: ['ocupados'] });
    } finally {
      setEnviando(false);
    }
  };

  if (confirmado) {
    return (
      <div role="status">
        <div className="mb-5 flex flex-col items-center text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-pink-100 text-pink-600">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-6 w-6" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </span>
          <p className="text-lg font-medium text-gray-800">{agendamento ? 'Horário remarcado!' : 'Agendamento confirmado!'}</p>
          <p className="mt-1 text-sm text-gray-600">Te esperamos {formatQuando(confirmado.inicio).replace(/^\S/, (c) => c.toLowerCase())}.</p>
        </div>
        <ResumoAgendamento {...confirmado} />
        <Button fullWidth className="mt-6" onClick={onClose}>Fechar</Button>
      </div>
    );
  }

  const servicoOptions = servicos?.map((s) => ({ value: s.id, label: `${s.nome} · ${formatPreco(s.preco)} · ${formatDuracao(s.duracaoMinutos)}` })) || [];
  const profissionalOptions = profissionais?.map((p) => ({ value: p.id, label: p.nome })) || [];
  const hoje = paraInputDia(new Date());

  let horarios: React.ReactNode;
  if (!servico || !profissional || !dia) {
    horarios = <p className="text-sm text-gray-600">Escolha o serviço, o profissional e a data para ver os horários livres.</p>;
  } else if (!abreNoDia(dia)) {
    horarios = <p className="text-sm text-gray-600">O salão não abre neste dia. Escolha outra data.</p>;
  } else if (ocupados.isLoading) {
    horarios = <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-11 animate-pulse rounded-lg bg-pink-100/60" />)}</div>;
  } else if (livres.length === 0) {
    horarios = <p className="text-sm text-gray-600">Nenhum horário livre neste dia. Tente outra data.</p>;
  } else {
    horarios = (
      <>
        {ocupados.isError && (
          <p className="mb-2 text-xs text-gray-600">Não foi possível consultar a agenda agora; a disponibilidade é conferida ao confirmar.</p>
        )}
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Horários livres">
          {livres.map((h) => {
            const escolhido = !!inicio && h.getTime() === new Date(inicio).getTime();
            return (
              <button
                key={h.getTime()}
                type="button"
                role="radio"
                aria-checked={escolhido}
                onClick={() => setInicio(h.toISOString())}
                className={`min-h-[44px] rounded-lg border text-sm font-medium transition ${escolhido
                  ? 'border-pink-600 bg-pink-600 text-white'
                  : 'border-pink-200 bg-white text-pink-700 hover:bg-pink-50'}`}
              >
                {formatHora(h)}
              </button>
            );
          })}
        </div>
      </>
    );
  }

  return (
    <form onSubmit={confirmar} noValidate>
      {erro && <Alert>{erro}</Alert>}
      <Select label="Serviço" value={servicoId || ''} onChange={(v) => setServicoId(Number(v) || 0)} options={servicoOptions} required />
      <Select label="Profissional" value={profissionalId || ''} onChange={(v) => setProfissionalId(Number(v) || 0)} options={profissionalOptions} required />
      <Input label="Data" type="date" name="dia" min={hoje} value={dia} onChange={(e) => setDia(e.target.value)} required />

      <fieldset className="mb-5">
        <legend className="mb-2 block text-xs font-medium uppercase tracking-wider text-gray-600">
          Horário <span className="text-pink-400">*</span>
        </legend>
        {horarios}
      </fieldset>

      {servico && profissional && inicio && (
        <div className="mb-5">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-600">Resumo</p>
          <ResumoAgendamento servico={servico} profissional={profissional} inicio={inicio} />
        </div>
      )}

      <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose}>Voltar</Button>
        <Button type="submit" disabled={!servico || !profissional || !inicio || enviando}>
          {enviando ? 'Confirmando…' : agendamento ? 'Confirmar remarcação' : 'Confirmar agendamento'}
        </Button>
      </div>
    </form>
  );
};

export default AgendamentoForm;
