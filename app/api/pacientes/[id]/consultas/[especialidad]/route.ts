import { NextRequest, NextResponse } from 'next/server'
import { getDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; especialidad: string }> }
) {
  try {
    const { id, especialidad } = await params
    const db = await getDatabase()
    const body = await request.json()
    
    const especialidadesValidas = ['odontologia', 'fisioterapia', 'psicologia']
    if (!especialidadesValidas.includes(especialidad)) {
      return NextResponse.json({ error: 'Especialidad no válida' }, { status: 400 })
    }

    let consulta: Record<string, unknown> = {
      fecha: new Date(body.fecha),
      motivo_consulta: body.motivo_consulta,
      diagnostico: body.diagnostico,
      tratamiento: body.tratamiento,
      observaciones: body.observaciones,
    }

    if (especialidad === 'odontologia') {
      consulta.odontologo = {
        nombre: body.profesional_nombre,
        identificacion: body.profesional_identificacion,
        especialidad: body.profesional_especialidad,
      }
      consulta.medicamentos = body.medicamentos || []
    } else if (especialidad === 'fisioterapia') {
      consulta.fisioterapeuta = {
        nombre: body.profesional_nombre,
        identificacion: body.profesional_identificacion,
        especialidad: body.profesional_especialidad,
      }
      consulta.numero_sesiones = body.numero_sesiones || 0
    } else if (especialidad === 'psicologia') {
      consulta.psicologo = {
        nombre: body.profesional_nombre,
        identificacion: body.profesional_identificacion,
        especialidad: body.profesional_especialidad,
      }
    }

    const updateField = `historia_medica.${especialidad}`
    const result = await db.collection('pacientes').updateOne(
      { _id: new ObjectId(id) },
      { $push: { [updateField]: consulta } as Record<string, unknown> }
    )
    
    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Paciente no encontrado' }, { status: 404 })
    }
    
    return NextResponse.json({ 
      message: 'Consulta agregada exitosamente' 
    }, { status: 201 })
  } catch (error) {
    console.error('Error adding consulta:', error)
    return NextResponse.json({ error: 'Error al agregar consulta' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; especialidad: string }> }
) {
  try {
    const { id, especialidad } = await params
    const db = await getDatabase()
    const { searchParams } = new URL(request.url)
    const consultaIndex = searchParams.get('index')
    
    if (consultaIndex === null) {
      return NextResponse.json({ error: 'Index de consulta requerido' }, { status: 400 })
    }

    const especialidadesValidas = ['odontologia', 'fisioterapia', 'psicologia']
    if (!especialidadesValidas.includes(especialidad)) {
      return NextResponse.json({ error: 'Especialidad no válida' }, { status: 400 })
    }

    const paciente = await db.collection('pacientes').findOne({ _id: new ObjectId(id) })
    if (!paciente) {
      return NextResponse.json({ error: 'Paciente no encontrado' }, { status: 404 })
    }

    const consultas = paciente.historia_medica[especialidad]
    const index = parseInt(consultaIndex)
    
    if (index < 0 || index >= consultas.length) {
      return NextResponse.json({ error: 'Index de consulta inválido' }, { status: 400 })
    }

    consultas.splice(index, 1)
    
    const updateField = `historia_medica.${especialidad}`
    await db.collection('pacientes').updateOne(
      { _id: new ObjectId(id) },
      { $set: { [updateField]: consultas } }
    )
    
    return NextResponse.json({ message: 'Consulta eliminada exitosamente' })
  } catch (error) {
    console.error('Error deleting consulta:', error)
    return NextResponse.json({ error: 'Error al eliminar consulta' }, { status: 500 })
  }
}
