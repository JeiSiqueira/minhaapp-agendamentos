import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { mensagemDeErro } from '../../auth/AuthContext';
import { AuthLayout, Aviso, BotaoPrimario, Campo } from './AuthLayout';

// Página aberta pelo link do e-mail: /redefinir-senha?token=...

const senhaSchema = z
  .object({
    novaSenha: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
    confirmar: z.string(),
  })
  .refine((d) => d.novaSenha === d.confirmar, { message: 'As senhas não são iguais', path: ['confirmar'] });

const RedefinirSenha: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [erro, setErro] = useState<string | null>(null);

  const form = useForm<z.infer<typeof senhaSchema>>({ resolver: zodResolver(senhaSchema) });

  const redefinir = async (d: z.infer<typeof senhaSchema>) => {
    setErro(null);
    try {
      await api.post('/api/usuarios/redefinir-senha', { token, novaSenha: d.novaSenha });
      navigate('/login', { replace: true, state: { mensagem: 'Senha alterada! Entre com a nova senha.' } });
    } catch (e) {
      setErro(mensagemDeErro(e));
    }
  };

  return (
    <AuthLayout titulo="Crie uma nova senha" subtitulo="Escolha uma senha com pelo menos 6 caracteres">
      {!token ? (
        <Aviso tipo="erro">Link inválido. Peça um novo link de redefinição.</Aviso>
      ) : (
        <>
          {erro && <Aviso tipo="erro">{erro}</Aviso>}
          <form onSubmit={form.handleSubmit(redefinir)} noValidate>
            <Campo label="Nova senha" type="password" autoComplete="new-password" placeholder="Mínimo de 6 caracteres"
              {...form.register('novaSenha')} erro={form.formState.errors.novaSenha?.message} />
            <Campo label="Confirmar nova senha" type="password" autoComplete="new-password" placeholder="Repita a senha"
              {...form.register('confirmar')} erro={form.formState.errors.confirmar?.message} />
            <BotaoPrimario type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Salvando…' : 'Salvar nova senha'}
            </BotaoPrimario>
          </form>
        </>
      )}

      <p className="mt-6 text-center text-sm text-gray-500">
        Link expirado?{' '}
        <Link to="/esqueci-senha" className="text-pink-600 hover:text-pink-800 hover:underline">Pedir um novo link</Link>
      </p>
    </AuthLayout>
  );
};

export default RedefinirSenha;
