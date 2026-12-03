import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { mensagemDeErro } from '../../auth/AuthContext';
import { AuthLayout, Aviso, BotaoPrimario, BotaoSecundario, Campo } from './AuthLayout';

// A API envia um link para o e-mail; ele abre /redefinir-senha?token=...

const emailSchema = z.object({ email: z.string().email('Informe um e-mail válido') });

const EsqueciSenha: React.FC = () => {
  const [email, setEmail] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [reenviando, setReenviando] = useState(false);

  const form = useForm<z.infer<typeof emailSchema>>({ resolver: zodResolver(emailSchema) });

  const pedirLink = async (alvo: string) => {
    setErro(null);
    try {
      const { data } = await api.post<{ message: string }>('/api/usuarios/esqueci-senha', { email: alvo });
      setEmail(alvo);
      setAviso(data.message);
    } catch (e) {
      setErro(mensagemDeErro(e));
    }
  };

  const reenviar = async () => {
    if (!email) return;
    setReenviando(true);
    await pedirLink(email);
    setReenviando(false);
  };

  return (
    <AuthLayout
      titulo="Redefinir senha"
      subtitulo={email ? `Enviamos um link para ${email}` : 'Vamos enviar um link para o seu e-mail'}
    >
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
      {aviso && !erro && <Aviso tipo="sucesso">{aviso}</Aviso>}

      {!email ? (
        <form onSubmit={form.handleSubmit((d) => pedirLink(d.email.trim()))} noValidate>
          <Campo label="E-mail" type="email" autoComplete="email" placeholder="voce@email.com"
            {...form.register('email')} erro={form.formState.errors.email?.message} />
          <BotaoPrimario type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Enviando…' : 'Enviar link'}
          </BotaoPrimario>
        </form>
      ) : (
        <>
          <p className="mb-4 text-center text-sm text-gray-600">
            Abra o e-mail e clique em <strong>Redefinir minha senha</strong>. O link vale por 30 minutos.
            Não recebeu? Confira a caixa de spam.
          </p>
          <BotaoSecundario type="button" disabled={reenviando} onClick={reenviar}>
            {reenviando ? 'Reenviando…' : 'Reenviar link'}
          </BotaoSecundario>
        </>
      )}

      <p className="mt-6 text-center text-sm text-gray-500">
        <Link to="/login" className="text-pink-600 hover:text-pink-800 hover:underline">Voltar para o login</Link>
      </p>
    </AuthLayout>
  );
};

export default EsqueciSenha;
