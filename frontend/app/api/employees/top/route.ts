import { NextResponse } from 'next/server'

const employees = [
  { id: '1', rank: '01', name: 'Ajay Chaturvedi',  tasks: '15 / 18 Tasks', completionPct: 83.3,  trend: [4,6,5,8,7,9,8]  },
  { id: '2', rank: '02', name: 'Abhilash Kundu',   tasks: '11 / 12 Tasks', completionPct: 91.67, trend: [5,7,6,9,8,10,9]  },
  { id: '3', rank: '03', name: 'Abhishek Kundu',   tasks: '5 / 8 Tasks',   completionPct: 62.5,  trend: [6,5,7,5,8,6,7]  },
  { id: '4', rank: '04', name: 'Shreyash',         tasks: '8 / 9 Tasks',   completionPct: 83.3,  trend: [5,6,7,6,8,7,9]  },
]

export async function GET() {
  return NextResponse.json({ employees })
}
