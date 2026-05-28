"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const env_1 = require("./config/env");
const slugify_1 = require("./utils/slugify");
// Import models
const User_1 = __importDefault(require("./models/User"));
const Category_1 = __importDefault(require("./models/Category"));
const Product_1 = __importDefault(require("./models/Product"));
const Coupon_1 = __importDefault(require("./models/Coupon"));
const UNSPLASH_IMAGES = {
    // Categories
    1: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600&auto=format&fit=crop&q=80', // Electronics
    2: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&auto=format&fit=crop&q=80', // Fashion
    3: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&auto=format&fit=crop&q=80', // Home & Living
    4: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&auto=format&fit=crop&q=80', // Books
    5: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80', // Sports
    6: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&auto=format&fit=crop&q=80', // Beauty
    7: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&auto=format&fit=crop&q=80', // Food
    8: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=600&auto=format&fit=crop&q=80', // Toys
    // Products
    100: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80', // Headphones 1
    101: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&auto=format&fit=crop&q=80', // Headphones 2
    102: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80', // Watch 1
    103: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&auto=format&fit=crop&q=80', // Watch 2
    104: 'https://images.unsplash.com/photo-1622445262465-2481c4574875?w=600&auto=format&fit=crop&q=80', // Charger
    105: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&auto=format&fit=crop&q=80', // Speaker
    110: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop&q=80', // Chinos
    111: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&auto=format&fit=crop&q=80', // Floral Dress
    112: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80', // Sneakers
    113: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop&q=80', // Sunglasses
    114: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80', // Linen Shirt
    120: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80', // Bottle
    121: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=600&auto=format&fit=crop&q=80', // Pan
    122: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600&auto=format&fit=crop&q=80', // Soy Candle
    123: 'https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?w=600&auto=format&fit=crop&q=80', // Macrame
    124: 'https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?w=600&auto=format&fit=crop&q=80', // Lap Desk
    130: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600&auto=format&fit=crop&q=80', // Clean Code
    131: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&auto=format&fit=crop&q=80', // Midnight Library
    132: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&auto=format&fit=crop&q=80', // Atomic Habits
    133: 'https://images.unsplash.com/photo-1592492159418-09f31330c6cd?w=600&auto=format&fit=crop&q=80', // Psychology of Money
    140: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&auto=format&fit=crop&q=80', // Yoga Mat 1
    141: 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=600&auto=format&fit=crop&q=80', // Yoga Mat 2
    142: 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=600&auto=format&fit=crop&q=80', // Dumbbell
    143: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80', // Resistance Bands
    144: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600&auto=format&fit=crop&q=80', // Armband
    150: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80', // Vitamin C Serum
    151: 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=600&auto=format&fit=crop&q=80', // Hair Mask
    152: 'https://images.unsplash.com/photo-1608248597481-496100c80836?w=600&auto=format&fit=crop&q=80', // Moisturizer
    153: 'https://images.unsplash.com/photo-1617897903246-719242758050?w=600&auto=format&fit=crop&q=80', // Lip Balm
    160: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80', // Arabica Beans
    161: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600&auto=format&fit=crop&q=80', // Green Tea
    162: 'https://images.unsplash.com/photo-1548907040-4d42b52125e0?w=600&auto=format&fit=crop&q=80', // Chocolate
    170: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=600&auto=format&fit=crop&q=80', // Strategy Board Game
    171: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=600&auto=format&fit=crop&q=80', // Puzzle Box
    172: 'https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=600&auto=format&fit=crop&q=80', // Stunt Car
};
const img = (id, w = 600, h = 600) => UNSPLASH_IMAGES[id] || `https://picsum.photos/seed/ecom${id}/${w}/${h}`;
// ──────────────────────────────────────
// Seed Data
// ──────────────────────────────────────
async function seedAdmin() {
    console.log('[SEED] Creating admin user...');
    const existing = await User_1.default.findOne({ email: 'admin@ecom.com' });
    if (existing) {
        console.log('[SEED] Admin user already exists, skipping.');
        return;
    }
    await User_1.default.create({
        name: 'Admin User',
        email: 'admin@ecom.com',
        password: 'Admin@123',
        role: 'admin',
        phone: '9999999999',
    });
    console.log('[SEED] Admin user created: admin@ecom.com / Admin@123');
}
async function seedCategories() {
    console.log('[SEED] Creating categories...');
    const existingCount = await Category_1.default.countDocuments();
    if (existingCount > 0) {
        console.log(`[SEED] ${existingCount} categories already exist, skipping.`);
        return;
    }
    const categories = [
        { name: 'Electronics', description: 'Smartphones, laptops, audio, and accessories', image: img(1) },
        { name: 'Fashion', description: 'Men & women clothing, footwear, and accessories', image: img(2) },
        { name: 'Home & Living', description: 'Kitchenware, home decor, furniture, and appliances', image: img(3) },
        { name: 'Books & Media', description: 'Fiction, non-fiction, academic, and children books', image: img(4) },
        { name: 'Sports & Fitness', description: 'Fitness equipment, outdoor gear, and sportswear', image: img(5) },
        { name: 'Beauty & Wellness', description: 'Skincare, makeup, haircare, and personal grooming', image: img(6) },
        { name: 'Food & Beverages', description: 'Gourmet snacks, coffee, tea, and organic foods', image: img(7) },
        { name: 'Toys & Games', description: 'Board games, puzzles, outdoor play, and collectibles', image: img(8) },
    ];
    const created = await Category_1.default.insertMany(categories.map((c) => ({ ...c, slug: (0, slugify_1.slugify)(c.name) })));
    console.log(`[SEED] ${created.length} categories created.`);
    return created;
}
async function seedProducts(categories) {
    console.log('[SEED] Creating products...');
    const existingCount = await Product_1.default.countDocuments();
    if (existingCount > 0) {
        console.log(`[SEED] ${existingCount} products already exist, skipping.`);
        return;
    }
    const catMap = {};
    for (const cat of categories) {
        const doc = cat;
        catMap[doc.slug] = doc._id;
    }
    const products = [
        // ═══════════════════ ELECTRONICS (4) ═══════════════════
        {
            name: 'Wireless Noise-Cancelling Headphones',
            slug: (0, slugify_1.slugify)('Wireless Noise-Cancelling Headphones'),
            shortDescription: 'Premium ANC headphones with 40h battery life and crystal-clear sound.',
            description: 'Experience studio-quality audio with premium 40mm dynamic drivers. Active noise cancellation blocks up to 95% of ambient noise. Enjoy 40 hours of playback on a single charge, with quick-charge giving 4 hours in just 10 minutes. Memory foam ear cushions wrapped in breathable protein leather provide all-day comfort. Bluetooth 5.3 ensures stable, low-latency connections with multipoint pairing.',
            price: 4999,
            compareAtPrice: 7999,
            costPrice: 2800,
            sku: 'ELEC-HP-001',
            category: catMap['electronics'],
            tags: ['headphones', 'audio', 'wireless', 'bluetooth', 'anc'],
            images: [{ url: img(100), alt: 'Wireless headphones on white background', isPrimary: true }, { url: img(101), alt: 'Headphones side view', isPrimary: false }],
            variants: [
                { name: 'Color', value: 'Matte Black', price: 4999, stock: 50, sku: 'ELEC-HP-001-BLK' },
                { name: 'Color', value: 'Silver White', price: 5299, stock: 30, sku: 'ELEC-HP-001-WHT' },
                { name: 'Color', value: 'Midnight Blue', price: 4999, stock: 25, sku: 'ELEC-HP-001-BLU' },
            ],
            stock: 105,
            isActive: true,
            isFeatured: true,
        },
        {
            name: 'Smart Fitness Watch Pro',
            slug: (0, slugify_1.slugify)('Smart Fitness Watch Pro'),
            shortDescription: 'Advanced fitness tracking with AMOLED display and 14-day battery.',
            description: 'Track your health in stunning detail with a 1.43" AMOLED always-on display. Monitor heart rate 24/7, blood oxygen (SpO2), sleep stages, stress levels, and 100+ workout modes. Built-in GPS tracks your routes without your phone. Water resistant to 5 ATM (50m). Receive calls, messages, and app notifications right on your wrist. 14-day battery life in smart mode.',
            price: 3499,
            compareAtPrice: 5999,
            costPrice: 1800,
            sku: 'ELEC-SW-002',
            category: catMap['electronics'],
            tags: ['smartwatch', 'fitness', 'wearable', 'health'],
            images: [{ url: img(102), alt: 'Smartwatch on wrist', isPrimary: true }, { url: img(103), alt: 'Smartwatch display close-up', isPrimary: false }],
            variants: [
                { name: 'Size', value: '42mm', price: 3499, stock: 40, sku: 'ELEC-SW-002-42' },
                { name: 'Size', value: '46mm', price: 3999, stock: 35, sku: 'ELEC-SW-002-46' },
            ],
            stock: 75,
            isActive: true,
            isFeatured: true,
        },
        {
            name: '65W GaN USB-C Fast Charger',
            slug: (0, slugify_1.slugify)('65W GaN USB-C Fast Charger'),
            shortDescription: 'Compact GaN charger for phones, tablets and laptops.',
            description: 'Ultra-compact 65W Gallium Nitride charger that powers everything from smartphones to laptops. Dual USB-C ports let you charge two devices simultaneously at full speed. Supports USB Power Delivery 3.0, Quick Charge 4+, and Samsung Super Fast Charging. Built-in safeguards protect against overcurrent, overheating, overvoltage, and short circuits. Worldwide voltage compatibility (100-240V). 50% smaller than traditional silicon chargers.',
            price: 1299,
            compareAtPrice: 1999,
            costPrice: 600,
            sku: 'ELEC-CH-003',
            category: catMap['electronics'],
            tags: ['charger', 'usb-c', 'gan', 'fast-charging', 'accessories'],
            images: [{ url: img(104), alt: 'GaN charger with USB-C cable', isPrimary: true }],
            variants: [],
            stock: 200,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'Portable Bluetooth Speaker 20W',
            slug: (0, slugify_1.slugify)('Portable Bluetooth Speaker 20W'),
            shortDescription: 'Powerful 20W sound with deep bass, IPX7 waterproof, 12h playback.',
            description: 'Take the party anywhere with this rugged 20W Bluetooth speaker. Dual drivers and a passive subwoofer deliver rich, room-filling sound with punchy bass. IPX7 waterproof rating means it survives rain, spills, and even full submersion. Built-in microphone for hands-free calls. Pair two speakers for true stereo sound. 12-hour battery life keeps the music going all day.',
            price: 2499,
            compareAtPrice: 3499,
            costPrice: 1200,
            sku: 'ELEC-BS-004',
            category: catMap['electronics'],
            tags: ['speaker', 'bluetooth', 'portable', 'waterproof', 'audio'],
            images: [{ url: img(105), alt: 'Portable speaker on outdoor table', isPrimary: true }],
            variants: [
                { name: 'Color', value: 'Black', price: 2499, stock: 60, sku: 'ELEC-BS-004-BLK' },
                { name: 'Color', value: 'Teal', price: 2499, stock: 45, sku: 'ELEC-BS-004-TEA' },
                { name: 'Color', value: 'Coral', price: 2599, stock: 35, sku: 'ELEC-BS-004-CRL' },
            ],
            stock: 140,
            isActive: true,
            isFeatured: false,
        },
        // ═══════════════════ FASHION (5) ═══════════════════
        {
            name: 'Slim Fit Cotton Chinos',
            slug: (0, slugify_1.slugify)('Slim Fit Cotton Chinos'),
            shortDescription: 'Premium stretch cotton chinos for smart-casual comfort.',
            description: 'Crafted from 98% breathable cotton with 2% elastane for the perfect amount of stretch. These slim-fit chinos feature a mid-rise waist, tapered leg, and clean finish. The wrinkle-resistant fabric keeps you looking sharp from desk to dinner. Machine washable for easy care. Available in versatile neutral shades that pair effortlessly with any shirt.',
            price: 1599,
            compareAtPrice: 2499,
            costPrice: 750,
            sku: 'FSHN-CH-001',
            category: catMap['fashion'],
            tags: ['chinos', 'men', 'pants', 'casual', 'cotton'],
            images: [{ url: img(110), alt: 'Beige chinos folded on white surface', isPrimary: true }],
            variants: [
                { name: 'Size', value: '30', price: 1599, stock: 25, sku: 'FSHN-CH-001-30' },
                { name: 'Size', value: '32', price: 1599, stock: 40, sku: 'FSHN-CH-001-32' },
                { name: 'Size', value: '34', price: 1599, stock: 35, sku: 'FSHN-CH-001-34' },
                { name: 'Size', value: '36', price: 1599, stock: 20, sku: 'FSHN-CH-001-36' },
            ],
            stock: 120,
            isActive: true,
            isFeatured: true,
        },
        {
            name: 'Floral Print Summer Dress',
            slug: (0, slugify_1.slugify)('Floral Print Summer Dress'),
            shortDescription: 'Flowy A-line dress with pockets, perfect for sunny days.',
            description: 'Made from a lightweight linen-viscose blend, this A-line dress drapes beautifully and keeps you cool. Features a flattering V-neckline, adjustable waist tie, and — yes — functional side pockets. Falls mid-calf and pairs effortlessly with sandals or white sneakers. The hand-drawn floral print is exclusive to our collection. Pre-washed for zero shrinkage.',
            price: 1899,
            compareAtPrice: 2999,
            costPrice: 900,
            sku: 'FSHN-DR-002',
            category: catMap['fashion'],
            tags: ['dress', 'women', 'summer', 'floral', 'linen'],
            images: [{ url: img(111), alt: 'Woman wearing floral dress in garden', isPrimary: true }],
            variants: [
                { name: 'Size', value: 'S', price: 1899, stock: 30, sku: 'FSHN-DR-002-S' },
                { name: 'Size', value: 'M', price: 1899, stock: 45, sku: 'FSHN-DR-002-M' },
                { name: 'Size', value: 'L', price: 1899, stock: 35, sku: 'FSHN-DR-002-L' },
                { name: 'Size', value: 'XL', price: 2099, stock: 20, sku: 'FSHN-DR-002-XL' },
            ],
            stock: 130,
            isActive: true,
            isFeatured: true,
        },
        {
            name: 'Classic Leather Sneakers',
            slug: (0, slugify_1.slugify)('Classic Leather Sneakers'),
            shortDescription: 'Minimalist genuine leather sneakers with memory foam insoles.',
            description: 'Timeless design meets modern comfort. These sneakers feature full-grain leather uppers that age beautifully over time. The memory foam insole molds to your foot for custom cushioning, while the durable rubber outsole provides excellent grip. Breathable cotton lining keeps feet fresh. Pairs perfectly with jeans, chinos, shorts — literally everything.',
            price: 2799,
            compareAtPrice: 3999,
            costPrice: 1400,
            sku: 'FSHN-SN-003',
            category: catMap['fashion'],
            tags: ['sneakers', 'leather', 'footwear', 'casual', 'men'],
            images: [{ url: img(112), alt: 'White leather sneakers side view', isPrimary: true }],
            variants: [
                { name: 'Size', value: 'UK 7', price: 2799, stock: 30, sku: 'FSHN-SN-003-7' },
                { name: 'Size', value: 'UK 8', price: 2799, stock: 45, sku: 'FSHN-SN-003-8' },
                { name: 'Size', value: 'UK 9', price: 2799, stock: 40, sku: 'FSHN-SN-003-9' },
                { name: 'Size', value: 'UK 10', price: 2799, stock: 25, sku: 'FSHN-SN-003-10' },
            ],
            stock: 140,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'Aviator Polarized Sunglasses',
            slug: (0, slugify_1.slugify)('Aviator Polarized Sunglasses'),
            shortDescription: 'Classic aviator style with UV400 polarized lenses.',
            description: 'Iconic aviator silhouette updated with modern polarized lenses that eliminate glare and reduce eye strain. UV400 protection blocks 100% of UVA and UVB rays. The lightweight metal alloy frame features adjustable silicone nose pads for a custom fit. Comes with a premium hard case and microfiber cleaning cloth. Suitable for driving, beach, and everyday wear.',
            price: 1199,
            compareAtPrice: 1799,
            costPrice: 500,
            sku: 'FSHN-SG-004',
            category: catMap['fashion'],
            tags: ['sunglasses', 'aviator', 'polarized', 'accessories', 'unisex'],
            images: [{ url: img(113), alt: 'Aviator sunglasses on white', isPrimary: true }],
            variants: [
                { name: 'Frame', value: 'Gold / Brown', price: 1199, stock: 50, sku: 'FSHN-SG-004-GLD' },
                { name: 'Frame', value: 'Silver / Grey', price: 1199, stock: 45, sku: 'FSHN-SG-004-SLV' },
                { name: 'Frame', value: 'Black / Grey', price: 1299, stock: 40, sku: 'FSHN-SG-004-BLK' },
            ],
            stock: 135,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'Linen Resort Shirt',
            slug: (0, slugify_1.slugify)('Linen Resort Shirt'),
            shortDescription: 'Breathable 100% linen shirt for effortless summer style.',
            description: 'Escape the heat in pure 100% French linen. This relaxed-fit resort shirt features a classic camp collar, chest pocket, and straight hem designed to be worn tucked or untucked. The natural linen fibers become softer with every wash. Perfect for beach vacations, rooftop dinners, and casual Fridays. Pairs beautifully with chinos or linen shorts.',
            price: 1749,
            compareAtPrice: 2599,
            costPrice: 800,
            sku: 'FSHN-SH-005',
            category: catMap['fashion'],
            tags: ['shirt', 'linen', 'men', 'summer', 'resort'],
            images: [{ url: img(114), alt: 'Man wearing linen shirt by the beach', isPrimary: true }],
            variants: [
                { name: 'Size', value: 'S', price: 1749, stock: 25, sku: 'FSHN-SH-005-S' },
                { name: 'Size', value: 'M', price: 1749, stock: 40, sku: 'FSHN-SH-005-M' },
                { name: 'Size', value: 'L', price: 1749, stock: 35, sku: 'FSHN-SH-005-L' },
                { name: 'Size', value: 'XL', price: 1899, stock: 20, sku: 'FSHN-SH-005-XL' },
            ],
            stock: 120,
            isActive: true,
            isFeatured: false,
        },
        // ═══════════════════ HOME & LIVING (5) ═══════════════════
        {
            name: 'Insulated Stainless Steel Water Bottle 1L',
            slug: (0, slugify_1.slugify)('Insulated Stainless Steel Water Bottle 1L'),
            shortDescription: 'Double-wall vacuum insulation keeps drinks cold 24h / hot 12h.',
            description: 'Premium 18/8 stainless steel construction with a copper-coated double-wall vacuum layer. Keeps water ice-cold for 24 hours or tea piping hot for 12. The leak-proof bamboo lid includes a stainless steel carry loop. Wide mouth fits ice cubes easily. BPA-free, phthalate-free, and odor-resistant. Powder-coated exterior provides a no-slip grip. Fits most standard cup holders.',
            price: 899,
            compareAtPrice: 1299,
            costPrice: 380,
            sku: 'HOME-BT-001',
            category: catMap['home-living'],
            tags: ['bottle', 'insulated', 'stainless-steel', 'eco-friendly', 'hydration'],
            images: [{ url: img(120), alt: 'Steel water bottle on wooden desk', isPrimary: true }],
            variants: [
                { name: 'Color', value: 'Matte Black', price: 899, stock: 60, sku: 'HOME-BT-001-BLK' },
                { name: 'Color', value: 'Ocean Blue', price: 899, stock: 50, sku: 'HOME-BT-001-BLU' },
                { name: 'Color', value: 'Rose Gold', price: 999, stock: 40, sku: 'HOME-BT-001-RSG' },
            ],
            stock: 150,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'Non-Stick Ceramic Frying Pan 28cm',
            slug: (0, slugify_1.slugify)('Non-Stick Ceramic Frying Pan 28cm'),
            shortDescription: 'Healthy cooking with toxin-free ceramic coating and even heat base.',
            description: 'Cook with confidence on a 28cm ceramic non-stick frying pan free from PFOA, PTFE, lead, and cadmium. The 4mm forged aluminum body with a magnetic stainless steel base distributes heat evenly — no hot spots. Ergonomic soft-touch bakelite handle stays cool on the stovetop. Compatible with all cooktops including induction. Oven-safe up to 200°C. Dishwasher safe for easy cleanup.',
            price: 999,
            compareAtPrice: 1599,
            costPrice: 450,
            sku: 'HOME-PN-002',
            category: catMap['home-living'],
            tags: ['cookware', 'pan', 'ceramic', 'kitchen', 'non-stick'],
            images: [{ url: img(121), alt: 'Ceramic frying pan on stove', isPrimary: true }],
            variants: [],
            stock: 90,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'Scented Soy Wax Candle Set',
            slug: (0, slugify_1.slugify)('Scented Soy Wax Candle Set'),
            shortDescription: 'Set of 3 hand-poured soy candles — Lavender, Vanilla & Sandalwood.',
            description: 'Transform any room with this trio of hand-poured 100% natural soy wax candles. Each 200g candle burns clean for 45+ hours. Lavender calms and soothes, Vanilla Bean warms and comforts, Sandalwood & Amber grounds and uplifts. Lead-free cotton wicks ensure an even, clean burn. Packaged in a beautiful gift box — perfect for housewarmings and self-care.',
            price: 699,
            compareAtPrice: 999,
            costPrice: 280,
            sku: 'HOME-CN-003',
            category: catMap['home-living'],
            tags: ['candle', 'soy-wax', 'aromatherapy', 'gift', 'home-decor'],
            images: [{ url: img(122), alt: 'Three soy candles on marble surface', isPrimary: true }],
            variants: [],
            stock: 180,
            isActive: true,
            isFeatured: true,
        },
        {
            name: 'Macrame Wall Hanging',
            slug: (0, slugify_1.slugify)('Macrame Wall Hanging'),
            shortDescription: 'Handcrafted boho wall decor — 90cm x 60cm, 100% cotton rope.',
            description: 'Add warmth and texture to your walls with this hand-knotted macrame tapestry. Each piece is crafted by skilled Indian artisans using 100% natural cotton rope on a solid wooden dowel. The intricate diamond and fringe pattern creates stunning visual interest. Measures approximately 90cm wide x 60cm long (excluding hanging cord). Lightweight and easy to hang with a single nail.',
            price: 1199,
            compareAtPrice: 1699,
            costPrice: 500,
            sku: 'HOME-MC-004',
            category: catMap['home-living'],
            tags: ['macrame', 'wall-hanging', 'boho', 'handmade', 'decor'],
            images: [{ url: img(123), alt: 'Macrame wall hanging on white wall', isPrimary: true }],
            variants: [],
            stock: 60,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'Bamboo Lap Desk for Bed & Sofa',
            slug: (0, slugify_1.slugify)('Bamboo Lap Desk for Bed & Sofa'),
            shortDescription: 'Foldable laptop table with tilting top and cup holder.',
            description: 'Work comfortably from your bed, sofa, or floor with this versatile bamboo lap desk. The sturdy 60cm x 40cm surface fits laptops up to 17 inches with room for a mouse. Five adjustable tilt angles let you find the perfect ergonomic position. Features a built-in cup holder, tablet slot, and a wrist-rest ledge. Folding legs store flat under the bed when not in use. Natural bamboo is durable, lightweight, and eco-friendly.',
            price: 1499,
            compareAtPrice: 2199,
            costPrice: 700,
            sku: 'HOME-LD-005',
            category: catMap['home-living'],
            tags: ['lap-desk', 'bamboo', 'laptop-table', 'work-from-home', 'ergonomic'],
            images: [{ url: img(124), alt: 'Bamboo lap desk with laptop', isPrimary: true }],
            variants: [],
            stock: 85,
            isActive: true,
            isFeatured: false,
        },
        // ═══════════════════ BOOKS & MEDIA (4) ═══════════════════
        {
            name: 'The Art of Clean Code',
            slug: (0, slugify_1.slugify)('The Art of Clean Code'),
            shortDescription: 'Practical guide to writing readable, maintainable software.',
            description: 'Most developers waste thousands of hours wrestling with overly complex code. This book presents a battle-tested approach to writing clean, readable, and maintainable software. From naming variables to architecting distributed systems, each chapter delivers actionable principles with real-world case studies from Google, Netflix, and Stripe. Includes 50+ code examples you can apply immediately.',
            price: 849,
            compareAtPrice: 999,
            costPrice: 380,
            sku: 'BOOK-CC-001',
            category: catMap['books-media'],
            tags: ['programming', 'coding', 'software', 'clean-code', 'computer-science'],
            images: [{ url: img(130), alt: 'Clean Code book cover on desk', isPrimary: true }],
            variants: [
                { name: 'Format', value: 'Paperback', price: 849, stock: 100, sku: 'BOOK-CC-001-PB' },
                { name: 'Format', value: 'Hardcover', price: 1299, stock: 40, sku: 'BOOK-CC-001-HC' },
            ],
            stock: 140,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'The Midnight Library',
            slug: (0, slugify_1.slugify)('The Midnight Library'),
            shortDescription: 'A life-affirming novel about choices and second chances.',
            description: 'Between life and death there is a library. When Nora Seed finds herself in the Midnight Library, she has a chance to make things right. Each book represents a different life she could have lived — a chance to undo her regrets. This internationally bestselling novel from Matt Haig explores the infinite possibilities of life and the choices that shape us. "A celebration of life\'s possibilities." — The Guardian.',
            price: 499,
            compareAtPrice: 699,
            costPrice: 200,
            sku: 'BOOK-ML-002',
            category: catMap['books-media'],
            tags: ['fiction', 'novel', 'bestseller', 'philosophical', 'contemporary'],
            images: [{ url: img(131), alt: 'The Midnight Library book cover', isPrimary: true }],
            variants: [
                { name: 'Format', value: 'Paperback', price: 499, stock: 120, sku: 'BOOK-ML-002-PB' },
                { name: 'Format', value: 'Kindle', price: 299, stock: 999, sku: 'BOOK-ML-002-KDL' },
            ],
            stock: 1119,
            isActive: true,
            isFeatured: true,
        },
        {
            name: 'Atomic Habits',
            slug: (0, slugify_1.slugify)('Atomic Habits'),
            shortDescription: 'Tiny changes, remarkable results — the #1 bestseller on habit formation.',
            description: 'James Clear distills the science of habit formation into a simple, proven framework. Learn the four laws of behavior change: make it obvious, attractive, easy, and satisfying. Packed with practical strategies like habit stacking, environment design, and the two-minute rule. Whether you want to read more, exercise regularly, or be more productive, Atomic Habits provides the blueprint for lasting transformation.',
            price: 599,
            compareAtPrice: 799,
            costPrice: 260,
            sku: 'BOOK-AH-003',
            category: catMap['books-media'],
            tags: ['self-help', 'habits', 'productivity', 'psychology', 'bestseller'],
            images: [{ url: img(132), alt: 'Atomic Habits book cover', isPrimary: true }],
            variants: [
                { name: 'Format', value: 'Paperback', price: 599, stock: 150, sku: 'BOOK-AH-003-PB' },
                { name: 'Format', value: 'Hardcover', price: 999, stock: 50, sku: 'BOOK-AH-003-HC' },
                { name: 'Format', value: 'Kindle', price: 349, stock: 999, sku: 'BOOK-AH-003-KDL' },
            ],
            stock: 1199,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'The Psychology of Money',
            slug: (0, slugify_1.slugify)('The Psychology of Money'),
            shortDescription: 'Timeless lessons on wealth, greed, and happiness.',
            description: 'Doing well with money isn\'t necessarily about what you know — it\'s about how you behave. Morgan Housel shares 19 short stories exploring the strange ways people think about money and teaches you how to make better financial decisions. Through compelling real-world examples, you\'ll learn that financial success is less about intelligence and more about behavior, discipline, and patience.',
            price: 449,
            compareAtPrice: 599,
            costPrice: 190,
            sku: 'BOOK-PM-004',
            category: catMap['books-media'],
            tags: ['finance', 'money', 'psychology', 'investing', 'personal-finance'],
            images: [{ url: img(133), alt: 'Psychology of Money book cover', isPrimary: true }],
            variants: [
                { name: 'Format', value: 'Paperback', price: 449, stock: 100, sku: 'BOOK-PM-004-PB' },
                { name: 'Format', value: 'Kindle', price: 249, stock: 999, sku: 'BOOK-PM-004-KDL' },
            ],
            stock: 1099,
            isActive: true,
            isFeatured: false,
        },
        // ═══════════════════ SPORTS & FITNESS (4) ═══════════════════
        {
            name: 'Premium Yoga Mat 6mm TPE',
            slug: (0, slugify_1.slugify)('Premium Yoga Mat 6mm TPE'),
            shortDescription: 'Eco-friendly non-slip yoga mat with alignment guide lines.',
            description: 'Made from 100% recyclable TPE material — free from PVC, latex, and toxic glues. The 6mm thickness provides optimal cushioning and joint protection without sacrificing stability. Dual-layer non-slip surface keeps you locked in place during hot yoga and HIIT. Printed alignment lines help maintain proper posture and symmetry. Includes a free carry strap and storage bag.',
            price: 1299,
            compareAtPrice: 1999,
            costPrice: 550,
            sku: 'SPRT-YM-001',
            category: catMap['sports-fitness'],
            tags: ['yoga', 'mat', 'fitness', 'eco-friendly', 'exercise'],
            images: [{ url: img(140), alt: 'Rolled yoga mat with strap', isPrimary: true }, { url: img(141), alt: 'Yoga mat unrolled showing alignment lines', isPrimary: false }],
            variants: [
                { name: 'Color', value: 'Lavender', price: 1299, stock: 45, sku: 'SPRT-YM-001-LAV' },
                { name: 'Color', value: 'Teal', price: 1299, stock: 50, sku: 'SPRT-YM-001-TEA' },
                { name: 'Color', value: 'Charcoal', price: 1299, stock: 55, sku: 'SPRT-YM-001-CHR' },
            ],
            stock: 150,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'Adjustable Dumbbell Set 2x10kg',
            slug: (0, slugify_1.slugify)('Adjustable Dumbbell Set 2x10kg'),
            shortDescription: 'Space-saving quick-change dumbbells for home workouts.',
            description: 'Replace an entire rack of weights with one intelligent set. Each dumbbell adjusts from 2.5kg to 10kg in 2.5kg increments with a smooth twist mechanism — no pins or loose plates. The contoured rubber grip handle provides comfort and control. Compact design fits in a corner or under a desk. Includes a non-slip storage tray. Perfect for curls, presses, rows, lunges, and hundreds of exercises.',
            price: 2999,
            compareAtPrice: 4999,
            costPrice: 1500,
            sku: 'SPRT-DB-002',
            category: catMap['sports-fitness'],
            tags: ['dumbbell', 'fitness', 'home-gym', 'strength', 'adjustable'],
            images: [{ url: img(142), alt: 'Adjustable dumbbell on tray', isPrimary: true }],
            variants: [],
            stock: 30,
            isActive: true,
            isFeatured: true,
        },
        {
            name: 'Resistance Bands Set (5 Levels)',
            slug: (0, slugify_1.slugify)('Resistance Bands Set 5 Levels'),
            shortDescription: 'Complete set with 5 resistance levels, door anchor & ankle straps.',
            description: 'Get a full-body workout anywhere with this comprehensive resistance band kit. Five color-coded bands range from extra-light (5-10 lbs) to extra-heavy (40-60 lbs) resistance. Includes two padded ankle straps, a door anchor, and two soft-grip handles. The included carry bag makes it perfect for travel, outdoor, and office workouts. 100% natural latex — durable and snap-resistant.',
            price: 699,
            compareAtPrice: 999,
            costPrice: 280,
            sku: 'SPRT-RB-003',
            category: catMap['sports-fitness'],
            tags: ['resistance-bands', 'fitness', 'travel', 'home-workout', 'strength'],
            images: [{ url: img(143), alt: 'Resistance bands set with accessories', isPrimary: true }],
            variants: [],
            stock: 200,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'Running Armband Phone Holder',
            slug: (0, slugify_1.slugify)('Running Armband Phone Holder'),
            shortDescription: 'Sweatproof armband fits all phones up to 6.7", with key pocket.',
            description: 'Keep your phone secure and accessible during runs with this lightweight armband. Universal design fits all smartphones up to 6.7" (iPhone Pro Max, Galaxy Ultra, OnePlus). The clear touch-sensitive window lets you control music, check pace, and answer calls without removing the phone. Sweatproof neoprene material with a soft inner lining. Hidden key pocket and reflective strip for night visibility.',
            price: 399,
            compareAtPrice: 599,
            costPrice: 160,
            sku: 'SPRT-AB-004',
            category: catMap['sports-fitness'],
            tags: ['armband', 'running', 'phone-holder', 'fitness', 'accessories'],
            images: [{ url: img(144), alt: 'Running armband with phone inserted', isPrimary: true }],
            variants: [],
            stock: 250,
            isActive: true,
            isFeatured: false,
        },
        // ═══════════════════ BEAUTY & WELLNESS (4) ═══════════════════
        {
            name: 'Vitamin C Brightening Serum 30ml',
            slug: (0, slugify_1.slugify)('Vitamin C Brightening Serum 30ml'),
            shortDescription: '20% Vitamin C + Hyaluronic Acid for radiant, even-toned skin.',
            description: 'Professional-grade brightening serum with 20% stable L-Ascorbic Acid — the most potent and researched form of Vitamin C. Fades dark spots, evens skin tone, boosts collagen production, and shields against pollution and UV damage. Infused with Hyaluronic Acid for deep hydration and Vitamin E to stabilize the formula. Dermatologist tested, fragrance-free, cruelty-free, and suitable for all skin types.',
            price: 649,
            compareAtPrice: 999,
            costPrice: 280,
            sku: 'BTY-SER-001',
            category: catMap['beauty-wellness'],
            tags: ['skincare', 'serum', 'vitamin-c', 'brightening', 'anti-aging'],
            images: [{ url: img(150), alt: 'Vitamin C serum bottle with dropper', isPrimary: true }],
            variants: [],
            stock: 200,
            isActive: true,
            isFeatured: true,
        },
        {
            name: 'Deep Repair Hair Mask 200ml',
            slug: (0, slugify_1.slugify)('Deep Repair Hair Mask 200ml'),
            shortDescription: 'Argan oil & keratin intensive treatment for damaged hair.',
            description: 'Restore life to dry, damaged, and chemically-treated hair with this intensive weekly treatment. A powerful blend of Moroccan argan oil, hydrolyzed keratin, and shea butter penetrates the hair shaft to repair damage from coloring, heat styling, and environmental stress. Use once a week: apply to damp hair, leave 10 minutes, and rinse for silky, manageable results. Silicone-free, sulfate-free, and cruelty-free.',
            price: 549,
            compareAtPrice: 799,
            costPrice: 220,
            sku: 'BTY-HM-002',
            category: catMap['beauty-wellness'],
            tags: ['haircare', 'mask', 'argan-oil', 'keratin', 'repair'],
            images: [{ url: img(151), alt: 'Hair mask jar with scoop', isPrimary: true }],
            variants: [],
            stock: 120,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'Jojoba Oil Daily Moisturizer 100ml',
            slug: (0, slugify_1.slugify)('Jojoba Oil Daily Moisturizer 100ml'),
            shortDescription: 'Lightweight, non-greasy face cream for all skin types.',
            description: 'A perfectly balanced daily moisturizer powered by cold-pressed jojoba oil — the plant oil closest to your skin\'s natural sebum. Absorbs instantly without clogging pores. Enriched with aloe vera, vitamin B5, and green tea extract to soothe, hydrate, and protect. The lightweight gel-cream texture is ideal for India\'s climate — not heavy, not greasy. Use morning and night for soft, balanced skin.',
            price: 499,
            compareAtPrice: 749,
            costPrice: 200,
            sku: 'BTY-MST-003',
            category: catMap['beauty-wellness'],
            tags: ['skincare', 'moisturizer', 'jojoba', 'daily', 'natural'],
            images: [{ url: img(152), alt: 'Moisturizer pump bottle', isPrimary: true }],
            variants: [],
            stock: 170,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'Natural Lip Balm Trio',
            slug: (0, slugify_1.slugify)('Natural Lip Balm Trio'),
            shortDescription: '3 nourishing balms — Strawberry, Mint & Coconut.',
            description: 'Say goodbye to chapped lips with this all-natural lip balm trio. Each 4.5g tube is packed with shea butter, coconut oil, beeswax, and vitamin E for intense, long-lasting hydration. Three delicious flavors: Strawberry Bliss, Fresh Mint, and Tropical Coconut. Zero petroleum jelly, parabens, or artificial colors. The slim tubes fit perfectly in your pocket, purse, or desk drawer.',
            price: 299,
            compareAtPrice: 449,
            costPrice: 110,
            sku: 'BTY-LB-004',
            category: catMap['beauty-wellness'],
            tags: ['lip-balm', 'skincare', 'natural', 'gift-set', 'hydration'],
            images: [{ url: img(153), alt: 'Three lip balm tubes', isPrimary: true }],
            variants: [],
            stock: 300,
            isActive: true,
            isFeatured: false,
        },
        // ═══════════════════ FOOD & BEVERAGES (3) ═══════════════════
        {
            name: 'Premium Arabica Coffee Beans 250g',
            slug: (0, slugify_1.slugify)('Premium Arabica Coffee Beans 250g'),
            shortDescription: 'Single-origin Chikmagalur Arabica, medium-dark roast, whole beans.',
            description: 'Experience the rich heritage of Indian coffee with 100% Arabica beans sourced directly from Chikmagalur estates at 1,300m elevation. Medium-dark roasted to highlight notes of dark chocolate, toasted nuts, and a hint of caramel. These whole beans are packed within 48 hours of roasting in a nitrogen-flushed valve bag to lock in freshness. Perfect for french press, pour-over, and espresso machines.',
            price: 599,
            compareAtPrice: 849,
            costPrice: 280,
            sku: 'FOOD-CF-001',
            category: catMap['food-beverages'],
            tags: ['coffee', 'arabica', 'specialty', 'gourmet', 'indian'],
            images: [{ url: img(160), alt: 'Coffee beans in burlap sack', isPrimary: true }],
            variants: [
                { name: 'Grind', value: 'Whole Beans', price: 599, stock: 80, sku: 'FOOD-CF-001-WB' },
                { name: 'Grind', value: 'French Press', price: 599, stock: 50, sku: 'FOOD-CF-001-FP' },
                { name: 'Grind', value: 'Espresso Fine', price: 599, stock: 50, sku: 'FOOD-CF-001-ES' },
            ],
            stock: 180,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'Organic Green Tea Collection',
            slug: (0, slugify_1.slugify)('Organic Green Tea Collection'),
            shortDescription: '12 sachets each: Jasmine, Tulsi, Mint & Himalayan Classic.',
            description: 'A curated collection of India\'s finest organic green teas. Four varieties crafted from single-estate Darjeeling and Assam leaves: Jasmine Green (floral), Tulsi Green (herbal immunity booster), Mint Green (refreshing), and Himalayan Classic (pure, vegetal notes). Each box contains 48 pyramid tea bags (12 per variety) that allow leaves to expand fully for optimal flavor. USDA Organic and India Organic certified.',
            price: 449,
            compareAtPrice: 699,
            costPrice: 200,
            sku: 'FOOD-GT-002',
            category: catMap['food-beverages'],
            tags: ['tea', 'green-tea', 'organic', 'wellness', 'gift'],
            images: [{ url: img(161), alt: 'Green tea collection box', isPrimary: true }],
            variants: [],
            stock: 160,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'Artisan Dark Chocolate Gift Box',
            slug: (0, slugify_1.slugify)('Artisan Dark Chocolate Gift Box'),
            shortDescription: '16 handcrafted chocolates — 72% single-origin dark.',
            description: 'Indulge in 16 artfully crafted dark chocolates made from single-origin Kerala cacao. The 72% dark chocolate ganaches are infused with natural flavors: sea salt caramel, orange zest, roasted almonds, and raspberry. Each piece is hand-decorated by artisan chocolatiers. Packaged in an elegant gift box with a ribbon — perfect for birthdays, anniversaries, and corporate gifting. No artificial preservatives or palm oil.',
            price: 799,
            compareAtPrice: 1199,
            costPrice: 380,
            sku: 'FOOD-CH-003',
            category: catMap['food-beverages'],
            tags: ['chocolate', 'dark-chocolate', 'gift', 'artisan', 'gourmet'],
            images: [{ url: img(162), alt: 'Chocolate gift box open showing pieces', isPrimary: true }],
            variants: [],
            stock: 100,
            isActive: true,
            isFeatured: true,
        },
        // ═══════════════════ TOYS & GAMES (3) ═══════════════════
        {
            name: 'Strategy Board Game — Empire Builder',
            slug: (0, slugify_1.slugify)('Strategy Board Game Empire Builder'),
            shortDescription: 'Build your empire! Strategic resource management for 2-4 players.',
            description: 'Command your civilization from village to empire in this award-winning strategy board game. Players manage resources, trade with opponents, construct wonders, and deploy armies across a beautifully illustrated map. Each decision shapes your legacy — will you conquer through military might or achieve a cultural victory? 60-90 minutes playtime. Ages 12+. Includes 200+ detailed pieces and a premium game board.',
            price: 1299,
            compareAtPrice: 1849,
            costPrice: 600,
            sku: 'TOYS-BG-001',
            category: catMap['toys-games'],
            tags: ['board-game', 'strategy', 'family', 'gift', 'puzzle'],
            images: [{ url: img(170), alt: 'Board game set up on table', isPrimary: true }],
            variants: [],
            stock: 80,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'Wooden Puzzle Box Collection',
            slug: (0, slugify_1.slugify)('Wooden Puzzle Box Collection'),
            shortDescription: 'Set of 3 brain-teaser wooden puzzles — classic, maze & secret box.',
            description: 'Challenge your mind with three beautifully crafted wooden puzzles. Each made from sustainably sourced sheesham wood with a smooth, polished finish. The Classic cube tests spatial reasoning. The Maze box requires sequential problem-solving. The Secret box hides a small compartment — solve to reveal. Great for coffee tables, office desks, and gift-giving. Suitable for ages 8 to 80.',
            price: 699,
            compareAtPrice: 999,
            costPrice: 300,
            sku: 'TOYS-PZ-002',
            category: catMap['toys-games'],
            tags: ['puzzle', 'wooden', 'brain-teaser', 'gift', 'educational'],
            images: [{ url: img(171), alt: 'Three wooden puzzle boxes', isPrimary: true }],
            variants: [],
            stock: 120,
            isActive: true,
            isFeatured: false,
        },
        {
            name: 'Remote Control Stunt Car',
            slug: (0, slugify_1.slugify)('Remote Control Stunt Car'),
            shortDescription: '360° flips, off-road tires, 2.4GHz remote — unstoppable fun!',
            description: 'This isn\'t your average RC car. Oversized rubber tires, a powerful motor, and a reinforced chassis let it perform 360° flips, climb over obstacles, and race across grass, gravel, and pavement. The 2.4GHz remote control has a 50m range with zero interference (race multiple cars together). Rechargeable battery gives 25 minutes of continuous play per charge. LED headlights for night driving.',
            price: 1799,
            compareAtPrice: 2499,
            costPrice: 850,
            sku: 'TOYS-RC-003',
            category: catMap['toys-games'],
            tags: ['rc-car', 'stunt', 'remote-control', 'outdoor', 'kids'],
            images: [{ url: img(172), alt: 'Stunt car mid-flip on ramp', isPrimary: true }],
            variants: [
                { name: 'Color', value: 'Red', price: 1799, stock: 40, sku: 'TOYS-RC-003-RED' },
                { name: 'Color', value: 'Blue', price: 1799, stock: 40, sku: 'TOYS-RC-003-BLU' },
                { name: 'Color', value: 'Green', price: 1799, stock: 35, sku: 'TOYS-RC-003-GRN' },
            ],
            stock: 115,
            isActive: true,
            isFeatured: true,
        },
    ];
    const created = await Product_1.default.insertMany(products);
    console.log(`[SEED] ${created.length} products created.`);
}
async function seedCoupons() {
    console.log('[SEED] Creating coupons...');
    const existingCount = await Coupon_1.default.countDocuments();
    if (existingCount > 0) {
        console.log(`[SEED] ${existingCount} coupons already exist, skipping.`);
        return;
    }
    const coupons = [
        {
            code: 'WELCOME20',
            description: '20% off on your first order',
            type: 'percentage',
            value: 20,
            minOrderAmount: 999,
            maxDiscount: 1000,
            usageLimit: 100,
            usedCount: 0,
            isActive: true,
            expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
        },
        {
            code: 'FLAT500',
            description: 'Flat ₹500 off on orders above ₹2,999',
            type: 'fixed',
            value: 500,
            minOrderAmount: 2999,
            maxDiscount: 0,
            usageLimit: 50,
            usedCount: 0,
            isActive: true,
            expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
        },
        {
            code: 'FREESHIP',
            description: 'Free shipping on all orders',
            type: 'fixed',
            value: 0, // special case handled by validate endpoint
            minOrderAmount: 0,
            maxDiscount: 0,
            usageLimit: 200,
            usedCount: 0,
            isActive: true,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        },
        {
            code: 'MEGA30',
            description: '30% off mega sale — minimum order ₹4,999',
            type: 'percentage',
            value: 30,
            minOrderAmount: 4999,
            maxDiscount: 2500,
            usageLimit: 25,
            usedCount: 0,
            isActive: true,
            expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days
        },
        {
            code: 'SAVE10',
            description: '10% off on orders above ₹500',
            type: 'percentage',
            value: 10,
            minOrderAmount: 500,
            maxDiscount: 500,
            usageLimit: 200,
            usedCount: 0,
            isActive: true,
            expiresAt: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000), // 120 days
        },
        {
            code: 'DIWALI25',
            description: 'Festive special — 25% off, min order ₹2,000',
            type: 'percentage',
            value: 25,
            minOrderAmount: 2000,
            maxDiscount: 1500,
            usageLimit: 75,
            usedCount: 0,
            isActive: true,
            expiresAt: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days
        },
    ];
    const created = await Coupon_1.default.insertMany(coupons);
    console.log(`[SEED] ${created.length} coupons created.`);
}
// ──────────────────────────────────────
// Main runner
// ──────────────────────────────────────
async function run() {
    try {
        console.log('[SEED] Connecting to MongoDB...');
        await mongoose_1.default.connect(env_1.env.MONGODB_URI);
        console.log(`[SEED] Connected: ${mongoose_1.default.connection.host}`);
        console.log('[SEED] Clearing categories, products, and coupons collections to refresh images...');
        await Product_1.default.deleteMany({});
        await Category_1.default.deleteMany({});
        await Coupon_1.default.deleteMany({});
        await seedAdmin();
        const cats = await seedCategories();
        if (cats) {
            await seedProducts(cats);
        }
        else {
            const existingCats = await Category_1.default.find({});
            if (existingCats.length === 0) {
                console.error('[SEED] No categories found — aborting product seed.');
            }
            else {
                const productCount = await Product_1.default.countDocuments();
                if (productCount === 0) {
                    await seedProducts(existingCats);
                }
                else {
                    console.log(`[SEED] ${productCount} products already exist, skipping.`);
                }
            }
        }
        await seedCoupons();
        console.log('[SEED] ✅ All seed data loaded successfully!');
        console.log('[SEED] ────────────────────────────────────────────');
        console.log('[SEED] Admin login:   admin@ecom.com / Admin@123');
        console.log('[SEED] Coupon codes:  WELCOME20, FLAT500, FREESHIP, MEGA30, SAVE10, DIWALI25');
        console.log('[SEED] Products:      32 products across 8 categories');
        console.log('[SEED] ────────────────────────────────────────────');
    }
    catch (err) {
        console.error('[SEED] ❌ Error:', err);
        process.exit(1);
    }
    finally {
        await mongoose_1.default.disconnect();
        console.log('[SEED] Disconnected from MongoDB.');
        process.exit(0);
    }
}
run();
//# sourceMappingURL=seed.js.map