export interface Profesional {
  nombre: string
  identificacion: string
  especialidad: string
}

export interface ConsultaOdontologia {
  fecha: Date
  odontologo: Profesional
  motivo_consulta: string
  diagnostico: string
  tratamiento: string
  medicamentos: string[]
  observaciones: string
}

export interface ConsultaFisioterapia {
  fecha: Date
  fisioterapeuta: Profesional
  motivo_consulta: string
  diagnostico: string
  tratamiento: string
  numero_sesiones: number
  observaciones: string
}

export interface ConsultaPsicologia {
  fecha: Date
  psicologo: Profesional
  motivo_consulta: string
  diagnostico: string
  tratamiento: string
  observaciones: string
}

export interface HistoriaMedica {
  odontologia: ConsultaOdontologia[]
  fisioterapia: ConsultaFisioterapia[]
  psicologia: ConsultaPsicologia[]
}

export interface DatosPaciente {
  tipo_identificacion: string
  identificacion: string
  nombres: string
  apellidos: string
  fecha_nacimiento: Date
  sexo: string
  telefono: string
  correo: string
  direccion: string
  rh: string
  eps: string
}

export interface Paciente {
  _id?: string
  paciente: DatosPaciente
  historia_medica: HistoriaMedica
}

export type Especialidad = 'odontologia' | 'fisioterapia' | 'psicologia'
