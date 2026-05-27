import { NextRequest, NextResponse } from 'next/server'
import { getDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function GET() {
  try {
    const db = await getDatabase()
    const pacientes = await db.collection('pacientes').find({}).toArray()
    return NextResponse.json(pacientes)
  } catch (error) {
    console.error('Error fetching pacientes:', error)
    return NextResponse.json({ error: 'Error al obtener pacientes' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await getDatabase()
    const body = await request.json()
    
    const nuevoPaciente = {
      paciente: {
        tipo_identificacion: body.tipo_identificacion || 'CC',
        identificacion: body.identificacion,
        nombres: body.nombres,
        apellidos: body.apellidos,
        fecha_nacimiento: new Date(body.fecha_nacimiento),
        sexo: body.sexo,
        telefono: body.telefono,
        correo: body.correo,
        direccion: body.direccion,
        rh: body.rh,
        eps: body.eps,
      },
      historia_medica: {
        odontologia: [],
        fisioterapia: [],
        psicologia: [],
      },
    }

    const result = await db.collection('pacientes').insertOne(nuevoPaciente)
    return NextResponse.json({ 
      message: 'Paciente creado exitosamente', 
      id: result.insertedId 
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating paciente:', error)
    return NextResponse.json({ error: 'Error al crear paciente' }, { status: 500 })
  }
}
