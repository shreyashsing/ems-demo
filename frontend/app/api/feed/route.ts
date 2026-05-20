import { NextResponse } from 'next/server'

const feed = [
  { id: '1', type: 'task_complete',   text: 'Task "Story Boarding 2 / 4" Completed By',       by: 'Abhishek Kundu', byColor: '#4dd9c0', time: '24 Mins Ago' },
  { id: '2', type: 'project_created', text: 'New Project "Client Portal Redesign" Created By', by: 'Admin',          byColor: '#4dd9c0', time: '2 Days Ago'  },
  { id: '3', type: 'task_progress',   text: 'Task "Backend Of Admin Portal" 50% Completed By', by: 'Yash',           byColor: '#4dd9c0', time: '3 Hrs Ago'   },
  { id: '4', type: 'employee_added',  text: 'New Employee : Binong Added By',                  by: 'Abhilash Kundu', byColor: '#4dd9c0', time: '3 Days Ago'  },
  { id: '5', type: 'document',        text: 'Task "Client Tracker" Workflow Document Completed By', by: 'Shreyash', byColor: '#4dd9c0', time: '1 Day Ago'   },
]

export async function GET() {
  return NextResponse.json({ feed })
}
