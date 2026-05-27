'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus } from 'lucide-react'

type Especialidad = 'odontologia' | 'fisioterapia' | 'psicologia'

interface ConsultaFormProps {
  pacienteId: string
  onSuccess: () => void
}

export function ConsultaForm({ pacienteId, onSuccess }: ConsultaFormProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [especialidad, setEspecialidad] = useState<Especialidad>('odontologia')
  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    profesional_nombre: '',
    profesional_identificacion: '',
    profesional_especialidad: '',
    motivo_consulta: '',
    diagnostico: '',
    tratamiento: '',
    observaciones: '',
    medicamentos: '',
    numero_sesiones: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const body: Record<string, unknown> = {
        ...formData,
        medicamentos: especialidad === 'odontologia' 
          ? formData.medicamentos.split(',').map(m => m.trim()).filter(Boolean)
          : undefined,
        numero_sesiones: especialidad === 'fisioterapia' 
          ? parseInt(formData.numero_sesiones) || 0
          : undefined,
      }

      const response = await fetch(`/api/pacientes/${pacienteId}/consultas/${especialidad}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (response.ok) {
        setOpen(false)
        setFormData({
          fecha: new Date().toISOString().split('T')[0],
          profesional_nombre: '',
          profesional_identificacion: '',
          profesional_especialidad: '',
          motivo_consulta: '',
          diagnostico: '',
          tratamiento: '',
          observaciones: '',
          medicamentos: '',
          numero_sesiones: '',
        })
        onSuccess()
      }
    } catch (error) {
      console.error('Error saving consulta:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const getProfesionalLabel = () => {
    switch (especialidad) {
      case 'odontologia': return 'Odontologo'
      case 'fisioterapia': return 'Fisioterapeuta'
      case 'psicologia': return 'Psicologo'
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Nueva Consulta
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Registrar Nueva Consulta</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Especialidad</Label>
              <Select 
                value={especialidad} 
                onValueChange={(value) => setEspecialidad(value as Especialidad)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="odontologia">Odontologia</SelectItem>
                  <SelectItem value="fisioterapia">Fisioterapia</SelectItem>
                  <SelectItem value="psicologia">Psicologia</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fecha">Fecha de Consulta</Label>
              <Input
                id="fecha"
                type="date"
                value={formData.fecha}
                onChange={(e) => handleChange('fecha', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="border-t pt-4">
            <h4 className="font-medium mb-3">Datos del {getProfesionalLabel()}</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="profesional_nombre">Nombre</Label>
                <Input
                  id="profesional_nombre"
                  value={formData.profesional_nombre}
                  onChange={(e) => handleChange('profesional_nombre', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profesional_identificacion">Identificacion</Label>
                <Input
                  id="profesional_identificacion"
                  value={formData.profesional_identificacion}
                  onChange={(e) => handleChange('profesional_identificacion', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profesional_especialidad">Especialidad</Label>
                <Input
                  id="profesional_especialidad"
                  value={formData.profesional_especialidad}
                  onChange={(e) => handleChange('profesional_especialidad', e.target.value)}
                  placeholder={especialidad === 'odontologia' ? 'Ej: Odontologia General' : ''}
                  required
                />
              </div>
            </div>
          </div>

          <div className="border-t pt-4 space-y-4">
            <h4 className="font-medium">Informacion de la Consulta</h4>
            
            <div className="space-y-2">
              <Label htmlFor="motivo_consulta">Motivo de Consulta</Label>
              <Textarea
                id="motivo_consulta"
                value={formData.motivo_consulta}
                onChange={(e) => handleChange('motivo_consulta', e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="diagnostico">Diagnostico</Label>
              <Textarea
                id="diagnostico"
                value={formData.diagnostico}
                onChange={(e) => handleChange('diagnostico', e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tratamiento">Tratamiento</Label>
              <Textarea
                id="tratamiento"
                value={formData.tratamiento}
                onChange={(e) => handleChange('tratamiento', e.target.value)}
                required
              />
            </div>

            {especialidad === 'odontologia' && (
              <div className="space-y-2">
                <Label htmlFor="medicamentos">Medicamentos (separados por coma)</Label>
                <Input
                  id="medicamentos"
                  value={formData.medicamentos}
                  onChange={(e) => handleChange('medicamentos', e.target.value)}
                  placeholder="Ej: Ibuprofeno, Amoxicilina"
                />
              </div>
            )}

            {especialidad === 'fisioterapia' && (
              <div className="space-y-2">
                <Label htmlFor="numero_sesiones">Numero de Sesiones</Label>
                <Input
                  id="numero_sesiones"
                  type="number"
                  min="1"
                  value={formData.numero_sesiones}
                  onChange={(e) => handleChange('numero_sesiones', e.target.value)}
                  required
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="observaciones">Observaciones</Label>
              <Textarea
                id="observaciones"
                value={formData.observaciones}
                onChange={(e) => handleChange('observaciones', e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Guardando...' : 'Registrar Consulta'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
