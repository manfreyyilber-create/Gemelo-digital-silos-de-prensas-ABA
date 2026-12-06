import { useEffect, useState } from 'react';
import { Check, Copy, Download, Play } from 'lucide-react';
import type {
  ManualInputData,
  SimulationJsonResponse,
} from '../types/simulator';
import { validateManualJsonInput } from '../utils/simulationEngine';

interface JsonInputPanelProps {
  currentInput: ManualInputData;
  onApplyInput: (data: ManualInputData) => void;
}

export function JsonInputPanel({
  currentInput,
  onApplyInput,
}: JsonInputPanelProps) {
  const [rawJson, setRawJson] = useState(() =>
    JSON.stringify(currentInput, null, 2)
  );
  const [errors, setErrors] = useState<string[]>([]);
  const [appliedNotice, setAppliedNotice] = useState(false);

  useEffect(() => {
    setRawJson(JSON.stringify(currentInput, null, 2));
  }, [currentInput]);

  const handleApply = () => {
    const result = validateManualJsonInput(rawJson);
    if (!result.valid || !result.data) {
      setErrors(result.errors);
      setAppliedNotice(false);
      return;
    }
    setErrors([]);
    onApplyInput(result.data);
    setAppliedNotice(true);
    window.setTimeout(() => setAppliedNotice(false), 2500);
  };

  return (
    <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-slate-200">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Entrada Manual JSON
          </h2>
          <p className="text-xs text-slate-500">
            Pega o edita directamente la estructura de metros vacíos, TPH por prensa y hora de última medición (24h).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setRawJson(JSON.stringify(currentInput, null, 2));
              setErrors([]);
            }}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            Sincronizar actual
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="inline-flex items-center gap-1.5 rounded-md bg-sky-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            Aplicar JSON al Simulador
          </button>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {errors.length > 0 && (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800 space-y-1">
            <div className="font-semibold">Errores de validación en JSON:</div>
            <ul className="list-disc pl-4 space-y-0.5">
              {errors.map((err, idx) => (
                <li key={idx}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {appliedNotice && (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            Datos aplicados correctamente al gemelo digital.
          </div>
        )}

        <textarea
          value={rawJson}
          onChange={(e) => setRawJson(e.target.value)}
          spellCheck={false}
          rows={22}
          aria-label="Editor JSON de entrada manual"
          className="w-full rounded-md border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-900 leading-relaxed focus:border-sky-600 focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-600"
        />
      </div>
    </section>
  );
}

interface JsonOutputPanelProps {
  output: SimulationJsonResponse;
}

export function JsonOutputPanel({ output }: JsonOutputPanelProps) {
  const [copied, setCopied] = useState(false);
  const formatted = JSON.stringify(output, null, 2);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([formatted], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `simulacion_silos_${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-slate-200">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Salida JSON Estructurada
          </h2>
          <p className="text-xs text-slate-500">
            Formato de respuesta obligatorio con los 8 silos calculados, diagnóstico general y recomendaciones.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                Copiado
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                Copiar JSON
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Descargar .json
          </button>
        </div>
      </div>

      <div className="p-4">
        <pre className="w-full max-h-[680px] overflow-auto rounded-md border border-slate-200 bg-slate-950 p-4 font-mono text-xs text-slate-100 leading-relaxed">
          <code>{formatted}</code>
        </pre>
      </div>
    </section>
  );
}
