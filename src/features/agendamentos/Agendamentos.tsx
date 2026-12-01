import React, { useMemo, useState } from 'react';
import { useAgendamentos } from '../../api/hooks';
import { useAuth } from '../../auth/AuthContext';
import Table, { AcaoTabela, Column } from '../../components/Table';
import Modal from '../../components/Modal';
import Button from '../../components/Button';
import PageHeader from '../../components/PageHeader';
import Alert from '../../components/Alert';
import AgendamentoForm from './AgendamentoForm';
import CancelarAgendamento from './CancelarAgendamento';
import { Agendamento } from '../../types';
import { formatQuando } from '../../utils/dateHelpers';

// A API ainda não guarda status: ele é deduzido pela data
const StatusBadge: React.FC<{ data: string }> = ({ data }) =>
  new Date(data) >= new Date() ? (
    <span className="inline-flex rounded-full bg-pink-50 px-2.5 py-0.5 text-xs font-medium text-pink-700 ring-1 ring-inset ring-pink-200">Confirmado</span>
  ) : (
    <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">Concluído</span>
  );

const Agendamentos: React.FC = () => {
  const { admin } = useAuth();
  const { data: agendamentos, isLoading, isError } = useAgendamentos();
  const [remarcando, setRemarcando] = useState<Agendamento | null>(null);
  const [cancelando, setCancelando] = useState<Agendamento | null>(null);
  const [criando, setCriando] = useState(false);

  const { proximos, anteriores } = useMemo(() => {
    const agora = new Date();
    const ordenados = [...(agendamentos ?? [])].sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());
    return {
      proximos: ordenados.filter((a) => new Date(a.data) >= agora),
      anteriores: ordenados.filter((a) => new Date(a.data) < agora).reverse(), // mais recente primeiro
    };
  }, [agendamentos]);

  const columns: Column<Agendamento>[] = [
    { key: 'servico', header: 'Serviço' },
    { key: 'data', header: 'Data', render: (v: string) => formatQuando(v) },
    { key: 'profissional', header: 'Profissional' },
    // Para o cliente, a coluna repetiria o próprio nome em todas as linhas
    ...(admin ? [{ key: 'cliente', header: 'Cliente' } as Column<Agendamento>] : []),
    { key: 'id', header: 'Status', render: (_: string, a: Agendamento) => <StatusBadge data={a.data} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Agendamentos"
        subtitle={admin ? 'Todos os horários marcados' : 'Seus horários marcados'}
        action={<Button onClick={() => setCriando(true)} className="w-full sm:w-auto">Agendar horário</Button>}
      />
      {isError && <Alert>Não foi possível carregar os agendamentos.</Alert>}

      <section>
        <h2 className="mb-3 text-lg font-light tracking-wide text-gray-800">Próximos</h2>
        <Table
          data={proximos}
          columns={columns}
          acoes={(a) => (
            <>
              <AcaoTabela onClick={() => setRemarcando(a)}>Remarcar</AcaoTabela>
              <AcaoTabela perigo onClick={() => setCancelando(a)}>Cancelar agendamento</AcaoTabela>
            </>
          )}
          loading={isLoading}
          emptyMessage={
            <>
              Você não tem horários marcados.{' '}
              <button type="button" onClick={() => setCriando(true)} className="font-medium text-pink-600 hover:underline">Agendar agora</button>
            </>
          }
        />
      </section>

      {anteriores.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-light tracking-wide text-gray-800">Anteriores</h2>
          <Table data={anteriores} columns={columns} />
        </section>
      )}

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

export default Agendamentos;
