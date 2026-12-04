import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://sybufxqhoofwrhkfcxzk.supabase.co";
const supabaseKey = "sb_publishable_Sw2_nc5ma1dlndRiPK30-w_OY0FEnd9";

export const supabase = createClient(supabaseUrl, supabaseKey);