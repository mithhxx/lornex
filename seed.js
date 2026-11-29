const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/product');

dotenv.config();

const products = [
  {
    name: "ChronoX Pro AMOLED Smart Watch",
    price: 4999,
    description: "1.96-inch Always-On AMOLED display, Bluetooth calling, SpO2 & heart rate tracking with 10-day battery life.",
    image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80",
    category: "Smart Watches",
    stock: 20,
  },
  {
    name: "Apex Ultra Titanium GPS Watch",
    price: 8499,
    description: "Rugged titanium case, dual-band GPS, 100m water resistance, and 100+ sports modes.",
    image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80",
    category: "Smart Watches",
    stock: 15,
  },
  {
    name: "SonicPulse ANC Wireless Headphones",
    price: 6999,
    description: "Hybrid Active Noise Cancellation, 40mm dynamic drivers, spatial audio, and 50-hour playtime.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    category: "Audio",
    stock: 25,
  },
  {
    name: "AeroPods Pro True Wireless Earbuds",
    price: 2799,
    description: "Low-latency gaming mode, quad-mic ENC for crystal-clear calls, and fast USB-C wireless charging.",
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80",
    category: "Audio",
    stock: 30,
  },
  {
    name: "BassCore 360 Bluetooth Speaker",
    price: 3499,
    description: "30W stereo surround sound, IPX7 waterproof build, RGB beat lights, and 24-hour battery backup.",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80",
    category: "Audio",
    stock: 18,
  },
  {
    name: "AeroView 4K Mini Camera Drone",
    price: 18999,
    description: "3-axis gimbal 4K HDR camera, GPS auto-return, obstacle avoidance, and 32-minute flight time.",
    image: "https://images.unsplash.com/photo-1507582020474-9a35b7d455d9?auto=format&fit=crop&w=800&q=80",
    category: "Gadgets",
    stock: 10,
  },
  {
    name: "Lumina 4K Action Camera Pro",
    price: 11499,
    description: "4K 60fps ultra-wide recording, HyperSmooth stabilization, dual screens, and waterproof casing.",
    image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80",
    category: "Gadgets",
    stock: 12,
  },
  {
    name: "KeyForge RGB Mechanical Keyboard",
    price: 4299,
    description: "Hot-swappable tactile switches, wireless 2.4GHz + Bluetooth connectivity, and per-key RGB backlight.",
    image: "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80",
    category: "Accessories",
    stock: 22,
  },
  {
    name: "VoltMax 20000mAh GaN Power Bank",
    price: 2499,
    description: "65W PD fast charging for laptops and smartphones, smart LED percentage display, compact metal body.",
    image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80",
    category: "Accessories",
    stock: 35,
  },
  {
    name: "HyperGlide Wireless Gaming Mouse",
    price: 1999,
    description: "Ultra-lightweight 58g ergonomic shell, 26,000 DPI optical sensor, and 80-hour battery life.",
    image: "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=800&q=80",
    category: "Accessories",
    stock: 28,
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log("Database Seeded Successfully!");
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedDB();