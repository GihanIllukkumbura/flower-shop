exports.errorHandler = (err, req, res, next) => {
  const message = err?.message || 'Internal Server Error';

  // Common Supabase/Postgres errors -> more actionable messages for local dev.
  if (typeof message === 'string' && message.toLowerCase().includes('row-level security')) {
    console.error(err);
    return res.status(403).json({
      error: 'Blocked by Supabase Row Level Security (RLS). Add SUPABASE_SERVICE_KEY to backend/.env (server-only) or create proper RLS policies for this table.',
      status: 403,
    });
  }

  console.error(err?.stack || err);
  res.status(err.status || 500).json({ error: message, status: err.status || 500 });
};
