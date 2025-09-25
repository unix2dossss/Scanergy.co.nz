// import { createServerClient } from '@supabase/ssr'
// import { SupabaseClient } from '@supabase/supabase-js';
// import { NextRequest, NextResponse } from 'next/server'

// export async function middleware(request: NextRequest) {

//   // Create a response early
//   const response = NextResponse.next({
//     request: {
//       headers: request.headers,
//     },
//   })

//   const supabase = createServerClient(
//     process.env.NEXT_PUBLIC_SUPABASE_URL!,
//     process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
//     {
//       cookies: {
//         get(name: string) {
//           const cookie = request.cookies.get(name)?.value;
//           return cookie;
//         },
//         set(name: string, value: string, options: any) {
//           response.cookies.set(name, value, options)
//         },
//         remove(name: string, options: any) {
//           response.cookies.set(name, '', options)
//         },
//       },
//     }
//   )
// }