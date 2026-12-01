import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAgendamentos } from '../../api/hooks';
import { useAuth } from '../../auth/AuthContext';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import AgendamentoForm from '../agendamentos/AgendamentoForm';
import CancelarAgendamento from '../agendamentos/CancelarAgendamento';
import { Agendamento } from '../../types';
import { formatQuando } from '../../utils/dateHelpers';
import { formatarNome } from '../../utils/textHelpers';

const atalhos = [
  { to: '/agendamentos', titulo: 'Agendamentos', texto: 'Remarque ou cancele horários' },
  { to: '/servicos', titulo: 'Serviços', texto: 'Veja preços e duração' },
];

const Dashboard: React.FC = () => {
  const { sessao, admin } = useAuth();
  const { data: agendamentos, isLoading, isError } = useAgendamentos();
  const [criando, setCriando] = useState(false);
  const [remarcando, setRemarcando] = useState<Agendamento | null>(null);
  const [cancelando, setCancelando] = useState<Agendamento | null>(null);

  const proximo = useMemo(() => {
    const agora = new Date();
    return (agendamentos ?? [])
      .filter((a) => new Date(a.data) >= agora)
      .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime())[0];
  }, [agendamentos]);

  const primeiroNome = formatarNome(sessao?.nome).split(' ')[0];

  let destaque: React.ReactNode;
  if (isLoading) {
    destaque = <div className="h-24 animate-pulse rounded-xl bg-pink-100/60" aria-busy="true" aria-label="Carregando" />;
  } else if (isError) {
    destaque = <p className="text-sm text-rose-600">Não foi possível carregar seus agendamentos.</p>;
  } else if (!proximo) {
    destaque = (
      <div>
        <p className="text-gray-700">Você não tem horários marcados.</p>
        <Button className="mt-4 w-full sm:w-auto" onClick={() => setCriando(true)}>Agendar horário</Button>
      </div>
    );
  } else {
    destaque = (
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-2xl font-medium text-pink-700 sm:text-3xl">{formatQuando(proximo.data)}</p>
          <p className="mt-1 text-gray-700">
            {proximo.servico} com {proximo.profissional}
            {admin && <span className="text-gray-600"> · {formatarNome(proximo.cliente)}</span>}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button variant="secondary" onClick={() => setRemarcando(proximo)}>Remarcar</Button>
          <Button variant="secondary" onClick={() => setCancelando(proximo)}>Cancelar</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={`Olá, ${primeiroNome}`}
        subtitle="Que bom te ver por aqui"
        action={<Button onClick={() => setCriando(true)} className="w-full sm:w-auto">Agendar horário</Button>}
      />

      <section className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-100/50 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xs font-medium uppercase tracking-wider text-gray-600">Seu próximo horário</h2>
          <Link to="/agendamentos" className="text-sm text-pink-600 hover:text-pink-800 hover:underline">Ver todos</Link>
        </div>
        {destaque}
      </section>

      <section className="mt-6">
        <h2 className="mb-4 text-lg font-light tracking-wide text-gray-800">Atalhos</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {atalhos.map((a) => (
            <Link
              key={a.to}
              to={a.to}
              className="group flex items-center justify-between rounded-2xl border border-pink-100 bg-white p-4 shadow-sm shadow-pink-100/50 transition hover:border-pink-300"
            >
              <div>
                <p className="font-medium text-gray-800">{a.titulo}</p>
                <p className="text-sm text-gray-600">{a.texto}</p>
              </div>
              <span aria-hidden="true" className="text-pink-400 transition group-hover:translate-x-1 group-hover:text-pink-600">→</span>
            </Link>
          ))}
        </div>
      </section>

      <Modal isOpen={criando} onClose={() => setCriando(false)} title="Agendar horário">
        <AgendamentoForm onClose={() => setCriando(false)} />
      </Modal>
      {remarcando && (
        <Modal isOpen onClose={() => setRemarcando(null)} title="Remarcar agendamento">
          <AgendamentoForm agendamento={remarcando} onClose={() => setRemarcando(null)} />
        </Modal>
      )}
      <CancelarAgendamento agendamento={cancelando} onClose={() => setCancelando(null)} />
    </div>
  );
};

export default Dashboard;
