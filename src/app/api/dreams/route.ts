import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const SUPPORTED = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

export async function GET() {
  try {
    const dir = path.join(process.cwd(), 'public', 'quadro-dos-sonhos');
    if (!fs.existsSync(dir)) {
      return NextResponse.json({ images: [] });
    }

    const files = fs.readdirSync(dir)
      .filter((f) => SUPPORTED.includes(path.extname(f).toLowerCase()))
      .sort()
      .map((f) => `/quadro-dos-sonhos/${f}`);

    return NextResponse.json({ images: files });
  } catch {
    return NextResponse.json({ images: [] });
  }
}
