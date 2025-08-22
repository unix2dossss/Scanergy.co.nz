import createClient from '@/lib/supabase/client';

const supabase = createClient();

// export const handleSignOut = async () => {
//   const { error } = await supabase.auth.signOut();

//   if (error) {
//     console.error('Error signing out:', error);
//     return;
//   }

//   // Redirect to login page after sign out
//   window.location.href = '/home.html';
// };
