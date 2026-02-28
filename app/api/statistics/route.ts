import { statistics } from '@/lib/db';

export async function GET() {
  return Response.json(statistics);
}
