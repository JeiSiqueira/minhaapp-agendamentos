import React from 'react';
import Modal from './Modal';
import Button from './Button';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  children: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  onClose: () => void;
  loading?: boolean;
}

// Confirmação com o mesmo visual do site (substitui o window.confirm do navegador).
// Sem onConfirm, mostra só o botão de voltar (ex.: ação não permitida).
const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen, title, children, confirmLabel, cancelLabel = 'Voltar', onConfirm, onClose, loading,
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title}>
    <div className="space-y-3 text-sm text-gray-600">{children}</div>
    <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <Button variant="secondary" onClick={onClose}>{cancelLabel}</Button>
      {onConfirm && (
        <Button variant="danger" onClick={onConfirm} disabled={loading}>
          {loading ? 'Aguarde…' : confirmLabel}
        </Button>
      )}
    </div>
  </Modal>
);

export default ConfirmDialog;
