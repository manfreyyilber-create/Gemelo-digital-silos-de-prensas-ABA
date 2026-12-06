import { useEffect, useMemo, useState } from 'react';
import type {
  ManualInputData,
  PressId,
  SiloKey,
  SimulationPreset,
} from './types/simulator';
import {
  buildHeuristicDiagnostics,
  calculatePlantSimulation,
  createDefaultInput,
  formatCurrentTimeHHMM,
  formatMandatoryJsonResponse,
} from './utils/simulationEngine';
import { ParameterSidebar } from './components/ParameterSidebar';
import { PlantSchematicView } from './components/PlantSchematicView';
import { SiloTelemetryTable } from './components/SiloTelemetryTable';
import { JsonInputPanel, JsonOutputPanel } from './components/JsonPanels';

type ActiveTab = 'planta' | 'tabla' | 'entrada' | 'salida';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('planta');
  const [input, setInput] = useState<ManualInputData>(() => createDefaultInput());
  const [liveTime, setLiveTime] = useState<string>(() =>
    formatCurrentTimeHHMM(new Date())
  );
  const [useCustomHoraActual, setUseCustomHoraActual] = useState(false);
  const [customHoraActual, setCustomHoraActual] = useState<string>(() =>
    formatCurrentTimeHHMM(new Date())
  );
  const [cruceMedianoche, setCruceMedianoche] = useState(false);
  const [selectedSiloKey, setSelectedSiloKey] = useState<SiloKey | null>('silo_4');

  const [geminiResult, setGeminiResult] = useState<{
    diagnostico_general: string;
    recomendaciones_ia: string;
  } | null>(null);
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLiveTime(formatCurrentTimeHHMM(new Date()));
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const effectiveHoraActual = useCustomHoraActual ? customHoraActual : liveTime;

  const simulation = useMemo(
    () =>
      calculatePlantSimulation(input, {
        horaActual: effectiveHoraActual,
        cruceMedianoche,
      }),
    [input, effectiveHoraActual, cruceMedianoche]
  );

  const heuristic = useMemo(
    () => buildHeuristicDiagnostics(simulation.silos),
    [simulation.silos]
  );

  const activeDiagnostico =
    geminiResult?.diagnostico_general ?? heuristic.diagnostico_general;
  const activeRecomendaciones =
    geminiResult?.recomendaciones_ia ?? heuristic.recomendaciones_ia;
  const diagSource: 'heuristic' | 'gemini' = geminiResult ? 'gemini' : 'heuristic';

  const jsonOutput = useMemo(
    () =>
      formatMandatoryJsonResponse(
        simulation.silos,
        activeDiagnostico,
        activeRecomendaciones
      ),
    [simulation.silos, activeDiagnostico, activeRecomendaciones]
  );

  const selectedSilo = useMemo(
    () => simulation.silos.find((s) => s.key === selectedSiloKey) ?? null,
    [simulation.silos, selectedSiloKey]
  );

  const clearGeminiCache = () => {
    if (geminiResult) setGeminiResult(null);
    if (aiError) setAiError(null);
  };

  const handleChangeMetrosVacios = (key: SiloKey, value: number) => {
    clearGeminiCache();
    setInput((prev) => ({
      ...prev,
      metros_vacios: {
        ...prev.metros_vacios,
        [key]: value,
      },
    }));
  };

  const handleChangeTph = (pressId: PressId, value: number) => {
    clearGeminiCache();
    setInput((prev) => ({
      ...prev,
      tph: {
        ...prev.tph,
        [pressId]: value,
      },
    }));
  };

  const handleChangeHoraMedicion = (hhmm: string) => {
    clearGeminiCache();
    setInput((prev) => ({
      ...prev,
      hora_ultima_medicion: hhmm,
    }));
  };

  const handleApplyPreset = (preset: SimulationPreset) => {
    clearGeminiCache();
    setInput(preset.data);
  };

  const handleResetDefault = () => {
    clearGeminiCache();
    setUseCustomHoraActual(false);
    setCruceMedianoche(false);
    setInput(createDefaultInput());
  };

  const handleRunGeminiAnalysis = async () => {
    setIsAnalyzingAi(true);
    setAiError(null);
    try {
      const response = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          silos: simulation.silos,
          hora_actual: simulation.hora_actual,
          hora_ultima_medicion: simulation.hora_ultima_medicion,
          tiempo_transcurrido_horas: simulation.tiempo_transcurrido_horas,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Error HTTP ${response.status}`);
      }
      setGeminiResult({
        diagnostico_general: data.diagnostico_general,
        recomendaciones_ia: data.recomendaciones_ia,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'No se pudo completar el análisis con Gemini.';
      setAiError(message);
    } finally {
      setIsAnalyzingAi(false);
    }
  };

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'planta', label: 'Planta' },
    { id: 'tabla', label: 'Tabla de Silos' },
    { id: 'entrada', label: 'Entrada JSON' },
    { id: 'salida', label: 'Salida JSON' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Three-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#planta"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('planta');
            }}
            className="text-base font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Gemelo Silos
          </a>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Vistas principales"
            className="flex items-center gap-5 sm:gap-7 overflow-x-auto"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-sky-600 text-slate-900'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                if (activeTab !== 'planta' && activeTab !== 'salida') {
                  setActiveTab('planta');
                }
                void handleRunGeminiAnalysis();
              }}
              disabled={isAnalyzingAi}
              className="px-4 py-2 text-xs font-medium text-white bg-sky-600 rounded-md hover:bg-sky-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              {isAnalyzingAi ? 'Analizando...' : 'Analizar con IA'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 text-balance">
              Simulador Industrial Avanzado de Silos y Prensas
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              4 líneas de prensado · 8 silos monitoreados · Cálculo en tiempo real y exportación JSON
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-500">
            Hora sistema: {simulation.hora_actual} · Última medición:{' '}
            {simulation.hora_ultima_medicion}
          </div>
        </div>

        {activeTab === 'planta' && (
          <div className="flex flex-col lg:flex-row items-start gap-5">
            <ParameterSidebar
              input={input}
              horaActual={simulation.hora_actual}
              useCustomHoraActual={useCustomHoraActual}
              customHoraActual={customHoraActual}
              cruceMedianoche={cruceMedianoche}
              cruceDetectado={simulation.cruceDetectado}
              timeWarning={simulation.timeWarning}
              selectedSiloKey={selectedSiloKey}
              onChangeMetrosVacios={handleChangeMetrosVacios}
              onChangeTph={handleChangeTph}
              onChangeHoraMedicion={handleChangeHoraMedicion}
              onToggleCustomHoraActual={(enabled) => {
                clearGeminiCache();
                setUseCustomHoraActual(enabled);
                if (enabled) {
                  setCustomHoraActual(liveTime);
                }
              }}
              onChangeCustomHoraActual={(hhmm) => {
                clearGeminiCache();
                setCustomHoraActual(hhmm);
              }}
              onToggleCruceMedianoche={(enabled) => {
                clearGeminiCache();
                setCruceMedianoche(enabled);
              }}
              onApplyPreset={handleApplyPreset}
              onResetDefault={handleResetDefault}
            />

            <PlantSchematicView
              silos={simulation.silos}
              horaActual={simulation.hora_actual}
              horaUltimaMedicion={simulation.hora_ultima_medicion}
              tiempoTranscurridoHoras={simulation.tiempo_transcurrido_horas}
              selectedSilo={selectedSilo}
              onSelectSilo={(silo) => setSelectedSiloKey(silo.key)}
              diagnosticoGeneral={activeDiagnostico}
              recomendacionesIa={activeRecomendaciones}
              diagSource={diagSource}
              isAnalyzingAi={isAnalyzingAi}
              aiError={aiError}
              onRunGeminiAnalysis={handleRunGeminiAnalysis}
            />
          </div>
        )}

        {activeTab === 'tabla' && (
          <SiloTelemetryTable
            silos={simulation.silos}
            onSelectSilo={(silo) => {
              setSelectedSiloKey(silo.key);
              setActiveTab('planta');
            }}
          />
        )}

        {activeTab === 'entrada' && (
          <JsonInputPanel
            currentInput={input}
            onApplyInput={(newData) => {
              clearGeminiCache();
              setInput(newData);
              setActiveTab('planta');
            }}
          />
        )}

        {activeTab === 'salida' && <JsonOutputPanel output={jsonOutput} />}
      </main>
    </div>
  );
}
