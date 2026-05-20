import { NextResponse } from 'next/server'

const projects = [
  { id: '1', icon: '⊕', name: 'Cargil 2D Animation',       progress: 20, tasks: '20 / 100', dueDate: '22 May, 2026',   status: 'ON TRACK' },
  { id: '2', icon: '□', name: 'Safety Wristband Software', progress: 5,  tasks: '5 / 100',  dueDate: '17 July, 2026',  status: 'ON TRACK' },
  { id: '3', icon: '⚙', name: 'Internal Tools',            progress: 65, tasks: '65 / 100', dueDate: '07 May, 2026',   status: 'AT RISK'  },
  { id: '4', icon: '◫', name: 'Marketing Outreach',        progress: 15, tasks: '15 / 100', dueDate: '30 April, 2026', status: 'AT RISK'  },
  { id: '5', icon: '👤', name: 'Client Portal',             progress: 80, tasks: '80 / 100', dueDate: '26 April, 2026', status: 'OVERDUE'  },
]

export async function GET() {
  return NextResponse.json({ projects })
}
