import { createBrowserClient } from '@supabase/ssr'

export const supabase = createClient();

export default async function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
// export async function getUser() {
//   const { auth } = createClient();
//   const user = (await auth.getUser()).data.user;

//   return user;
// }