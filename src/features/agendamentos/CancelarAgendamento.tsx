import React, { useState } from 'react';
import { useDeleteAgendamento } from '../../api/hooks';
import { mensagemDeErro, useAuth } from '../../auth/AuthContext';
import ConfirmDialog from '../../components/ConfirmDialog';
import Alert from '../../components/Alert';
import { SALAO } from '../../config/salao';
import { Agendamento } from '../../types';
import { faltamMenosDe, formatQuando } from '../../utils/dateHelpers';

interface CancelarAgendamentoProps {
  agendamento: Agendamento | null;
  onClose: () => void;
}

// Confirmação de cancelamento com a política do salão.
// O cliente só cancela pelo site até X horas antes; o administrador pode sempre.
const CancelarAgendamento: React.FC<CancelarAgendamentoProps> = ({ agendamento, onClose }) => {
  const { admin } = useAuth();
  const deleteMutation = useDeleteAgendamento();
  const [erro, setErro] = useState<string | null>(null);

  if (!agendamento) return null;

  const horas = SALAO.cancelamentoAntecedenciaHoras;
  const foraDoPrazo = !admin && faltamMenosDe(agendamento.data, horas);

  const fechar = () => {
    setErro(null);
    onClose();
  };

  const cancelar = () => {
    setErro(null);
    deleteMutation.mutate(agendamento.id, {
      onSuccess: fechar,
      onError: (e) => setErro(mensagemDeErro(e, 'Não foi possível cancelar.')),
    });
  };

  return (
    <ConfirmDialog
      isOpen
      title="Cancelar agendamento"
      confirmLabel="Cancelar agendamento"
      onConfirm={foraDoPrazo ? undefined : cancelar}
      onClose={fechar}
      loading={deleteMutation.isPending}
    >
      {erro && <Alert>{erro}</Alert>}
      <p>
        <span className="font-medium text-gray-800">{agendamento.servico}</span> com {agendamento.profissional},{' '}
        {formatQuando(agendamento.data).replace(/^\S/, (c) => c.toLowerCase())}.
      </p>
      {foraDoPrazo ? (
        <p className="rounded-lg bg-rose-50 px-4 py-3 text-rose-700">
          Faltam menos de {horas} h para o horário, então o cancelamento não pode mais ser feito pelo site. Fale com o salão.
        </p>
      ) : (
        <p>Tem certeza? Cancelamentos podem ser feitos pelo site até {horas} h antes do horário.</p>
      )}
    </ConfirmDialog>
  );
};

export default CancelarAgendamento;
