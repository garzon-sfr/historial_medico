'use client'

import { useState, useEffect, useCallback } from 'react'
import useSWR from 'swr'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Search, Eye, Trash2, Users, FileText, Calendar, Building2 } from 'lucide-react'
import { PacienteForm } from './paciente-form'
import { ConsultaForm } from './consulta-form'
import { HistorialMedico } from './historial-medico'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

interface Paciente {
  _id: string
  paciente: {
    tipo_identificacion: string
    identificacion: string
    nombres: string
    apellidos: string
    fecha_nacimiento: string
    sexo: string
    telefono: string
    correo: string
    direccion: string
    rh: string
    eps: string
  }
  historia_medica: {
    odontologia: any[]
    fisioterapia: any[]
    psicologia: any[]
  }
}

const fetcher = (url: string) => fetch(url).then(res => res.json())

export function PacientesLista() {
  const { data: pacientes, error, isLoading, mutate } = useSWR<Paciente[]>('/api/pacientes', fetcher)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPaciente, setSelectedPaciente] = useState<Paciente | null>(null)
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; paciente?: Paciente; consulta?: { especialidad: string; index: number } }>({ open: false })
  const [detailsOpen, setDetailsOpen] = useState(false)

  const filteredPacientes = pacientes?.filter(p => {
    const searchLower = searchTerm.toLowerCase()
    return (
      p.paciente.nombres.toLowerCase().includes(searchLower) ||
      p.paciente.apellidos.toLowerCase().includes(searchLower) ||
      p.paciente.identificacion.includes(searchTerm)
    )
  }) || []

  const handleDeletePaciente = async () => {
    if (!deleteDialog.paciente) return
    
    try {
      await fetch(`/api/pacientes/${deleteDialog.paciente._id}`, {
        method: 'DELETE',
      })
      mutate()
      setDeleteDialog({ open: false })
    } catch (error) {
      console.error('Error deleting paciente:', error)
    }
  }

  const handleDeleteConsulta = async () => {
    if (!selectedPaciente || !deleteDialog.consulta) return
    
    try {
      await fetch(
        `/api/pacientes/${selectedPaciente._id}/consultas/${deleteDialog.consulta.especialidad}?index=${deleteDialog.consulta.index}`,
        { method: 'DELETE' }
      )
      
      const updatedPaciente = await fetch(`/api/pacientes/${selectedPaciente._id}`).then(r => r.json())
      setSelectedPaciente(updatedPaciente)
      mutate()
      setDeleteDialog({ open: false })
    } catch (error) {
      console.error('Error deleting consulta:', error)
    }
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return format(date, 'd MMM yyyy', { locale: es })
    } catch {
      return dateString
    }
  }

  const getTotalConsultas = (paciente: Paciente) => {
    return (
      (paciente.historia_medica.odontologia?.length || 0) +
      (paciente.historia_medica.fisioterapia?.length || 0) +
      (paciente.historia_medica.psicologia?.length || 0)
    )
  }

  const handleViewDetails = async (paciente: Paciente) => {
    const freshData = await fetch(`/api/pacientes/${paciente._id}`).then(r => r.json())
    setSelectedPaciente(freshData)
    setDetailsOpen(true)
  }

  const refreshSelectedPaciente = async () => {
    if (selectedPaciente) {
      const freshData = await fetch(`/api/pacientes/${selectedPaciente._id}`).then(r => r.json())
      setSelectedPaciente(freshData)
      mutate()
    }
  }

  if (error) {
    return (
      <div className="text-center py-8 text-destructive">
        Error al cargar los pacientes. Verifica tu conexion a MongoDB.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pacientes?.length || 0}</p>
                <p className="text-sm text-muted-foreground">Pacientes</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {pacientes?.reduce((acc, p) => acc + (p.historia_medica.odontologia?.length || 0), 0) || 0}
                </p>
                <p className="text-sm text-muted-foreground">Odontologia</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Calendar className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {pacientes?.reduce((acc, p) => acc + (p.historia_medica.fisioterapia?.length || 0), 0) || 0}
                </p>
                <p className="text-sm text-muted-foreground">Fisioterapia</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Building2 className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {pacientes?.reduce((acc, p) => acc + (p.historia_medica.psicologia?.length || 0), 0) || 0}
                </p>
                <p className="text-sm text-muted-foreground">Psicologia</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Add */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre o identificacion..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <PacienteForm onSuccess={() => mutate()} />
      </div>

      {/* Pacientes Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Pacientes</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Cargando pacientes...</div>
          ) : filteredPacientes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm ? 'No se encontraron pacientes con ese criterio.' : 'No hay pacientes registrados.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Identificacion</TableHead>
                    <TableHead>Nombre Completo</TableHead>
                    <TableHead className="hidden md:table-cell">EPS</TableHead>
                    <TableHead className="hidden md:table-cell">RH</TableHead>
                    <TableHead className="text-center">Consultas</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPacientes.map((paciente) => (
                    <TableRow key={paciente._id}>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">{paciente.paciente.tipo_identificacion}</span>{' '}
                        {paciente.paciente.identificacion}
                      </TableCell>
                      <TableCell className="font-medium">
                        {paciente.paciente.nombres} {paciente.paciente.apellidos}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{paciente.paciente.eps}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Badge variant="outline">{paciente.paciente.rh}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge>{getTotalConsultas(paciente)}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleViewDetails(paciente)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeleteDialog({ open: true, paciente })}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Paciente Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedPaciente && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">
                  {selectedPaciente.paciente.nombres} {selectedPaciente.paciente.apellidos}
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Info del paciente */}
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-base">Informacion Personal</CardTitle>
                      <PacienteForm 
                        mode="edit"
                        initialData={{
                          _id: selectedPaciente._id,
                          ...selectedPaciente.paciente,
                          fecha_nacimiento: selectedPaciente.paciente.fecha_nacimiento.split('T')[0]
                        }}
                        onSuccess={refreshSelectedPaciente}
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Identificacion:</span>
                        <p className="font-medium">{selectedPaciente.paciente.tipo_identificacion} {selectedPaciente.paciente.identificacion}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Fecha Nacimiento:</span>
                        <p className="font-medium">{formatDate(selectedPaciente.paciente.fecha_nacimiento)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Sexo:</span>
                        <p className="font-medium">{selectedPaciente.paciente.sexo}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Telefono:</span>
                        <p className="font-medium">{selectedPaciente.paciente.telefono}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Correo:</span>
                        <p className="font-medium">{selectedPaciente.paciente.correo}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Direccion:</span>
                        <p className="font-medium">{selectedPaciente.paciente.direccion}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">RH:</span>
                        <p className="font-medium">{selectedPaciente.paciente.rh}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">EPS:</span>
                        <p className="font-medium">{selectedPaciente.paciente.eps}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Historia Medica */}
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-base">Historia Medica</CardTitle>
                      <ConsultaForm 
                        pacienteId={selectedPaciente._id} 
                        onSuccess={refreshSelectedPaciente}
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <HistorialMedico 
                      pacienteId={selectedPaciente._id}
                      historiaMedica={selectedPaciente.historia_medica}
                      onDelete={(especialidad, index) => 
                        setDeleteDialog({ open: true, consulta: { especialidad, index } })
                      }
                    />
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar eliminacion</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteDialog.paciente 
                ? `¿Estas seguro de eliminar al paciente ${deleteDialog.paciente.paciente.nombres} ${deleteDialog.paciente.paciente.apellidos}? Esta accion no se puede deshacer.`
                : '¿Estas seguro de eliminar esta consulta? Esta accion no se puede deshacer.'
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={deleteDialog.paciente ? handleDeletePaciente : handleDeleteConsulta}
              className="bg-destructive text-primary-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
