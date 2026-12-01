import React, { useState } from 'react';
import { useServicos, useDeleteServico } from '../../api/hooks';
import { mensagemDeErro, useAuth } from '../../auth/AuthContext';
import Table, { AcaoTabela, Column } from '../../components/Table';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import Button from '../../components/Button';
import PageHeader from '../../components/PageHeader';
import Alert from '../../components/Alert';
import ServicoForm from './ServicoForm';
import AgendamentoForm from '../agendamentos/AgendamentoForm';
import { Servico } from '../../types';
import { formatDuracao, formatPreco } from '../../utils/dateHelpers';

const Servicos: React.FC = () => {
  const { admin } = useAuth();
  const { data: servicos, isLoading, isError } = useServicos();
  const deleteMutation = useDeleteServico();
  const [editando, setEditando] = useState<Servico | null>(null);
  const [excluindo, setExcluindo] = useState<Servico | null>(null);
  const [agendando, setAgendando] = useState<Servico | null>(null);
  const [criando, setCriando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const excluir = () => {
    if (!excluindo) return;
    setErro(null);
    deleteMutation.mutate(excluindo.id, {
      onSuccess: () => setExcluindo(null),
      onError: (e) => {
        setExcluindo(null);
        setErro(mensagemDeErro(e, 'Não foi possível excluir.'));
      },
    });
  };

  const columns: Column<Servico>[] = [
    { key: 'nome', header: 'Serviço' },
    { key: 'preco', header: 'Preço', render: (v: number) => formatPreco(v) },
    { key: 'duracaoMinutos', header: 'Duração', render: (v: number) => formatDuracao(v) },
  ];

  return (
    <div>
      <PageHeader
        title="Serviços"
        subtitle="Tudo o que você pode agendar"
        action={admin && <Button onClick={() => setCriando(true)} className="w-full sm:w-auto">Novo serviço</Button>}
      />
      {erro && <Alert>{erro}</Alert>}
      {isError && <Alert>Não foi possível carregar os serviços.</Alert>}
      {/* Editar e excluir: só administradores (a API também valida) */}
      <Table
        data={servicos || []}
        columns={columns}
        acoes={(s) => (
          <>
            <AcaoTabela onClick={() => setAgendando(s)}>Agendar</AcaoTabela>
            {admin && <AcaoTabela onClick={() => setEditando(s)}>Editar</AcaoTabela>}
            {admin && <AcaoTabela perigo onClick={() => setExcluindo(s)}>Excluir</AcaoTabela>}
          </>
        )}
        loading={isLoading}
        emptyMessage="Nenhum serviço cadastrado."
      />

      {agendando && (
        <Modal isOpen onClose={() => setAgendando(null)} title="Agendar horário">
          <AgendamentoForm servicoIdInicial={agendando.id} onClose={() => setAgendando(null)} />
        </Modal>
      )}
      <Modal isOpen={criando} onClose={() => setCriando(false)} title="Novo serviço">
        <ServicoForm onClose={() => setCriando(false)} />
      </Modal>
      {editando && (
        <Modal isOpen onClose={() => setEditando(null)} title="Editar serviço">
          <ServicoForm servico={editando} onClose={() => setEditando(null)} />
        </Modal>
      )}
      <ConfirmDialog
        isOpen={!!excluindo}
        title="Excluir serviço"
        confirmLabel="Excluir serviço"
        onConfirm={excluir}
        onClose={() => setExcluindo(null)}
        loading={deleteMutation.isPending}
      >
        <p>Excluir o serviço <span className="font-medium text-gray-800">{excluindo?.nome}</span>? Ele deixa de aparecer para novos agendamentos.</p>
      </ConfirmDialog>
    </div>
  );
};

export default Servicos;
