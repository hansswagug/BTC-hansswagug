import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://jxatytuqcjujommrpijx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_f_AoNHO_iC9Tu_UmpyaTng_DV7jxxB-';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);