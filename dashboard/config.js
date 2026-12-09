// The dashboard reads the Supabase project directly, from the browser, with the public anon
// key. Row level security decides what is visible: nothing is readable without an admin
// session, and the admin list itself lives in the database, not here.
window.SVPDF_CONFIG = {
  mode: 'supabase',
  url: 'https://zahkpznligyopvtuchiv.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InphaGtwem5saWd5b3B2dHVjaGl2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4MjA0MTIsImV4cCI6MjExMjM5NjQxMn0.RdkFgzScwsLPJp-d8HA3D60snMPFiw0OFXRfRDLLWHc',
};
