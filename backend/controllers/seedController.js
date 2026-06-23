const User = require('../models/User');
const Product = require('../models/Product');
const { hashPassword, generateId } = require('../utils/helpers');

exports.seed = async (req, res, next) => {
  try {
    if (process.env.SEED_ENABLED !== 'true') {
      return res.status(403).json({ error: 'Seed is disabled. Set SEED_ENABLED=true in .env' });
    }

    const { supabase, supabaseAdmin } = require('../config/supabase');
    const hasServiceKey = !!process.env.SUPABASE_SERVICE_KEY;
    const db = hasServiceKey ? supabaseAdmin : supabase;

    // Check if already seeded
    const existingUsers = await User.listAll();
    const existingProducts = await Product.findAll();
    if (existingUsers.length > 3 && existingProducts.length > 0) {
      return res.json({ message: 'Already seeded', users: existingUsers.length, products: existingProducts.length });
    }

    // If users exist but no products, still create products
    let admin = existingUsers.find(u => u.is_admin);
    let seller = existingUsers.find(u => u.email === 'seller@bookmybloom.com');
    let demoUser = existingUsers.find(u => u.email === 'customer@bookmybloom.com');

    const passwordHash = await hashPassword('password123');

    // Create admin if not exists
    if (!admin) {
      const { data: newAdmin, error: adminError } = await db.from('users').insert([{
        id: generateId(), email: 'admin@bookmybloom.com', password_hash: passwordHash,
        name: 'Admin', phone: '+94712345678', is_admin: true
      }]).select().single();
      if (adminError && adminError.code !== '23505') throw adminError;
      admin = newAdmin || existingUsers.find(u => u.email === 'admin@bookmybloom.com');
    }

    // Create seller if not exists
    if (!seller) {
      const { data: newSeller, error: sellerError } = await db.from('users').insert([{
        id: generateId(), email: 'seller@bookmybloom.com', password_hash: passwordHash,
        name: 'Flower Shop', phone: '+94712345679', is_admin: false
      }]).select().single();
      if (sellerError && sellerError.code !== '23505') throw sellerError;
      seller = newSeller || existingUsers.find(u => u.email === 'seller@bookmybloom.com');
    }

    // Create demo user if not exists
    if (!demoUser) {
      const { data: newDemo, error: demoError } = await db.from('users').insert([{
        id: generateId(), email: 'customer@bookmybloom.com', password_hash: passwordHash,
        name: 'Demo Customer', phone: '+94712345680', is_admin: false
      }]).select().single();
      if (demoError && demoError.code !== '23505') throw demoError;
      demoUser = newDemo || existingUsers.find(u => u.email === 'customer@bookmybloom.com');
    }

    // Create sample products (without seller_id since column may not exist yet)
    const sampleProducts = [
      { id: generateId(), name: 'Rose Romance Bouquet', description: 'A stunning bouquet of 24 premium red roses, perfect for expressing love and affection.', category: 'love', occasion: 'valentine', price: 4500, discount_price: 3999, stock_quantity: 25, image_url: 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=600', size: 'Medium', flower_types: 'Red Roses, Eucalyptus' },
      { id: generateId(), name: 'Wedding White Elegance', description: 'Elegant white floral arrangement featuring lilies, roses, and baby breath.', category: 'wedding', occasion: 'wedding', price: 15000, stock_quantity: 10, image_url: 'https://images.pexels.com/photos/2259063/pexels-photo-2259063.jpeg?auto=compress&cs=tinysrgb&w=600', size: 'Large', flower_types: 'White Lilies, Roses, Baby Breath' },
      { id: generateId(), name: 'Sunshine Delight', description: 'Bright and cheerful arrangement of sunflowers and yellow daisies.', category: 'birthday', occasion: 'birthday', price: 3500, stock_quantity: 30, image_url: 'https://images.pexels.com/photos/1666003/pexels-photo-1666003.jpeg?auto=compress&cs=tinysrgb&w=600', size: 'Medium', flower_types: 'Sunflowers, Yellow Daisies' },
      { id: generateId(), name: 'Sympathy Serenity', description: 'Peaceful white and soft pink arrangement to express condolences.', category: 'sympathy', occasion: 'funeral', price: 5000, stock_quantity: 15, image_url: 'https://images.pexels.com/photos/2072149/pexels-photo-2072149.jpeg?auto=compress&cs=tinysrgb&w=600', size: 'Large', flower_types: 'White Chrysanthemums, Pink Carnations' },
      { id: generateId(), name: 'Anniversary Bliss', description: 'Romantic mix of pink and red roses with seasonal foliage.', category: 'anniversary', occasion: 'anniversary', price: 5500, discount_price: 4800, stock_quantity: 20, image_url: 'https://images.pexels.com/photos/1046994/pexels-photo-1046994.jpeg?auto=compress&cs=tinysrgb&w=600', size: 'Large', flower_types: 'Pink Roses, Red Roses, Seasonal Greens' },
      { id: generateId(), name: 'Graduation Glory', description: 'Vibrant mixed bouquet to celebrate academic achievements.', category: 'graduation', occasion: 'graduation', price: 3200, stock_quantity: 35, image_url: 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=600', size: 'Medium', flower_types: 'Gerberas, Solidago, Ribbon' },
    ];

    if (existingProducts.length === 0) {
      const { error: productError } = await db.from('products').insert(sampleProducts);
      if (productError) {
        if (productError.code === '23505') {
          // already exists, ignore
        } else if (productError.code === '42501') {
          // RLS violation - need service key or disable RLS
          throw productError;
        } else {
          throw productError;
        }
      }
    }

    // After creating, try to set is_seller via the service key or note about migration
    let migrationNote = '';
    if (!hasServiceKey) {
      migrationNote = 'IMPORTANT: Row Level Security (RLS) is blocking data insertion. To fix this: 1) Go to Supabase Dashboard > Authentication > Providers > Email, disable "Confirm email" if enabled. 2) Go to Table Editor > products table > Settings (gear icon) > Toggle "Enable RLS" OFF. 3) Or add SUPABASE_SERVICE_KEY to .env. Also run migration.sql in SQL Editor to add missing columns.';
    } else {
      try {
        await supabaseAdmin.from('users').update({ is_seller: true, seller_approval_status: 'approved' }).eq('id', seller.id);
      } catch (e) {
        migrationNote = 'Could not set is_seller automatically. Run: ALTER TABLE users ADD COLUMN IF NOT EXISTS is_seller BOOLEAN DEFAULT false;';
      }
    }

    res.json({
      message: 'Seed data created successfully!',
      accounts: [
        { role: 'Admin', email: 'admin@bookmybloom.com', password: 'password123' },
        { role: 'Seller', email: 'seller@bookmybloom.com', password: 'password123' },
        { role: 'Customer', email: 'customer@bookmybloom.com', password: 'password123' }
      ],
      productsCreated: existingProducts.length > 0 ? existingProducts.length : sampleProducts.length,
      note: migrationNote || undefined
    });
  } catch (error) { next(error); }
};
