const jwt = require('jsonwebtoken');

exports.authenticate = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch { res.status(401).json({ error: 'Invalid or expired token' }); }
};

exports.isAdmin = async (req, res, next) => {
  try {
    const { supabase } = require('../config/supabase');
    const { data: user } = await supabase.from('users').select('is_admin').eq('id', req.user.id).single();
    if (!user?.is_admin) return res.status(403).json({ error: 'Admin access required' });
    next();
  } catch { res.status(403).json({ error: 'Unauthorized' }); }
};

exports.isSeller = async (req, res, next) => {
  try {
    const { supabase } = require('../config/supabase');
    try {
      const { data: user, error } = await supabase.from('users').select('is_admin,is_seller').eq('id', req.user.id).single();
      if (error) throw error;
      if (!(user?.is_admin || user?.is_seller)) return res.status(403).json({ error: 'Seller access required' });
    } catch (err) {
      // Backward-compat if the migration wasn't applied yet (missing is_seller column).
      if (err?.code !== '42703') throw err;
      const { data: user } = await supabase.from('users').select('is_admin').eq('id', req.user.id).single();
      if (!user?.is_admin) return res.status(403).json({ error: 'Seller access required' });
    }
    next();
  } catch { res.status(403).json({ error: 'Unauthorized' }); }
};
