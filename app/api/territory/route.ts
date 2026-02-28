import { territories } from '@/lib/db';

export async function GET() {
  return Response.json(territories);
}
