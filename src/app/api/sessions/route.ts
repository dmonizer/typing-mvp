import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const sessionsPath = path.join(process.cwd(), 'src/data/sessions.json');

export async function POST(request: Request) {
  try {
    const sessionData = await request.json();

    // Initialize sessions array if file doesn't exist
    let sessions = [];
    if (fs.existsSync(sessionsPath)) {
      const data = fs.readFileSync(sessionsPath, 'utf-8');
      sessions = JSON.parse(data);
    }

    sessions.push(sessionData);
    fs.writeFileSync(sessionsPath, JSON.stringify(sessions, null, 2));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving session:', error);
    return NextResponse.json({ error: 'Failed to save session' }, { status: 500 });
  }
}