'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Trash2, Stethoscope, Activity, Brain } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

interface Profesional {
  nombre: string
  identificacion: string
  especialidad: string
}

interface Consulta {
  fecha: string
  motivo_consulta: string
  diagnostico: string
  tratamiento: string
  observaciones: string
  odontologo?: Profesional
  fisioterapeuta?: Profesional
  psicologo?: Profesional
  medicamentos?: string[]
  numero_sesiones?: number
}

interface HistoriaMedica {
  odontologia: Consulta[]
  fisioterapia: Consulta[]
  psicologia: Consulta[]
}

interface HistorialMedicoProps {
  pacienteId: string
  historiaMedica: HistoriaMedica
  onDelete: (especialidad: string, index: number) => void
}

export function HistorialMedico({ pacienteId, historiaMedica, onDelete }: HistorialMedicoProps) {
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return format(date, "d 'de' MMMM, yyyy", { locale: es })
    } catch {
      return dateString
    }
  }

  const renderConsulta = (consulta: Consulta, especialidad: string, index: number) => {
    const profesional = consulta.odontologo || consulta.fisioterapeuta || consulta.psicologo

    return (
      <Card key={index} className="mb-3">
        <CardContent className="pt-4">
          <div className="flex justify-between items-start mb-3">
            <div>
              <p className="text-sm text-muted-foreground">{formatDate(consulta.fecha)}</p>
              {profesional && (
                <p className="text-sm font-medium">{profesional.nombre} - {profesional.especialidad}</p>
              )}
            </div>
            <Button 
              variant="ghost" 
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => onDelete(especialidad, index)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="space-y-2 text-sm">
            <div>
              <span className="font-medium">Motivo:</span> {consulta.motivo_consulta}
            </div>
            <div>
              <span className="font-medium">Diagnostico:</span> {consulta.diagnostico}
            </div>
            <div>
              <span className="font-medium">Tratamiento:</span> {consulta.tratamiento}
            </div>
            
            {consulta.medicamentos && consulta.medicamentos.length > 0 && (
              <div className="flex flex-wrap gap-1">
                <span className="font-medium">Medicamentos:</span>
                {consulta.medicamentos.map((med, i) => (
                  <Badge key={i} variant="secondary">{med}</Badge>
                ))}
              </div>
            )}
            
            {consulta.numero_sesiones !== undefined && (
              <div>
                <span className="font-medium">Sesiones:</span> {consulta.numero_sesiones}
              </div>
            )}
            
            {consulta.observaciones && (
              <div>
                <span className="font-medium">Observaciones:</span> {consulta.observaciones}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  const totalConsultas = 
    (historiaMedica.odontologia?.length || 0) + 
    (historiaMedica.fisioterapia?.length || 0) + 
    (historiaMedica.psicologia?.length || 0)

  if (totalConsultas === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No hay consultas registradas para este paciente.
      </div>
    )
  }

  return (
    <Accordion type="single" collapsible className="w-full">
      {historiaMedica.odontologia?.length > 0 && (
        <AccordionItem value="odontologia">
          <AccordionTrigger className="hover:no-underline">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-blue-600" />
              <span>Odontologia</span>
              <Badge variant="outline">{historiaMedica.odontologia.length}</Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            {historiaMedica.odontologia.map((consulta, index) => 
              renderConsulta(consulta, 'odontologia', index)
            )}
          </AccordionContent>
        </AccordionItem>
      )}

      {historiaMedica.fisioterapia?.length > 0 && (
        <AccordionItem value="fisioterapia">
          <AccordionTrigger className="hover:no-underline">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-green-600" />
              <span>Fisioterapia</span>
              <Badge variant="outline">{historiaMedica.fisioterapia.length}</Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            {historiaMedica.fisioterapia.map((consulta, index) => 
              renderConsulta(consulta, 'fisioterapia', index)
            )}
          </AccordionContent>
        </AccordionItem>
      )}

      {historiaMedica.psicologia?.length > 0 && (
        <AccordionItem value="psicologia">
          <AccordionTrigger className="hover:no-underline">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-600" />
              <span>Psicologia</span>
              <Badge variant="outline">{historiaMedica.psicologia.length}</Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            {historiaMedica.psicologia.map((consulta, index) => 
              renderConsulta(consulta, 'psicologia', index)
            )}
          </AccordionContent>
        </AccordionItem>
      )}
    </Accordion>
  )
}
