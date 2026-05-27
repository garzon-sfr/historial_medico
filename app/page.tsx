import { PacientesLista } from '@/components/pacientes-lista'
import { Stethoscope } from 'lucide-react'

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Stethoscope className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Sistema de Historia Medica</h1>
              <p className="text-sm text-muted-foreground">Gestion de pacientes y consultas</p>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-6">
        <PacientesLista />
      </div>
    </main>
  )
}
