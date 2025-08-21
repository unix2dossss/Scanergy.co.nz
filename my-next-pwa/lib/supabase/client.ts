import { createClient } from '@/lib/supabase/server';
import { createBrowserClient } from '@supabase/ssr'

export const supabase = createClient();

export default async function Instruments() {
  const supabase = await createClient();
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}