import React from 'react';

export interface Column<T> {
  key: keyof T;
  header: string;
  render?: (value: any, item: T) => React.ReactNode;
}

interface TableProps<T> {
  data: T[];
  columns: Column<T>[];
  /** Botões de ação de cada linha (use <AcaoTabela>). */
  acoes?: (item: T) => React.ReactNode;
  loading?: boolean;
  emptyMessage?: React.ReactNode;
}

function cell<T>(col: Column<T>, item: T) {
  return col.render ? col.render(item[col.key], item) : (item[col.key] as React.ReactNode);
}

/** Botão de texto usado nas ações das linhas. Área de toque de 44px no celular. */
export const AcaoTabela: React.FC<{ onClick: () => void; perigo?: boolean; children: React.ReactNode }> = ({ onClick, perigo, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex min-h-[44px] items-center rounded px-1 text-sm font-medium hover:underline md:min-h-0
      ${perigo ? 'text-gray-600 hover:text-rose-700' : 'text-pink-600 hover:text-pink-800'}`}
  >
    {children}
  </button>
);

// Em telas grandes mostra uma tabela; no celular, um cartão por item.
function Table<T extends { id: string | number }>({
  data,
  columns,
  acoes,
  loading,
  emptyMessage = 'Nada por aqui ainda.',
}: TableProps<T>) {
  if (loading) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Carregando">
        {[0, 1, 2].map((i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-pink-100/60" />)}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-pink-200 bg-white px-6 py-12 text-center text-sm text-gray-500">
        {emptyMessage}
      </div>
    );
  }

  return (
    <>
      {/* Celular */}
      <ul className="space-y-3 md:hidden">
        {data.map((item) => (
          <li key={item.id} className="rounded-2xl border border-pink-100 bg-white p-4 shadow-sm shadow-pink-100/50">
            <dl className="space-y-2">
              {columns.map((col, i) =>
                i === 0 ? (
                  <div key={col.key as string}>
                    <dt className="sr-only">{col.header}</dt>
                    <dd className="font-medium text-gray-800">{cell(col, item)}</dd>
                  </div>
                ) : (
                  <div key={col.key as string} className="flex justify-between gap-4 text-sm">
                    <dt className="text-gray-500">{col.header}</dt>
                    <dd className="text-right text-gray-700">{cell(col, item)}</dd>
                  </div>
                )
              )}
            </dl>
            {acoes && (
              <div className="mt-3 flex flex-wrap gap-x-4 border-t border-pink-50 pt-1">{acoes(item)}</div>
            )}
          </li>
        ))}
      </ul>

      {/* Tablet / desktop */}
      <div className="hidden overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm shadow-pink-100/50 md:block">
        <table className="min-w-full">
          <thead className="bg-pink-50/60">
            <tr>
              {columns.map((col) => (
                <th key={col.key as string} scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-600">
                  {col.header}
                </th>
              ))}
              {acoes && <th scope="col" className="px-6 py-3"><span className="sr-only">Ações</span></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-pink-50">
            {data.map((item) => (
              <tr key={item.id} className="transition hover:bg-pink-50/40">
                {columns.map((col) => (
                  <td key={col.key as string} className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                    {cell(col, item)}
                  </td>
                ))}
                {acoes && (
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex justify-end gap-4">{acoes(item)}</div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default Table;
