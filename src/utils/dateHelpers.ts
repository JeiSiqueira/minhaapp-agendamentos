// A API trabalha em UTC: as datas chegam com "Z" (ex.: "2026-11-26T20:00:00Z")
// e o navegador converte para o horário local na hora de exibir.

const doisDigitos = (n: number) => String(n).padStart(2, '0');

export const mesmoDia = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** Date -> "AAAA-MM-DD" no horário local (valor do <input type="date">). */
export const paraInputDia = (d: Date) => `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`;

export const formatHora = (date: string | Date) =>
  new Date(date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

/** "Hoje", "Amanhã" ou "Seg., 30 de nov." (só a primeira letra em maiúscula). */
export function formatDia(date: string | Date) {
  const d = new Date(date);
  const hoje = new Date();
  const amanha = new Date(hoje);
  amanha.setDate(hoje.getDate() + 1);
  if (mesmoDia(d, hoje)) return 'Hoje';
  if (mesmoDia(d, amanha)) return 'Amanhã';
  const texto = d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
  return texto.charAt(0).toLocaleUpperCase('pt-BR') + texto.slice(1);
}

/** Ex.: "Hoje às 18:00", "Seg., 30 de nov. às 09:30". */
export const formatQuando = (date: string | Date) => `${formatDia(date)} às ${formatHora(date)}`;

export const formatPreco = (valor: number) =>
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const formatDuracao = (minutos: number) => {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
};

/** Faltam menos horas que o limite para o horário? */
export const faltamMenosDe = (date: string, horas: number) =>
  new Date(date).getTime() - Date.now() < horas * 60 * 60 * 1000;
