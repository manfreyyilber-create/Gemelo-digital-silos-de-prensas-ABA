import { AlertTriangle, Sparkles } from 'lucide-react';
import type { SiloViewModel } from '../types/simulator';
import {
  MSG_PRENSA_DETENIDA,
  MSG_SILO_VACIO,
  PRESS_CONFIGS,
  formatHorasReadable,
  round2,
} from '../utils/simulationEngine';
import { SiloVesselVisual } from './SiloVesselVisual';

interface PlantSchematicViewProps {
  silos: SiloViewModel[];
  horaActual: string;
  horaUltimaMedicion: string;
  tiempoTranscurridoHoras: number;
  selectedSilo: SiloViewModel | null;
  onSelectSilo: (silo: SiloViewModel) => void;
  diagnosticoGeneral: string;
  recomendacionesIa: string;
  diagSource: 'heuristic' | 'gemini';
  isAnalyzingAi: boolean;
  aiError: string | null;
  onRunGeminiAnalysis: () => void;
}

export function PlantSchematicView({
  silos,
  horaActual,
  horaUltimaMedicion,
  tiempoTranscurridoHoras,
  selectedSilo,
  onSelectSilo,
  diagnosticoGeneral,
  recomendacionesIa,
  diagSource,
  isAnalyzingAi,
  aiError,
  onRunGeminiAnalysis,
}: PlantSchematicViewProps) {
  const totalToneladas = round2(
    silos.reduce((sum, s) => sum + s.toneladas_actuales, 0)
  );
  const maxPlantToneladas = round2(
    PRESS_CONFIGS.reduce(
      (sum, p) => sum + p.capacidad_geometrica * p.densidad * 2,
      0
    )
  );
  const totalTph = round2(
    PRESS_CONFIGS.reduce((sum, p) => {
      const first = silos.find((s) => s.pressId === p.id);
      return sum + (first ? first.consumo_tph : 0);
    }, 0)
  );
  const emptyCount = silos.filter((s) => s.estado === 'Vacío').length;
  const criticalCount = silos.filter((s) => s.estado === 'Vaciado crítico').length;
  const overCount = silos.filter(
    (s) => s.estado === 'Sobreconsumo' || s.alerta_sobreconsumo_con_critico
  ).length;
  const riskCount = silos.filter(
    (s) => s.estado !== 'Normal' || s.tiempo_restante_horas === MSG_SILO_VACIO
  ).length;

  return (
    <div className="flex-1 min-w-0 space-y-5">
      {/* Top KPI Strip (Single-level flat grid with hairline dividers) */}
      <div className="grid grid-cols-2 xl:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y xl:divide-y-0 xl:divide-x divide-slate-200">
        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">
            Inventario en Planta
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-900">
              {totalToneladas.toFixed(2)}
            </span>
            <span className="text-xs font-mono text-slate-500">
              / {maxPlantToneladas.toFixed(1)} t
            </span>
          </div>
          <div className="mt-1 text-xs font-mono tabular-nums text-slate-500">
            {((totalToneladas / maxPlantToneladas) * 100).toFixed(1)}% de capacidad total
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">
            Caudal Total Prensas
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-900">
              {totalTph.toFixed(2)}
            </span>
            <span className="text-xs font-mono text-slate-500">TPH</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {PRESS_CONFIGS.filter((p) => {
              const s = silos.find((item) => item.pressId === p.id);
              return (s?.consumo_tph ?? 0) > 0;
            }).length}{' '}
            de 4 prensas activas
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">
            Silos con Alerta
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span
              className={`text-2xl font-mono font-semibold tabular-nums ${
                riskCount > 0 ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              {riskCount}
            </span>
            <span className="text-xs font-mono text-slate-500">/ 8 silos</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {emptyCount} vacío(s) · {criticalCount} crítico(s) · {overCount} sobreconsumo
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">
            Ventana de Medición
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-900">
              {tiempoTranscurridoHoras.toFixed(2)}
            </span>
            <span className="text-xs font-mono text-slate-500">horas</span>
          </div>
          <div className="mt-1 text-xs font-mono tabular-nums text-slate-500">
            {horaUltimaMedicion} → {horaActual}
          </div>
        </div>
      </div>

      {/* Digital Twin 4-Press × 2-Silo Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PRESS_CONFIGS.map((press) => {
          const pressSilos = silos.filter((s) => s.pressId === press.id);
          const tph = pressSilos[0]?.consumo_tph ?? 0;
          const isStopped = tph <= 0;
          const isOver = tph > 9;

          return (
            <section
              key={press.id}
              className="bg-white border border-slate-200 rounded-lg p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-slate-200">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    {press.nombre}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Capacidad {press.capacidad_geometrica} m · Densidad{' '}
                    {press.densidad} ton/m
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-[11px] text-slate-500">Consumo</div>
                  <div
                    className={`text-sm font-mono font-semibold tabular-nums whitespace-nowrap ${
                      isStopped
                        ? 'text-slate-500'
                        : isOver
                          ? 'text-amber-700'
                          : 'text-slate-900'
                    }`}
                  >
                    {isStopped ? 'Detenida (0 TPH)' : `${tph.toFixed(2)} TPH`}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pressSilos.map((silo) => (
                  <SiloVesselVisual
                    key={silo.key}
                    silo={silo}
                    isSelected={selectedSilo?.key === silo.key}
                    onSelect={onSelectSilo}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* Selected Silo Mathematical Breakdown */}
      {selectedSilo && (
        <section className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">
              Detalle Matemático — Silo {selectedSilo.id} ({selectedSilo.pressName})
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              Cap. {selectedSilo.capacidad_geometrica} m · ρ = {selectedSilo.densidad} ton/m
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 text-xs">
            <div>
              <div className="text-slate-500">Medición base ({selectedSilo.hora_ultima_medicion})</div>
              <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900">
                {selectedSilo.metros_producto_base.toFixed(2)} m ·{' '}
                {selectedSilo.toneladas_base.toFixed(2)} t
              </div>
            </div>
            <div>
              <div className="text-slate-500">Consumo transcurrido ({selectedSilo.tiempo_transcurrido_horas.toFixed(2)} h)</div>
              <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900">
                −{selectedSilo.consumido_toneladas.toFixed(2)} t (−
                {selectedSilo.disminucion_porcentaje.toFixed(1)}%) →{' '}
                {selectedSilo.toneladas_actuales.toFixed(2)} t
              </div>
            </div>
            <div>
              <div className="text-slate-500">Tiempo total de vaciado</div>
              <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900">
                {selectedSilo.tiempo_vaciado_horas === MSG_PRENSA_DETENIDA
                  ? MSG_PRENSA_DETENIDA
                  : formatHorasReadable(selectedSilo.tiempo_vaciado_horas)}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Tiempo restante y hora estimada</div>
              <div
                className={`mt-0.5 font-mono font-semibold tabular-nums ${
                  selectedSilo.tiempo_restante_horas === MSG_SILO_VACIO
                    ? 'text-red-700'
                    : 'text-slate-900'
                }`}
              >
                {typeof selectedSilo.tiempo_restante_horas === 'string'
                  ? selectedSilo.tiempo_restante_horas
                  : `${formatHorasReadable(selectedSilo.tiempo_restante_horas)}${
                      selectedSilo.hora_estimada_vaciado
                        ? ` · ${selectedSilo.hora_estimada_vaciado}`
                        : ''
                    }`}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Diagnostics & AI Recommendations */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 bg-slate-50/70">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Diagnóstico y Recomendaciones Operativas
            </h3>
            <p className="text-xs text-slate-500">
              Origen:{' '}
              {diagSource === 'gemini'
                ? 'Modelo Gemini (evaluación contextual sobre cálculos exactos)'
                : 'Motor heurístico determinista en tiempo real'}
            </p>
          </div>

          <button
            type="button"
            onClick={onRunGeminiAnalysis}
            disabled={isAnalyzingAi}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
            {isAnalyzingAi ? 'Analizando planta...' : 'Refrescar con IA'}
          </button>
        </div>

        {aiError && (
          <div className="mx-4 mt-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-800">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-semibold">Error al consultar Gemini: </span>
              {aiError}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          <div className="p-4 space-y-1.5">
            <div className="text-xs font-semibold text-slate-700">
              Diagnóstico general
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {diagnosticoGeneral}
            </p>
          </div>

          <div className="p-4 space-y-1.5">
            <div className="text-xs font-semibold text-slate-700">
              Recomendaciones
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {recomendacionesIa}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
