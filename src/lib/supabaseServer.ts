import "server-only";
import { createServerClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const supabaseServer = createServerClient(supabaseUrl, supabaseKey, {
  cookies: {
    getAll: () => [],
    setAll: () => {},
  },
});
