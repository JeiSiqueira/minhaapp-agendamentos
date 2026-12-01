// Dados do salão usados nas telas. Ajuste aqui sem mexer nos componentes.

type Expediente = { abre: string; fecha: string } | null;

export const SALAO = {
  nome: 'Agendamentos',
  /** Aparece no rodapé quando preenchido. */
  endereco: '',
  /** Só números, com DDI e DDD (ex.: "5511999999999"). Vazio esconde o botão de WhatsApp. */
  whatsapp: '',

  /** Horário de funcionamento por dia da semana (0 = domingo ... 6 = sábado). null = fechado. */
  funcionamento: {
    0: null,
    1: { abre: '09:00', fecha: '19:00' },
    2: { abre: '09:00', fecha: '19:00' },
    3: { abre: '09:00', fecha: '19:00' },
    4: { abre: '09:00', fecha: '19:00' },
    5: { abre: '09:00', fecha: '19:00' },
    6: { abre: '09:00', fecha: '19:00' },
  } as Record<number, Expediente>,

  /** De quanto em quanto tempo os horários são oferecidos. */
  intervaloMinutos: 30,

  /** Até quantas horas antes do horário o cliente pode cancelar pelo site. */
  cancelamentoAntecedenciaHoras: 2,
};

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/** Resumo legível do funcionamento, agrupando dias seguidos com o mesmo horário. Ex.: ["Seg a Sáb: 09:00–19:00", "Dom: fechado"] */
export function resumoFuncionamento(): string[] {
  const ordem = [1, 2, 3, 4, 5, 6, 0];
  const texto = (e: Expediente) => (e ? `${e.abre}–${e.fecha}` : 'fechado');
  const linhas: string[] = [];
  let inicio = 0;
  for (let i = 1; i <= ordem.length; i++) {
    if (i < ordem.length && texto(SALAO.funcionamento[ordem[i]]) === texto(SALAO.funcionamento[ordem[inicio]])) continue;
    const dias = i - 1 === inicio ? DIAS[ordem[inicio]] : `${DIAS[ordem[inicio]]} a ${DIAS[ordem[i - 1]]}`;
    linhas.push(`${dias}: ${texto(SALAO.funcionamento[ordem[inicio]])}`);
    inicio = i;
  }
  return linhas;
}
