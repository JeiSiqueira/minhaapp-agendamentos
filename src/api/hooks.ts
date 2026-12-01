import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from './client';
import { Usuario, UsuarioCreate, UsuarioUpdate, Servico, ServicoCreate, ServicoUpdate, Profissional, Agendamento, AgendamentoCreate, AgendamentoUpdate, HorarioOcupado } from '../types';

// Usuarios
export const useUsuarios = () => {
  return useQuery({
    queryKey: ['usuarios'],
    queryFn: async () => {
      const response = await api.get<Usuario[]>('/api/usuarios');
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useUsuario = (id: string) => {
  return useQuery({
    queryKey: ['usuarios', id],
    queryFn: async () => {
      const response = await api.get<Usuario>(`/api/usuarios/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useCreateUsuario = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (usuario: UsuarioCreate) => {
      const response = await api.post('/api/usuarios', usuario);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usuarios'] });
    },
  });
};

export const useUpdateUsuario = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (usuario: UsuarioUpdate) => {
      const response = await api.put('/api/usuarios', usuario);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usuarios'] });
    },
  });
};

export const useDeleteUsuario = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/usuarios/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usuarios'] });
    },
  });
};

// Servicos
export const useServicos = () => {
  return useQuery({
    queryKey: ['servicos'],
    queryFn: async () => {
      const response = await api.get<Servico[]>('/api/servicos');
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useServico = (id: number) => {
  return useQuery({
    queryKey: ['servicos', id],
    queryFn: async () => {
      const response = await api.get<Servico>(`/api/servicos/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useCreateServico = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (servico: ServicoCreate) => {
      const response = await api.post('/api/servicos', servico);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['servicos'] });
    },
  });
};

export const useUpdateServico = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (servico: ServicoUpdate) => {
      const response = await api.put('/api/servicos', servico);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['servicos'] });
    },
  });
};

export const useDeleteServico = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/servicos/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['servicos'] });
    },
  });
};

// Profissionais
export const useProfissionais = () => {
  return useQuery({
    queryKey: ['profissionais'],
    queryFn: async () => {
      const response = await api.get<Profissional[]>('/api/profissionais');
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

// Agendamentos
export const useAgendamentos = () => {
  return useQuery({
    queryKey: ['agendamentos'],
    queryFn: async () => {
      const response = await api.get<Agendamento[]>('/api/Agendamentos');
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useAgendamento = (id: string) => {
  return useQuery({
    queryKey: ['agendamentos', id],
    queryFn: async () => {
      const response = await api.get<Agendamento>(`/api/Agendamentos/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useCreateAgendamento = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (agendamento: AgendamentoCreate) => {
      const response = await api.post('/api/Agendamentos', agendamento);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agendamentos'] });
      queryClient.invalidateQueries({ queryKey: ['ocupados'] });
    },
  });
};

export const useUpdateAgendamento = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (agendamento: AgendamentoUpdate) => {
      const response = await api.put('/api/Agendamentos', agendamento);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agendamentos'] });
      queryClient.invalidateQueries({ queryKey: ['ocupados'] });
    },
  });
};

export const useDeleteAgendamento = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/Agendamentos/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agendamentos'] });
      queryClient.invalidateQueries({ queryKey: ['ocupados'] });
    },
  });
};

/**
 * Intervalos já reservados na agenda de um profissional em um dia (sem dados de clientes).
 * `dia` no formato "AAAA-MM-DD", no horário local.
 */
export const useHorariosOcupados = (profissionalId: number, dia: string) => {
  return useQuery({
    queryKey: ['ocupados', profissionalId, dia],
    queryFn: async () => {
      const inicio = new Date(`${dia}T00:00`);
      const fim = new Date(inicio);
      fim.setDate(fim.getDate() + 1);
      const response = await api.get<HorarioOcupado[]>('/api/agendamentos/ocupados', {
        params: { profissionalId, inicio: inicio.toISOString(), fim: fim.toISOString() },
      });
      return response.data;
    },
    enabled: profissionalId > 0 && !!dia,
    staleTime: 30 * 1000,
  });
};
