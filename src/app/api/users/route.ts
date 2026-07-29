import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const usersPath = path.join(process.cwd(), 'src/data/users.json');

export async function POST(request: Request) {
  try {
    const userData = await request.json();

    // Initialize users array if file doesn't exist
    let users = [];
    if (fs.existsSync(usersPath)) {
      const data = fs.readFileSync(usersPath, 'utf-8');
      users = JSON.parse(data);
    }

    users.push(userData);
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving user:', error);
    return NextResponse.json({ error: 'Failed to save user' }, { status: 500 });
  }
}