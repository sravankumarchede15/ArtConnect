const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Course = require('../models/Course');
const Product = require('../models/Product');
const Artwork = require('../models/Artwork');

async function seedDatabase() {
  try {
    // Check if courses are already seeded to prevent duplicate seeding
    const courseCount = await Course.countDocuments();
    if (courseCount > 0) {
      console.log('✓ Database already seeded.');
      return;
    }

    console.log('→ Seeding database with mock data...');

    // 1. Create or Find Artist/User accounts
    const defaultPasswordHash = await bcrypt.hash('Password@123', 10);

    const artists = [
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f9001'),
        name: 'Priya Sharma',
        email: 'priya@artconnect.com',
        password: defaultPasswordHash,
        role: 'artist',
        bio: 'Watercolor specialist and instructor.',
        avatar: 'https://i.pravatar.cc/150?img=7',
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f9002'),
        name: 'Rahul Verma',
        email: 'rahul@artconnect.com',
        password: defaultPasswordHash,
        role: 'artist',
        bio: 'Portrait artist and sketching tutor.',
        avatar: 'https://i.pravatar.cc/150?img=8',
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f9003'),
        name: 'Kavya Reddy',
        email: 'kavya@artconnect.com',
        password: defaultPasswordHash,
        role: 'artist',
        bio: 'Landscape painter and illustrator.',
        avatar: 'https://i.pravatar.cc/150?img=1',
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f9004'),
        name: 'Sneha Iyer',
        email: 'sneha@artconnect.com',
        password: defaultPasswordHash,
        role: 'artist',
        bio: 'Abstract artist specializing in acrylics.',
        avatar: 'https://i.pravatar.cc/150?img=3',
        isActive: true,
      },
    ];

    for (const artist of artists) {
      await User.findByIdAndUpdate(artist._id, artist, { upsert: true, new: true });
    }
    console.log('✓ Seeded/Updated artists');

    // 2. Seed Courses
    const coursesToSeed = [
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f0001'),
        title: 'Complete Watercolor Painting Masterclass',
        description: 'Learn watercolor from scratch. Master blending, wash, and composition techniques.',
        instructor: '60d5ec4f0f1b2c3d4e5f9001',
        thumbnail: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&q=80',
        price: 1299,
        isFree: false,
        level: 'Beginner',
        category: 'Watercolor',
        duration: '12 hours',
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f0002'),
        title: 'Portrait Sketching for Beginners',
        description: 'Master proportions, values, and facial features to sketch lifelike portraits.',
        instructor: '60d5ec4f0f1b2c3d4e5f9002',
        thumbnail: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800&q=80',
        price: 899,
        isFree: false,
        level: 'Beginner',
        category: 'Sketching',
        duration: '8 hours',
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f0003'),
        title: 'Digital Illustration with Procreate',
        description: 'Design amazing digital artworks, illustrations, and characters on Procreate.',
        instructor: '60d5ec4f0f1b2c3d4e5f9001',
        thumbnail: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800&q=80',
        price: 1499,
        isFree: false,
        level: 'Intermediate',
        category: 'Digital Art',
        duration: '15 hours',
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f0004'),
        title: 'Oil Painting Techniques',
        description: 'Deep dive into oil paint layering, medium usage, and color values.',
        instructor: '60d5ec4f0f1b2c3d4e5f9001',
        thumbnail: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&q=80',
        price: 1699,
        isFree: false,
        level: 'Advanced',
        category: 'Oil Painting',
        duration: '18 hours',
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f0005'),
        title: 'Character Design for Animation',
        description: 'Create animation-ready character sheets, express gestures, and define unique personalities.',
        instructor: '60d5ec4f0f1b2c3d4e5f9001',
        thumbnail: 'https://images.unsplash.com/photo-1609743522653-52354461eb27?w=800&q=80',
        price: 1799,
        isFree: false,
        level: 'Intermediate',
        category: 'Character Design',
        duration: '20 hours',
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f0006'),
        title: 'Acrylic Painting Fundamentals',
        description: 'Learn rapid painting techniques with acrylics, layering, and composition tips.',
        instructor: '60d5ec4f0f1b2c3d4e5f9002',
        thumbnail: 'https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=800&q=80',
        price: 999,
        isFree: false,
        level: 'Beginner',
        category: 'Acrylic',
        duration: '10 hours',
        isActive: true,
      },
    ];

    for (const course of coursesToSeed) {
      await Course.findByIdAndUpdate(course._id, course, { upsert: true, new: true });
    }
    console.log('✓ Seeded courses');

    // 3. Seed Products
    const productsToSeed = [
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f1001'),
        name: 'Professional Watercolor Paint Set - 36 Colors',
        description: 'Vibrant, rich, and highly pigmented professional watercolor set.',
        price: 1899,
        images: ['https://images.unsplash.com/photo-1615991662167-e8fb7450e050?w=800&q=80'],
        seller: '60d5ec4f0f1b2c3d4e5f9001',
        category: 'Watercolor',
        stock: 45,
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f1002'),
        name: 'Premium Sketching Pencils Set (12 pieces)',
        description: 'Complete range of graphite grading from 2H to 8B for artists.',
        price: 599,
        images: ['https://images.unsplash.com/photo-1589285551294-e9a0eb7e6d80?w=800&q=80'],
        seller: '60d5ec4f0f1b2c3d4e5f9002',
        category: 'Pencils',
        stock: 120,
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f1003'),
        name: 'A4 Sketchbook - 200 GSM (100 Sheets)',
        description: 'Acid-free heavy weight paper ideal for sketches and light washes.',
        price: 449,
        images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80'],
        seller: '60d5ec4f0f1b2c3d4e5f9002',
        category: 'Sketchbooks',
        stock: 78,
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f1004'),
        name: 'Oil Paint Set - 24 Colors Professional Grade',
        description: 'Slow-drying oil paints with outstanding coverage and color density.',
        price: 2499,
        images: ['https://images.unsplash.com/photo-1582747652722-615f22d95e5c?w=800&q=80'],
        seller: '60d5ec4f0f1b2c3d4e5f9001',
        category: 'Oil Paint',
        stock: 32,
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f1005'),
        name: 'Artist Brush Set - Synthetic & Natural Hair (15 pcs)',
        description: 'Includes fine detail round brushes, flat wash brushes, and fan brushes.',
        price: 1299,
        images: ['https://images.unsplash.com/photo-1565538420870-da08ff96a207?w=800&q=80'],
        seller: '60d5ec4f0f1b2c3d4e5f9001',
        category: 'Brushes',
        stock: 67,
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f1006'),
        name: 'Acrylic Paint Set - 48 Colors with Canvas',
        description: 'Vivid acrylic paint tubes accompanied by high quality stretched canvas.',
        price: 1799,
        images: ['https://images.unsplash.com/photo-1618172193622-ae2d025f4032?w=800&q=80'],
        seller: '60d5ec4f0f1b2c3d4e5f9002',
        category: 'Acrylic',
        stock: 54,
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f1007'),
        name: 'Colored Pencils Professional Set - 72 Colors',
        description: 'Soft wax core colored pencils for blending, shading, and layering.',
        price: 2199,
        images: ['https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=800&q=80'],
        seller: '60d5ec4f0f1b2c3d4e5f9002',
        category: 'Colored Pencils',
        stock: 89,
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f1008'),
        name: 'Easel Stand - Adjustable Wooden Artist Stand',
        description: 'Sturdy adjustable beechwood easel stand for drawing and canvas painting.',
        price: 3499,
        images: ['https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=800&q=80'],
        seller: '60d5ec4f0f1b2c3d4e5f9001',
        category: 'Easel',
        stock: 23,
        isActive: true,
      },
    ];

    for (const product of productsToSeed) {
      await Product.findByIdAndUpdate(product._id, product, { upsert: true, new: true });
    }
    console.log('✓ Seeded products');

    // 4. Seed Artworks
    const artworksToSeed = [
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f2001'),
        title: 'Sunset Dreams',
        description: 'A beautiful watercolor painting depicting dreams of a warm sunset.',
        imageUrl: 'https://images.unsplash.com/photo-1579762715118-a6f1d4b934f1?w=800&q=80',
        artist: '60d5ec4f0f1b2c3d4e5f9003',
        style: 'Landscape',
        medium: 'Watercolor',
        tags: ['watercolor', 'landscape', 'sunset'],
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f2002'),
        title: 'Urban Sketches',
        description: 'Fine details of historical architectures in urban settings.',
        imageUrl: 'https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=800&q=80',
        artist: '60d5ec4f0f1b2c3d4e5f9002',
        style: 'Architecture',
        medium: 'Charcoal',
        tags: ['sketch', 'urban', 'architecture'],
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f2003'),
        title: 'Abstract Emotions',
        description: 'Vivid acrylic expressions representing flow and human emotions.',
        imageUrl: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800&q=80',
        artist: '60d5ec4f0f1b2c3d4e5f9004',
        style: 'Abstract',
        medium: 'Acrylic',
        tags: ['abstract', 'acrylic', 'modern'],
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('60d5ec4f0f1b2c3d4e5f2004'),
        title: 'Portrait Study',
        description: 'Realistic charcoal render examining light and shadow on facial structures.',
        imageUrl: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800&q=80',
        artist: '60d5ec4f0f1b2c3d4e5f9002',
        style: 'Portrait',
        medium: 'Charcoal',
        tags: ['portrait', 'charcoal', 'realism'],
        isActive: true,
      },
    ];

    for (const artwork of artworksToSeed) {
      await Artwork.findByIdAndUpdate(artwork._id, artwork, { upsert: true, new: true });
    }
    console.log('✓ Seeded artworks');
    console.log('✓ Seeding complete!');
  } catch (err) {
    console.error('✗ Seeding failed:', err.message);
  }
}

module.exports = seedDatabase;
