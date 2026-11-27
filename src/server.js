require('dotenv').config();
const app = require('./app');
const { supabase, mapSupabaseError } = require('./config/supabase');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    const { error } = await supabase.from('departments').select('id').limit(1);
    if (error) {
      const mapped = mapSupabaseError(error);
      throw mapped || error;
    }

    console.log('Supabase connection established');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    console.error(
      'Check SUPABASE_URL / SUPABASE_SECRET_KEY and that you ran database/supabase_schema.sql in the Supabase SQL Editor.'
    );
    process.exit(1);
  }
}

start();
