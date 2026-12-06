import { useState } from 'react';
import { Download } from 'lucide-react';
import type { SiloEstado, SiloViewModel } from '../types/simulator';

interface SiloTelemetryTableProps {
  silos: SiloViewModel[];
  onSelectSilo: (silo: SiloViewModel) => void;
}

type FilterOption = 'Todos' | SiloEstado;

export function SiloTelemetryTable({
  silos,
  onSelectSilo,
}: SiloTelemetryTableProps) {
  const [filter, setFilter] = useState<FilterOption>('Todos');
  const [search, setSearch] = useState('');

  const filtered = silos.filter((s) => {
    const matchesState = filter === 'Todos' || s.estado === filter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      `silo ${s.id}`.includes(q) ||
      s.pressName.toLowerCase().includes(q) ||
      s.estado.toLowerCase().includes(q);
    return matchesState && matchesSearch;
  });

  const handleExportCsv = () => {
    const headers = [
      'id',
      'prensa',
      'capacidad_m',
      'metros_vacios',
      'metros_producto',
      'nivel_pct',
      'densidad_ton_m',
      'toneladas_actuales',
      'consumo_tph',
      'tiempo_vaciado_horas',
      'hora_ultima_medicion',
      'hora_actual',
      'tiempo_restante_horas',
      'estado',
    ];
    const rows = filtered.map((s) =>
      [
        s.id,
        s.pressName,
        s.capacidad_geometrica,
        s.metros_vacios,
        s.metros_producto,
        s.nivel_porcentaje,
        s.densidad,
        s.toneladas_actuales,
        s.consumo_tph,
        typeof s.tiempo_vaciado_horas === 'string'
          ? `"${s.tiempo_vaciado_horas}"`
          : s.tiempo_vaciado_horas,
        s.hora_ultima_medicion,
        s.hora_actual,
        typeof s.tiempo_restante_horas === 'string'
          ? `"${s.tiempo_restante_horas}"`
          : s.tiempo_restante_horas,
        `"${s.estado}"`,
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `telemetria_silos_${silos[0]?.hora_actual.replace(':', '') || 'planta'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filterTabs: FilterOption[] = [
    'Todos',
    'Vacío',
    'Vaciado crítico',
    'Sobreconsumo',
    'Normal',
  ];

  return (
    <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-slate-200">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Tabla de Telemetría por Silo
          </h2>
          <p className="text-xs text-slate-500">
            Cálculo exacto de producto, tonelaje, tiempos de vaciado y estado operativo
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar por silo o prensa..."
            aria-label="Filtrar silos"
            className="w-48 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
          />

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
            {filterTabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Exportar CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
              <th className="py-2.5 px-3 whitespace-nowrap">Silo</th>
              <th className="py-2.5 px-3 whitespace-nowrap">Prensa</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Cap. (m)</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Vacío (m)</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Producto (m)</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Nivel (%)</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Densidad</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Toneladas</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">TPH</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">T. Vaciado (h)</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">T. Restante (h)</th>
              <th className="py-2.5 px-3 whitespace-nowrap">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={12} className="py-10 text-center text-slate-500">
                  No hay silos que coincidan con el filtro seleccionado.
                </td>
              </tr>
            ) : (
              filtered.map((s) => {
                const stateMeta =
                  s.estado === 'Vacío' || s.estado === 'Vaciado crítico'
                    ? { glyph: '✖', cls: 'text-red-700 font-semibold' }
                    : s.estado === 'Sobreconsumo'
                      ? { glyph: '▲', cls: 'text-amber-700 font-semibold' }
                      : { glyph: '●', cls: 'text-emerald-700 font-medium' };

                return (
                  <tr
                    key={s.key}
                    onClick={() => onSelectSilo(s)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                      Silo {s.id}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                      {s.pressName}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">
                      {s.capacidad_geometrica.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {s.metros_vacios.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-slate-900">
                      {s.metros_producto.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-800">
                      {s.nivel_porcentaje.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">
                      {s.densidad.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {s.toneladas_actuales.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-800">
                      {s.consumo_tph.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 max-w-[180px] truncate">
                      {typeof s.tiempo_vaciado_horas === 'number'
                        ? s.tiempo_vaciado_horas.toFixed(2)
                        : s.tiempo_vaciado_horas}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums max-w-[200px] truncate ${
                        typeof s.tiempo_restante_horas === 'string' &&
                        s.consumo_tph > 0
                          ? 'text-red-700 font-medium'
                          : 'text-slate-800'
                      }`}
                    >
                      {typeof s.tiempo_restante_horas === 'number'
                        ? s.tiempo_restante_horas.toFixed(2)
                        : s.tiempo_restante_horas}
                    </td>
                    <td className={`py-2.5 px-3 whitespace-nowrap ${stateMeta.cls}`}>
                      <span aria-hidden="true" className="mr-1">
                        {stateMeta.glyph}
                      </span>
                      {s.estado}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
