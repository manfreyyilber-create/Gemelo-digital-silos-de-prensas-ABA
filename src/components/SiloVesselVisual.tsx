import type { SiloViewModel } from '../types/simulator';
import {
  MSG_PRENSA_DETENIDA,
  MSG_SILO_VACIO,
  formatHorasReadable,
} from '../utils/simulationEngine';

interface SiloVesselVisualProps {
  silo: SiloViewModel;
  isSelected: boolean;
  onSelect: (silo: SiloViewModel) => void;
}

export function SiloVesselVisual({
  silo,
  isSelected,
  onSelect,
}: SiloVesselVisualProps) {
  const fillPct = Math.max(0, Math.min(100, silo.nivel_porcentaje));

  const stateDisplay = (() => {
    if (silo.estado === 'Vacío') {
      return {
        glyph: '✖',
        label: 'Vacío',
        textClass: 'text-red-700 font-semibold',
        fillClass: 'bg-red-500/80',
        cardAlertClass: 'border-red-300 bg-red-50/30',
      };
    }
    if (silo.estado === 'Vaciado crítico') {
      return {
        glyph: '✖',
        label: 'Vaciado crítico',
        textClass: 'text-red-700 font-semibold',
        fillClass: 'bg-red-500/80',
        cardAlertClass: 'border-slate-200 bg-slate-50/50',
      };
    }
    if (silo.estado === 'Sobreconsumo') {
      return {
        glyph: '▲',
        label: 'Sobreconsumo',
        textClass: 'text-amber-700 font-semibold',
        fillClass: 'bg-amber-500/80',
        cardAlertClass: 'border-slate-200 bg-slate-50/50',
      };
    }
    return {
      glyph: '●',
      label: 'Normal',
      textClass: 'text-emerald-700 font-medium',
      fillClass: 'bg-sky-600/85',
      cardAlertClass: 'border-slate-200 bg-slate-50/50',
    };
  })();

  const isStopped = silo.tiempo_vaciado_horas === MSG_PRENSA_DETENIDA;
  const isExpired = silo.tiempo_restante_horas === MSG_SILO_VACIO;
  const isEmpty = silo.estado === 'Vacío';

  return (
    <button
      type="button"
      onClick={() => onSelect(silo)}
      className={`group text-left w-full rounded-md border p-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
        isSelected
          ? isEmpty
            ? 'border-red-600 bg-red-50/50'
            : 'border-sky-600 bg-sky-50/40'
          : `${stateDisplay.cardAlertClass} hover:border-slate-300 hover:bg-white`
      }`}
    >
      <div className="flex items-baseline justify-between gap-2 mb-2.5">
        <span className="text-sm font-semibold text-slate-900 whitespace-nowrap">
          Silo {silo.id}
        </span>
        <span
          className={`text-xs whitespace-nowrap ${stateDisplay.textClass}`}
        >
          <span aria-hidden="true" className="mr-1">
            {stateDisplay.glyph}
          </span>
          {stateDisplay.label}
        </span>
      </div>

      <div className="flex items-stretch gap-3">
        {/* Calibrated Cutaway Vessel */}
        <div className="relative w-16 h-36 shrink-0 flex flex-col">
          {/* Cylinder Body */}
          <div
            className={`relative flex-1 rounded-t-sm border bg-white overflow-hidden ${
              isEmpty ? 'border-red-300' : 'border-slate-300'
            }`}
          >
            {/* Empty Headspace Indicator */}
            <div
              className="absolute inset-x-0 top-0 bg-slate-100/80 border-b border-dashed border-slate-300 transition-all duration-200"
              style={{ height: `${100 - fillPct}%` }}
            />

            {/* Product Fill */}
            <div
              className={`absolute inset-x-0 bottom-0 transition-all duration-200 ${stateDisplay.fillClass}`}
              style={{ height: `${fillPct}%` }}
            />

            {/* 10% Critical Threshold Marker */}
            <div
              className="absolute inset-x-0 border-t border-dashed border-red-600/75 pointer-events-none"
              style={{ bottom: '10%' }}
              title="Umbral crítico 10%"
            />

            {/* Scale Tick Marks */}
            <div className="absolute inset-y-0 left-0 w-1.5 flex flex-col justify-between py-1 pointer-events-none">
              <span className="w-1.5 h-px bg-slate-400/70" />
              <span className="w-1 h-px bg-slate-400/50" />
              <span className="w-1.5 h-px bg-slate-400/70" />
              <span className="w-1 h-px bg-slate-400/50" />
              <span className="w-1.5 h-px bg-slate-400/70" />
            </div>

            {/* Percentage Readout inside Vessel */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span
                className={`px-1 py-0.5 rounded bg-white/90 text-[11px] font-mono font-semibold tabular-nums ${
                  isEmpty ? 'text-red-700' : 'text-slate-900'
                }`}
              >
                {fillPct.toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Hopper Cone */}
          <svg
            viewBox="0 0 64 16"
            className="w-full h-4 shrink-0 text-slate-300"
            aria-hidden="true"
          >
            <polygon
              points="0,0 64,0 38,15 26,15"
              className={
                fillPct > 0
                  ? silo.estado === 'Vaciado crítico'
                    ? 'fill-red-500/80 stroke-slate-300'
                    : silo.estado === 'Sobreconsumo'
                      ? 'fill-amber-500/80 stroke-slate-300'
                      : 'fill-sky-600/85 stroke-slate-300'
                  : isEmpty
                    ? 'fill-red-50 stroke-red-300'
                    : 'fill-slate-100 stroke-slate-300'
              }
              strokeWidth="1"
            />
          </svg>
        </div>

        {/* Numeric Telemetry */}
        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5 text-xs">
          <div className="space-y-1.5">
            <div>
              <div className="text-[11px] text-slate-500">Inventario estimado</div>
              <div
                className={`text-base font-mono font-semibold tabular-nums ${
                  isEmpty ? 'text-red-700' : 'text-slate-900'
                }`}
              >
                {silo.toneladas_actuales.toFixed(2)}
                <span className="text-[11px] font-normal text-slate-500 ml-1">
                  t
                </span>
              </div>
              <div className="text-[10px] font-mono tabular-nums text-slate-500 leading-tight mt-0.5">
                Base: {silo.toneladas_base.toFixed(2)} t |{' '}
                {silo.consumido_toneladas > 0 ? (
                  <span className={isEmpty ? 'text-red-700 font-medium' : 'text-slate-700'}>
                    -{silo.consumido_toneladas.toFixed(2)} t (-
                    {silo.disminucion_porcentaje.toFixed(0)}%)
                  </span>
                ) : (
                  <span>Consumido: 0.00 t</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-2 gap-y-1 pt-1 border-t border-slate-200/80">
              <div>
                <div className="text-[10px] text-slate-500">Producto</div>
                <div className="font-mono font-medium tabular-nums text-slate-800">
                  {silo.metros_producto.toFixed(2)} m
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">Vacío</div>
                <div className="font-mono font-medium tabular-nums text-slate-600">
                  {silo.metros_vacios.toFixed(2)} m
                </div>
              </div>
            </div>
          </div>

          <div className="pt-1.5 mt-1.5 border-t border-slate-200/80">
            <div className="text-[10px] text-slate-500">Tiempo restante</div>
            {isStopped ? (
              <div className="text-[11px] font-medium text-slate-600 leading-tight mt-0.5">
                Prensa detenida
              </div>
            ) : isExpired || isEmpty ? (
              <div className="text-[11px] font-semibold text-red-700 leading-tight mt-0.5">
                {isEmpty ? 'Silo vacío (0 t)' : 'Debería estar vacío'}
              </div>
            ) : (
              <div className="mt-0.5 space-y-0.5">
                <div className="font-mono font-semibold tabular-nums text-slate-900">
                  {formatHorasReadable(silo.tiempo_restante_horas)}
                </div>
                {silo.hora_estimada_vaciado && (
                  <div className="text-[10px] font-mono tabular-nums text-slate-500">
                    Vacía aprox. {silo.hora_estimada_vaciado}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
