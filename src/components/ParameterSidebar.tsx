import { Clock, RotateCcw } from 'lucide-react';
import type {
  ManualInputData,
  PressId,
  SiloKey,
  SimulationPreset,
} from '../types/simulator';
import {
  PRESS_CONFIGS,
  getPresets,
} from '../utils/simulationEngine';

interface ParameterSidebarProps {
  input: ManualInputData;
  horaActual: string;
  useCustomHoraActual: boolean;
  customHoraActual: string;
  cruceMedianoche: boolean;
  cruceDetectado: boolean;
  timeWarning: string | null;
  selectedSiloKey: SiloKey | null;
  onChangeMetrosVacios: (key: SiloKey, value: number) => void;
  onChangeTph: (pressId: PressId, value: number) => void;
  onChangeHoraMedicion: (hhmm: string) => void;
  onToggleCustomHoraActual: (enabled: boolean) => void;
  onChangeCustomHoraActual: (hhmm: string) => void;
  onToggleCruceMedianoche: (enabled: boolean) => void;
  onApplyPreset: (preset: SimulationPreset) => void;
  onResetDefault: () => void;
}

export function ParameterSidebar({
  input,
  horaActual,
  useCustomHoraActual,
  customHoraActual,
  cruceMedianoche,
  cruceDetectado,
  timeWarning,
  selectedSiloKey,
  onChangeMetrosVacios,
  onChangeTph,
  onChangeHoraMedicion,
  onToggleCustomHoraActual,
  onChangeCustomHoraActual,
  onToggleCruceMedianoche,
  onApplyPreset,
  onResetDefault,
}: ParameterSidebarProps) {
  const presets = getPresets();

  return (
    <aside className="w-full lg:w-[360px] shrink-0 bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
      {/* Presets & Reset */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Parámetros de Entrada
          </h2>
          <button
            type="button"
            onClick={onResetDefault}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Restablecer
          </button>
        </div>

        <div>
          <label
            htmlFor="preset-select"
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            Escenario preconfigurado
          </label>
          <select
            id="preset-select"
            defaultValue=""
            onChange={(e) => {
              const found = presets.find((p) => p.id === e.target.value);
              if (found) onApplyPreset(found);
            }}
            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
          >
            <option value="" disabled>
              Cargar escenario de prueba...
            </option>
            {presets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Time Calibration */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            Calibración Horaria (24h)
          </h3>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            Sistema: {horaActual}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="hora-ultima-medicion"
              className="block text-[11px] font-medium text-slate-600 mb-1"
            >
              Última medición
            </label>
            <input
              id="hora-ultima-medicion"
              type="time"
              value={input.hora_ultima_medicion}
              onChange={(e) => onChangeHoraMedicion(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="hora-actual-input"
                className="text-[11px] font-medium text-slate-600"
              >
                Hora actual
              </label>
              <button
                type="button"
                onClick={() => onToggleCustomHoraActual(!useCustomHoraActual)}
                className="text-[11px] font-medium text-sky-700 hover:text-sky-800 whitespace-nowrap"
              >
                {useCustomHoraActual ? 'Usar reloj vivo' : 'Simular'}
              </button>
            </div>
            <input
              id="hora-actual-input"
              type="time"
              disabled={!useCustomHoraActual}
              value={useCustomHoraActual ? customHoraActual : horaActual}
              onChange={(e) => onChangeCustomHoraActual(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-900 disabled:bg-slate-100 disabled:text-slate-600 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={cruceMedianoche}
            onChange={(e) => onToggleCruceMedianoche(e.target.checked)}
            className="rounded border-slate-300 text-sky-600 focus:ring-sky-600"
          />
          Medición realizada el día anterior (turno nocturno)
        </label>

        {cruceDetectado && !timeWarning && (
          <p className="text-[11px] text-sky-800 bg-sky-50 border border-sky-200 rounded-md px-2.5 py-1.5 leading-snug">
            Cruce de medianoche aplicado (+24h a hora actual: {input.hora_ultima_medicion} → {horaActual}).
          </p>
        )}

        {timeWarning && (
          <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5 leading-snug">
            {timeWarning}
          </p>
        )}
      </div>

      {/* Press & Silo Controls */}
      <div className="divide-y divide-slate-200">
        {PRESS_CONFIGS.map((press) => {
          const tph = input.tph[press.id];
          const isOver = tph > 9;
          const isStopped = tph <= 0;

          return (
            <div key={press.id} className="p-4 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold text-slate-900">
                    {press.nombre}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Cap. {press.capacidad_geometrica} m · {press.densidad} ton/m
                  </p>
                </div>
                <span
                  className={`text-[11px] font-medium whitespace-nowrap ${
                    isStopped
                      ? 'text-slate-500'
                      : isOver
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                  }`}
                >
                  {isStopped
                    ? 'Detenida'
                    : isOver
                      ? 'Sobreconsumo'
                      : 'Activa'}
                </span>
              </div>

              {/* TPH Control */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <label
                    htmlFor={`tph-${press.id}`}
                    className="font-medium text-slate-700"
                  >
                    Consumo (TPH)
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      id={`tph-${press.id}`}
                      type="number"
                      min={0}
                      max={20}
                      step={0.1}
                      value={tph}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        onChangeTph(press.id, Number.isFinite(v) ? Math.max(0, v) : 0);
                      }}
                      className="w-16 rounded border border-slate-300 px-1.5 py-0.5 text-right text-xs font-mono tabular-nums text-slate-900 focus:border-sky-600 focus:outline-none"
                    />
                    <span className="text-[11px] font-mono text-slate-500">
                      t/h
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  aria-label={`Slider TPH ${press.nombre}`}
                  min={0}
                  max={15}
                  step={0.1}
                  value={Math.min(15, tph)}
                  onChange={(e) => onChangeTph(press.id, parseFloat(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer h-1.5"
                />
              </div>

              {/* Paired Silos */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                {press.silos.map((siloMeta) => {
                  const mv = input.metros_vacios[siloMeta.key];
                  const mProd = Math.max(0, press.capacidad_geometrica - mv);
                  const isSelected = selectedSiloKey === siloMeta.key;

                  return (
                    <div
                      key={siloMeta.key}
                      className={`rounded-md border p-2 transition-colors ${
                        isSelected
                          ? 'border-sky-600 bg-sky-50/40'
                          : 'border-slate-200 bg-slate-50/60'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <label
                          htmlFor={`mv-${siloMeta.key}`}
                          className="text-[11px] font-semibold text-slate-800"
                        >
                          Silo {siloMeta.id}
                        </label>
                        <span className="text-[10px] font-mono tabular-nums text-slate-500">
                          {mProd.toFixed(1)}m prod.
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mb-1.5">
                        <input
                          id={`mv-${siloMeta.key}`}
                          type="number"
                          min={0}
                          max={press.capacidad_geometrica}
                          step={0.1}
                          value={mv}
                          onChange={(e) => {
                            const v = parseFloat(e.target.value);
                            const clamped = Number.isFinite(v)
                              ? Math.min(press.capacidad_geometrica, Math.max(0, v))
                              : 0;
                            onChangeMetrosVacios(siloMeta.key, clamped);
                          }}
                          className="w-full rounded border border-slate-300 bg-white px-1.5 py-1 text-right text-xs font-mono tabular-nums text-slate-900 focus:border-sky-600 focus:outline-none"
                        />
                        <span className="text-[10px] font-mono text-slate-500 shrink-0">
                          m vac
                        </span>
                      </div>
                      <input
                        type="range"
                        aria-label={`Metros vacíos Silo ${siloMeta.id}`}
                        min={0}
                        max={press.capacidad_geometrica}
                        step={0.1}
                        value={mv}
                        onChange={(e) =>
                          onChangeMetrosVacios(
                            siloMeta.key,
                            parseFloat(e.target.value)
                          )
                        }
                        className="w-full accent-slate-700 cursor-pointer h-1"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
