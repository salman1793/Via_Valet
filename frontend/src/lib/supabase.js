import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL  = 'https://rkeavnadqsdfroovosca.supabase.co'
const SUPABASE_ANON = 'sb_publishable_bGawpEc6gWgMrRc5Qp_yBg_dxkaZJVK'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON)
