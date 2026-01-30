
export enum NivelPuesto {
  JUNIOR = 'Junior',
  MID = 'Mid',
  SENIOR = 'Senior'
}

export enum EstadoCriterio {
  CUMPLE = 'cumple',
  NO_CUMPLE = 'no_cumple',
  NO_COMPROBABLE = 'no_comprobable'
}

export interface Criterio {
  item: string;
  estado: EstadoCriterio;
  evidencia: string;
  fuente?: string;
}

export interface CalidadCV {
  claridadFechas: '✅' | '⚠️' | '🟡';
  logrosCuantificables: '✅' | '⚠️' | '🟡';
  consistenciaHistorial: '✅' | '⚠️' | '🟡';
  periodosSinDetalle: '✅' | '⚠️' | '🟡';
}

export interface PerfilDePuesto {
  id: string;
  nombrePuesto: string;
  nivel: NivelPuesto;
  areaIndustria: string;
  requisitosObligatorios: string[];
  requisitosDeseables: string[];
  aniosExperienciaEsperados: string;
  habilidadesClaveTop5: string[];
  createdAt: number;
}

export interface Analisis {
  id: string;
  perfilPuestoId: string | null;
  nombrePuestoUsado: string;
  precision: 'Alta' | 'Media';
  candidatoNombre: string;
  matchGeneral: number;
  recomendacion: 'A entrevista' | 'A entrevista con reservas' | 'No prioritario';
  fortalezas: Criterio[];
  debilidades: Criterio[];
  checklistObligatorios: Criterio[];
  checklistDeseables: Criterio[];
  calidadCV: CalidadCV;
  preguntasEntrevista: string[];
  evidenciaUtilizada: string[];
  createdAt: number;
}

export interface AppState {
  perfiles: PerfilDePuesto[];
  analisis: Analisis[];
}
