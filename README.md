[![Open in Codespaces](https://classroom.github.com/assets/launch-codespace-2972f46106e565e64193e422d61a12cf1da4916b45550586e14ef0a7c637dd04.svg)](https://classroom.github.com/open-in-codespaces?assignment_repo_id=20002646)

**Frontend Setup**
pnpm build
pnpm start -p 3000
ngrok http 3000

pnpm dlx shadcn@latest add button card input


**Backend Setup**
Go to the main folder (Scanergy), and create a file called .env
Copy the Supabase API keys from the Backend Discord channel (pinned) and paste them into the new .env file (starts with "NEXT_PUBLIC_SUPABASE_URL=https://...")
then:

pnpm install 
pnpm build 
pnpm supabase start (to check if supabase connection is working) 
pnpm dev

pnpm supabase db push   // setup for once we finish the db schema
pnpm run seed   // run if initial data if needed for project
