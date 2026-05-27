import { NextRequest, NextResponse } from 'next/server'
import { getDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const db = await getDatabase()
    const paciente = await db.collection('pacientes').findOne({ 
      _id: new ObjectId(id) 
    })
    
    if (!paciente) {
      return NextResponse.json({ error: 'Paciente no encontrado' }, { status: 404 })
    }
    
    return NextResponse.json(paciente)
  } catch (error) {
    console.error('Error fetching paciente:', error)
    return NextResponse.json({ error: 'Error al obtener paciente' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const db = await getDatabase()
    const body = await request.json()
    
    const updateData = {
      'paciente.tipo_identificacion': body.tipo_identificacion,
      'paciente.identificacion': body.identificacion,
      'paciente.nombres': body.nombres,
      'paciente.apellidos': body.apellidos,
      'paciente.fecha_nacimiento': new Date(body.fecha_nacimiento),
      'paciente.sexo': body.sexo,
      'paciente.telefono': body.telefono,
      'paciente.correo': body.correo,
      'paciente.direccion': body.direccion,
      'paciente.rh': body.rh,
      'paciente.eps': body.eps,
    }

    const result = await db.collection('pacientes').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    )
    
    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Paciente no encontrado' }, { status: 404 })
    }
    
    return NextResponse.json({ message: 'Paciente actualizado exitosamente' })
  } catch (error) {
    console.error('Error updating paciente:', error)
    return NextResponse.json({ error: 'Error al actualizar paciente' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const db = await getDatabase()
    
    const result = await db.collection('pacientes').deleteOne({ 
      _id: new ObjectId(id) 
    })
    
    if (result.deletedCount === 0) {
      return NextResponse.json({ error: 'Paciente no encontrado' }, { status: 404 })
    }
    
    return NextResponse.json({ message: 'Paciente eliminado exitosamente' })
  } catch (error) {
    console.error('Error deleting paciente:', error)
    return NextResponse.json({ error: 'Error al eliminar paciente' }, { status: 500 })
  }
}
