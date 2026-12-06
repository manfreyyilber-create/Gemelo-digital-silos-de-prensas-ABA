export type PressId = 'prensa_1' | 'prensa_2' | 'prensa_3' | 'prensa_4';

export type SiloKey =
  | 'silo_7'
  | 'silo_6'
  | 'silo_5'
  | 'silo_4'
  | 'silo_2'
  | 'silo_1'
  | 'silo_33'
  | 'silo_32';

export type SiloEstado = 'Normal' | 'Vaciado crítico' | 'Sobreconsumo' | 'Vacío';

export interface PressConfig {
  id: PressId;
  numero: 1 | 2 | 3 | 4;
  nombre: string;
  capacidad_geometrica: number;
  densidad: number;
  silos: [
    { key: SiloKey; id: number },
    { key: SiloKey; id: number }
  ];
}

export interface ManualInputData {
  metros_vacios: Record<SiloKey, number>;
  tph: Record<PressId, number>;
  hora_ultima_medicion: string;
}

export interface SiloCalculationOutput {
  id: number;
  metros_vacios: number;
  metros_producto: number;
  densidad: number;
  toneladas_actuales: number;
  consumo_tph: number;
  tiempo_vaciado_horas: number | string;
  hora_ultima_medicion: string;
  hora_actual: string;
  tiempo_restante_horas: number | string;
  estado: SiloEstado;
}

export interface SiloViewModel extends SiloCalculationOutput {
  key: SiloKey;
  pressId: PressId;
  pressName: string;
  capacidad_geometrica: number;
  metros_vacios_base: number;
  metros_producto_base: number;
  toneladas_base: number;
  consumido_toneladas: number;
  disminucion_porcentaje: number;
  nivel_porcentaje: number;
  tiempo_transcurrido_horas: number;
  hora_estimada_vaciado: string | null;
  alerta_sobreconsumo_con_critico: boolean;
}

export interface SimulationJsonResponse {
  silos: SiloCalculationOutput[];
  diagnostico_general: string;
  recomendaciones_ia: string;
}

export interface SimulationPreset {
  id: string;
  nombre: string;
  descripcion: string;
  data: ManualInputData;
}
