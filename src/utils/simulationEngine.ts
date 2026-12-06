import type {
  ManualInputData,
  PressConfig,
  PressId,
  SiloCalculationOutput,
  SiloEstado,
  SiloKey,
  SiloViewModel,
  SimulationJsonResponse,
  SimulationPreset,
} from '../types/simulator';

export const PRESS_CONFIGS: PressConfig[] = [
  {
    id: 'prensa_1',
    numero: 1,
    nombre: 'Prensa 1',
    capacidad_geometrica: 15,
    densidad: 1.6,
    silos: [
      { key: 'silo_7', id: 7 },
      { key: 'silo_6', id: 6 },
    ],
  },
  {
    id: 'prensa_2',
    numero: 2,
    nombre: 'Prensa 2',
    capacidad_geometrica: 15,
    densidad: 1.6,
    silos: [
      { key: 'silo_5', id: 5 },
      { key: 'silo_4', id: 4 },
    ],
  },
  {
    id: 'prensa_3',
    numero: 3,
    nombre: 'Prensa 3',
    capacidad_geometrica: 15,
    densidad: 1.6,
    silos: [
      { key: 'silo_2', id: 2 },
      { key: 'silo_1', id: 1 },
    ],
  },
  {
    id: 'prensa_4',
    numero: 4,
    nombre: 'Prensa 4',
    capacidad_geometrica: 11,
    densidad: 1.4,
    silos: [
      { key: 'silo_33', id: 33 },
      { key: 'silo_32', id: 32 },
    ],
  },
];

export const SILO_ORDER: SiloKey[] = [
  'silo_7',
  'silo_6',
  'silo_5',
  'silo_4',
  'silo_2',
  'silo_1',
  'silo_33',
  'silo_32',
];

export const PRESS_ORDER: PressId[] = [
  'prensa_1',
  'prensa_2',
  'prensa_3',
  'prensa_4',
];

export const MSG_PRENSA_DETENIDA = 'La prensa está detenida, no hay vaciado.';
export const MSG_SILO_VACIO = 'El silo ya debería estar vacío según el consumo.';

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatCurrentTimeHHMM(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function parseTimeToMinutes(hhmm: string): number | null {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours * 60 + minutes;
}

export function subtractHoursHHMM(baseDate: Date, hoursBack: number): string {
  const d = new Date(baseDate.getTime() - hoursBack * 3600 * 1000);
  return formatCurrentTimeHHMM(d);
}

export function formatHorasReadable(val: number | string): string {
  if (typeof val === 'string') return val;
  const totalMinutes = Math.round(val * 60);
  const h = Math.floor(Math.abs(totalMinutes) / 60);
  const m = Math.abs(totalMinutes) % 60;
  const sign = totalMinutes < 0 ? '-' : '';
  return `${val.toFixed(2)} h (${sign}${h}h ${String(m).padStart(2, '0')}m)`;
}

export function createDefaultInput(): ManualInputData {
  return {
    metros_vacios: {
      silo_7: 3.5,
      silo_6: 5.0,
      silo_5: 4.2,
      silo_4: 13.8,
      silo_2: 6.0,
      silo_1: 2.5,
      silo_33: 3.0,
      silo_32: 10.2,
    },
    tph: {
      prensa_1: 6.4,
      prensa_2: 10.2,
      prensa_3: 5.8,
      prensa_4: 0,
    },
    hora_ultima_medicion: subtractHoursHHMM(new Date(), 1.5),
  };
}

export function getPresets(): SimulationPreset[] {
  const now = new Date();
  return [
    {
      id: 'mixto',
      nombre: 'Operación Mixta (Base)',
      descripcion: 'Incluye vaciado crítico en Silo 4 y 32, sobreconsumo en Prensa 2 y Prensa 4 detenida.',
      data: createDefaultInput(),
    },
    {
      id: 'nominal',
      nombre: 'Turno Nominal Estable',
      descripcion: 'Todas las prensas activas dentro de rango (5–7.5 TPH) y silos entre 45% y 80%.',
      data: {
        metros_vacios: {
          silo_7: 3.0,
          silo_6: 4.5,
          silo_5: 5.0,
          silo_4: 3.8,
          silo_2: 6.2,
          silo_1: 4.0,
          silo_33: 2.5,
          silo_32: 3.5,
        },
        tph: {
          prensa_1: 6.5,
          prensa_2: 7.2,
          prensa_3: 6.0,
          prensa_4: 4.8,
        },
        hora_ultima_medicion: subtractHoursHHMM(now, 1.0),
      },
    },
    {
      id: 'critico',
      nombre: 'Contingencia de Abastecimiento',
      descripcion: 'Múltiples silos bajo 10% de nivel con alto consumo y tiempos de vaciado agotados.',
      data: {
        metros_vacios: {
          silo_7: 13.9,
          silo_6: 14.2,
          silo_5: 12.5,
          silo_4: 14.0,
          silo_2: 11.0,
          silo_1: 13.7,
          silo_33: 10.1,
          silo_32: 10.4,
        },
        tph: {
          prensa_1: 9.8,
          prensa_2: 10.5,
          prensa_3: 8.4,
          prensa_4: 9.2,
        },
        hora_ultima_medicion: subtractHoursHHMM(now, 3.0),
      },
    },
  ];
}

export interface CalculateOptions {
  horaActual?: string;
  cruceMedianoche?: boolean;
}

export function formatMinutesAsHHMM(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(normalized / 60)).padStart(2, '0');
  const mm = String(normalized % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function calculatePlantSimulation(
  input: ManualInputData,
  options: CalculateOptions = {}
): {
  silos: SiloViewModel[];
  hora_actual: string;
  hora_ultima_medicion: string;
  tiempo_transcurrido_horas: number;
  cruceDetectado: boolean;
  timeWarning: string | null;
} {
  const horaActual = options.horaActual ?? formatCurrentTimeHHMM(new Date());
  const horaMedicion = input.hora_ultima_medicion;

  const actualMin = parseTimeToMinutes(horaActual) ?? 0;
  const medicionMin = parseTimeToMinutes(horaMedicion);

  let diffMin = 0;
  let cruceDetectado = false;
  let timeWarning: string | null = null;

  if (medicionMin === null) {
    timeWarning = 'Formato de hora_ultima_medicion inválido. Usa HH:MM (24h).';
  } else {
    const esCruceMedianoche =
      actualMin < medicionMin || Boolean(options.cruceMedianoche);
    const adjustedActualMin = esCruceMedianoche ? actualMin + 1440 : actualMin;
    diffMin = adjustedActualMin - medicionMin;
    cruceDetectado = esCruceMedianoche;
  }

  const tiempoTranscurrido = round2(diffMin / 60);
  const silos: SiloViewModel[] = [];

  for (const press of PRESS_CONFIGS) {
    const rawTph = Number(input.tph[press.id]);
    const tph = Number.isFinite(rawTph) && rawTph > 0 ? round2(rawTph) : 0;

    for (const siloMeta of press.silos) {
      const rawVacios = Number(input.metros_vacios[siloMeta.key]);
      const clampedVacios = Number.isFinite(rawVacios)
        ? round2(Math.min(press.capacidad_geometrica, Math.max(0, rawVacios)))
        : 0;

      // 1. Medición base (en hora_ultima_medicion)
      const metrosProductoBase = round2(
        Math.max(0, press.capacidad_geometrica - clampedVacios)
      );

      // 2. Toneladas base
      const toneladasBase = round2(metrosProductoBase * press.densidad);

      // 3. Tiempo de vaciado desde la medición base
      const tiempoVaciado: number | string =
        tph <= 0 ? MSG_PRENSA_DETENIDA : round2(toneladasBase / tph);

      // 4. Inventario dinámico actual descontando consumo en el tiempo transcurrido
      const consumidoRaw =
        tph > 0 ? round2(tph * Math.max(0, tiempoTranscurrido)) : 0;
      const consumidoToneladas = round2(Math.min(toneladasBase, consumidoRaw));
      const toneladasActuales = round2(
        Math.max(0, toneladasBase - consumidoToneladas)
      );
      const metrosProductoActual =
        toneladasActuales <= 0
          ? 0
          : round2(toneladasActuales / press.densidad);
      const metrosVaciosActual = round2(
        Math.max(0, press.capacidad_geometrica - metrosProductoActual)
      );
      const disminucionPorcentaje =
        toneladasBase > 0
          ? round2((consumidoToneladas / toneladasBase) * 100)
          : 0;

      // 5. Tiempo restante y hora estimada de vaciado
      let tiempoRestante: number | string;
      let horaEstimadaVaciado: string | null = null;
      if (tph <= 0) {
        tiempoRestante = MSG_PRENSA_DETENIDA;
      } else {
        const vaciadoNum = tiempoVaciado as number;
        const restanteNum = round2(vaciadoNum - tiempoTranscurrido);
        if (restanteNum < 0) {
          tiempoRestante = MSG_SILO_VACIO;
        } else {
          tiempoRestante = restanteNum;
          horaEstimadaVaciado = formatMinutesAsHHMM(
            actualMin + restanteNum * 60
          );
        }
      }

      // 6. Estados automáticos (Vacío a 0 t, Vaciado crítico < 10%, Sobreconsumo > 9 TPH)
      const nivelPorcentaje = round2(
        (metrosProductoActual / press.capacidad_geometrica) * 100
      );
      let estado: SiloEstado = 'Normal';
      if (toneladasActuales <= 0) {
        estado = 'Vacío';
      } else if (nivelPorcentaje < 10) {
        estado = 'Vaciado crítico';
      } else if (tph > 9) {
        estado = 'Sobreconsumo';
      }

      silos.push({
        id: siloMeta.id,
        key: siloMeta.key,
        pressId: press.id,
        pressName: press.nombre,
        capacidad_geometrica: press.capacidad_geometrica,
        metros_vacios_base: clampedVacios,
        metros_producto_base: metrosProductoBase,
        toneladas_base: toneladasBase,
        consumido_toneladas: consumidoToneladas,
        disminucion_porcentaje: disminucionPorcentaje,
        metros_vacios: metrosVaciosActual,
        metros_producto: metrosProductoActual,
        densidad: press.densidad,
        toneladas_actuales: toneladasActuales,
        consumo_tph: tph,
        tiempo_vaciado_horas: tiempoVaciado,
        hora_ultima_medicion: horaMedicion,
        hora_actual: horaActual,
        tiempo_restante_horas: tiempoRestante,
        estado,
        nivel_porcentaje: nivelPorcentaje,
        tiempo_transcurrido_horas: tiempoTranscurrido,
        hora_estimada_vaciado: horaEstimadaVaciado,
        alerta_sobreconsumo_con_critico:
          (toneladasActuales <= 0 || nivelPorcentaje < 10) && tph > 9,
      });
    }
  }

  return {
    silos,
    hora_actual: horaActual,
    hora_ultima_medicion: horaMedicion,
    tiempo_transcurrido_horas: tiempoTranscurrido,
    cruceDetectado,
    timeWarning,
  };
}

export function buildHeuristicDiagnostics(silos: SiloViewModel[]): {
  diagnostico_general: string;
  recomendaciones_ia: string;
} {
  const totalToneladas = round2(
    silos.reduce((acc, s) => acc + s.toneladas_actuales, 0)
  );
  const vacios = silos.filter((s) => s.estado === 'Vacío');
  const criticos = silos.filter((s) => s.estado === 'Vaciado crítico');
  const sobreconsumo = silos.filter(
    (s) => s.estado === 'Sobreconsumo' || s.alerta_sobreconsumo_con_critico
  );
  const detenidos = silos.filter((s) => s.consumo_tph <= 0);
  const agotados = silos.filter(
    (s) => s.tiempo_restante_horas === MSG_SILO_VACIO
  );

  const diagParts: string[] = [];
  diagParts.push(
    `Inventario estimado actual en planta: ${totalToneladas.toFixed(2)} t distribuidas en 8 silos.`
  );

  if (vacios.length > 0) {
    diagParts.push(
      `Silo(s) vacío(s) (0.00 t): ${vacios.map((s) => `Silo ${s.id}`).join(', ')}.`
    );
  }

  if (criticos.length > 0) {
    diagParts.push(
      `Alerta de nivel bajo (<10%) en ${criticos.length} silo(s): ${criticos
        .map((s) => `Silo ${s.id} (${s.nivel_porcentaje.toFixed(1)}%)`)
        .join(', ')}.`
    );
  }

  if (sobreconsumo.length > 0) {
    const pressNames = Array.from(new Set(sobreconsumo.map((s) => s.pressName)));
    diagParts.push(
      `Sobreconsumo (>9 TPH) detectado en ${pressNames.join(', ')}.`
    );
  }

  if (detenidos.length > 0) {
    const stoppedPresses = Array.from(
      new Set(detenidos.map((s) => s.pressName))
    );
    diagParts.push(`${stoppedPresses.join(', ')} sin flujo de vaciado (0 TPH).`);
  }

  if (agotados.length > 0) {
    diagParts.push(
      `Tiempo restante vencido en Silo(s) ${agotados
        .map((s) => s.id)
        .join(', ')}, lo que indica agotamiento físico o recarga no registrada.`
    );
  }

  if (
    vacios.length === 0 &&
    criticos.length === 0 &&
    sobreconsumo.length === 0 &&
    detenidos.length === 0 &&
    agotados.length === 0
  ) {
    diagParts.push(
      'Todas las líneas operan dentro de parámetros nominales sin riesgo inmediato de desabastecimiento.'
    );
  }

  const recParts: string[] = [];
  if (vacios.length > 0 || agotados.length > 0) {
    const targetIds = Array.from(
      new Set([...vacios.map((s) => s.id), ...agotados.map((s) => s.id)])
    );
    recParts.push(
      `1) Verificar físicamente el nivel de ${targetIds
        .map((id) => `Silo ${id}`)
        .join(', ')}, iniciar recarga inmediata y actualizar la medición en consola.`
    );
  }
  if (criticos.length > 0) {
    recParts.push(
      `Priorizar relleno inmediato de ${criticos
        .map((s) => `Silo ${s.id}`)
        .join(', ')} o conmutar alimentación hacia su silo par en la misma prensa.`
    );
  }
  if (sobreconsumo.length > 0) {
    const pressNames = Array.from(new Set(sobreconsumo.map((s) => s.pressName)));
    recParts.push(
      `Regular dosificación en ${pressNames.join(
        ', '
      )} para estabilizar caudal por debajo de 9.0 TPH y evitar desgaste prematuro.`
    );
  }
  if (detenidos.length > 0) {
    const stoppedPresses = Array.from(
      new Set(detenidos.map((s) => s.pressName))
    );
    recParts.push(
      `Confirmar si la detención en ${stoppedPresses.join(
        ', '
      )} responde a mantenimiento programado o bloqueo de tolva.`
    );
  }
  if (recParts.length === 0) {
    recParts.push(
      'Mantener monitoreo horario estándar y planificar recarga preventiva cuando cualquier silo alcance 25% de capacidad.'
    );
  }

  return {
    diagnostico_general: diagParts.join(' '),
    recomendaciones_ia: recParts.join(' '),
  };
}

export function formatMandatoryJsonResponse(
  silos: SiloViewModel[],
  diagnostico_general: string,
  recomendaciones_ia: string
): SimulationJsonResponse {
  const cleanSilos: SiloCalculationOutput[] = silos.map((s) => ({
    id: s.id,
    metros_vacios: s.metros_vacios,
    metros_producto: s.metros_producto,
    densidad: s.densidad,
    toneladas_actuales: s.toneladas_actuales,
    consumo_tph: s.consumo_tph,
    tiempo_vaciado_horas: s.tiempo_vaciado_horas,
    hora_ultima_medicion: s.hora_ultima_medicion,
    hora_actual: s.hora_actual,
    tiempo_restante_horas: s.tiempo_restante_horas,
    estado: s.estado,
  }));

  return {
    silos: cleanSilos,
    diagnostico_general,
    recomendaciones_ia,
  };
}

export function validateManualJsonInput(raw: string): {
  valid: boolean;
  data?: ManualInputData;
  errors: string[];
} {
  const errors: string[] = [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { valid: false, errors: ['El texto ingresado no es un JSON válido.'] };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { valid: false, errors: ['La raíz del JSON debe ser un objeto.'] };
  }

  const obj = parsed as Record<string, unknown>;
  const mv = obj.metros_vacios as Record<string, unknown> | undefined;
  const tph = obj.tph as Record<string, unknown> | undefined;
  const hora = obj.hora_ultima_medicion;

  if (!mv || typeof mv !== 'object') {
    errors.push('Falta el objeto "metros_vacios".');
  }
  if (!tph || typeof tph !== 'object') {
    errors.push('Falta el objeto "tph".');
  }
  if (typeof hora !== 'string' || parseTimeToMinutes(hora) === null) {
    errors.push('"hora_ultima_medicion" debe tener formato "HH:MM" (24h).');
  }

  const cleanMetros: Record<string, number> = {};
  if (mv && typeof mv === 'object') {
    for (const press of PRESS_CONFIGS) {
      for (const s of press.silos) {
        const val = Number(mv[s.key]);
        if (!Number.isFinite(val)) {
          errors.push(`"${s.key}" debe ser un número válido.`);
        } else if (val < 0 || val > press.capacidad_geometrica) {
          errors.push(
            `"${s.key}" (${val} m) está fuera de rango [0, ${press.capacidad_geometrica} m].`
          );
        } else {
          cleanMetros[s.key] = val;
        }
      }
    }
  }

  const cleanTph: Record<string, number> = {};
  if (tph && typeof tph === 'object') {
    for (const pKey of PRESS_ORDER) {
      const val = Number(tph[pKey]);
      if (!Number.isFinite(val) || val < 0) {
        errors.push(`"${pKey}" debe ser un número >= 0.`);
      } else {
        cleanTph[pKey] = val;
      }
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      metros_vacios: cleanMetros as Record<SiloKey, number>,
      tph: cleanTph as Record<PressId, number>,
      hora_ultima_medicion: (hora as string).trim(),
    },
    errors: [],
  };
}
