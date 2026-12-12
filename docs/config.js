// Public client config. The publishable key is safe in the browser; row-level security guards every table.
export const CONFIG = {
  supabaseUrl: "https://lfjewrxenlsvwoovjplx.supabase.co",
  supabaseKey: "sb_publishable_R18XotUr0N5TlZtPqFf76Q_WKl-KIip",
  vapidPublic: "BI_B2Hi8OFKctvAipMInUxAy1kQLkaJVsDwUMTgF2TCAY-C2OYILM6C5RVAlnxibibYWwLg-LHhH2ynvQl1AdaM", // web push (public half; private half is in Supabase Vault)
  // Google Calendar (optional): paste a Google OAuth "Web application" client ID here to show "Connect Google Calendar"
  // in Settings. Authorized JavaScript origin: https://stervon1.github.io (and http://localhost:4800 for testing).
  googleClientId: "",
};
