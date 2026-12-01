import { SALAO } from '../config/salao';

export interface Intervalo {
  inicio: Date;
  fim: Date;
}

const paraMinutos = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** O salão abre neste dia ("AAAA-MM-DD", horário local)? */
export const abreNoDia = (dia: string) => !!SALAO.funcionamento[new Date(`${dia}T00:00`).getDay()];

/**
 * Horários livres para começar um serviço no dia: dentro do funcionamento,
 * no futuro e sem sobrepor nenhum intervalo já ocupado (considerando a duração).
 */
export function horariosLivres(dia: string, duracaoMinutos: number, ocupados: Intervalo[], agora = new Date()): Date[] {
  const base = new Date(`${dia}T00:00`);
  const expediente = SALAO.funcionamento[base.getDay()];
  if (!expediente) return [];

  const duracao = Math.max(duracaoMinutos, 1);
  const livres: Date[] = [];
  for (let m = paraMinutos(expediente.abre); m + duracao <= paraMinutos(expediente.fecha); m += SALAO.intervaloMinutos) {
    const inicio = new Date(base);
    inicio.setMinutes(m);
    const fim = new Date(inicio.getTime() + duracao * 60_000);
    if (inicio <= agora) continue;
    if (ocupados.some((o) => inicio < o.fim && fim > o.inicio)) continue;
    livres.push(inicio);
  }
  return livres;
}
