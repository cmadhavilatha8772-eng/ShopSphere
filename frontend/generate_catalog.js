import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Curated image pools per subcategory/type from Unsplash
const images = {
  headphones: [
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?w=600&auto=format&fit=crop&q=80'
  ],
  smartwatch: [
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1510017803434-a899398421b3?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&auto=format&fit=crop&q=80'
  ],
  speaker: [
    'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1520523839898-5071270405ec?w=600&auto=format&fit=crop&q=80'
  ],
  laptop: [
    'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=600&auto=format&fit=crop&q=80'
  ],
  phone: [
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=600&auto=format&fit=crop&q=80'
  ],
  monitor: [
    'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1585792180666-f7347c490ee2?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=600&auto=format&fit=crop&q=80'
  ],
  keyboard: [
    'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1595225476474-87563907a212?w=600&auto=format&fit=crop&q=80'
  ],
  camera: [
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop&q=80'
  ],
  mensFashion: [
    'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&auto=format&fit=crop&q=80'
  ],
  womensFashion: [
    'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?w=600&auto=format&fit=crop&q=80'
  ],
  shoes: [
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600&auto=format&fit=crop&q=80'
  ],
  watches: [
    'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&auto=format&fit=crop&q=80'
  ],
  bags: [
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&auto=format&fit=crop&q=80'
  ],
  beauty: [
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1608248597359-07498c199580?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=600&auto=format&fit=crop&q=80'
  ],
  home: [
    'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1584589167171-541ce45f1eea?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80'
  ],
  kitchen: [
    'https://images.unsplash.com/photo-1585515320310-259814833e62?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1544233726-9f1d2b27be8b?w=600&auto=format&fit=crop&q=80'
  ],
  sports: [
    'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&auto=format&fit=crop&q=80'
  ],
  books: [
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&auto=format&fit=crop&q=80'
  ],
  toys: [
    'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=600&auto=format&fit=crop&q=80'
  ],
  groceries: [
    'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1506484381205-f7945653044d?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80'
  ]
};

// Initial 24 products exactly matching original ShopSphere catalog
const initial24Tuples = [
  ['Aurora Noise-Cancelling Headphones', 'Electronics', 'Sonique', 4999, 'Immersive wireless audio with adaptive noise cancellation and a 30-hour battery.', 4.6, 842, 'headphones.jpg'],
  ['Pulse Smartwatch', 'Electronics', 'Orbit', 3299, 'A bright AMOLED fitness companion with sleep tracking, GPS and message alerts.', 4.4, 391, 'watch.jpg'],
  ['Nova Bluetooth Speaker', 'Electronics', 'EchoNest', 2199, 'Room-filling sound in a compact, water-resistant speaker.', 4.5, 267, 'speaker.jpg'],
  ['PixelView 4K Monitor', 'Electronics', 'Viewline', 18499, 'A color-rich 27-inch display for work, play and creative projects.', 4.7, 118, 'monitor.jpg'],
  ['ZenBook Air Laptop', 'Laptops', 'Zenith', 62999, 'Lightweight performance, all-day battery life and a crisp 14-inch display.', 4.5, 204, 'laptop.jpg'],
  ['SwiftBook Pro 15', 'Laptops', 'Northstar', 78999, 'Powerful everyday computing with a vivid screen and fast solid-state storage.', 4.6, 96, 'laptop-pro.jpg'],
  ['Glacier X5 Smartphone', 'Mobiles', 'Glacier', 28999, 'A fast 5G phone with a bright camera system and long-lasting battery.', 4.3, 512, 'phone.jpg'],
  ['Lumen Mini Smartphone', 'Mobiles', 'Lumen', 14999, 'A pocket-friendly phone with a smooth display and dependable performance.', 4.2, 730, 'phone-mini.jpg'],
  ['Everyday Oxford Shirt', "Men's Fashion", 'Harbor & Co.', 1299, 'Soft cotton tailoring with a clean fit for weekdays and weekends.', 4.4, 321, 'shirt.jpg'],
  ['Canvas Weekend Jacket', "Men's Fashion", 'Fieldwork', 2499, 'A durable lightweight layer with useful pockets and an easy silhouette.', 4.6, 187, 'jacket.jpg'],
  ['Linen Midi Dress', "Women's Fashion", 'Mira Lane', 2199, 'Breathable linen blend with a relaxed waist and timeless midi length.', 4.5, 448, 'dress.jpg'],
  ['Satin Crossbody Bag', "Women's Fashion", 'Thread & Tide', 1799, 'A polished everyday bag with a structured shape and adjustable strap.', 4.3, 205, 'bag.jpg'],
  ['Cloud Knit Sneakers', 'Fashion', 'Stride', 2999, 'Cushioned knit sneakers designed for light steps and long days.', 4.7, 611, 'sneakers.jpg'],
  ['Amber Pendant Necklace', 'Accessories', 'Solara', 999, 'A delicate gold-tone pendant that adds a warm finish to any look.', 4.5, 172, 'necklace.jpg'],
  ['Stoneware Dinner Set', 'Home & Kitchen', 'Clayhouse', 3499, 'A versatile 12-piece ceramic set made for everyday tables.', 4.6, 289, 'dinner.jpg'],
  ['BrewMate Coffee Press', 'Home & Kitchen', 'BrewMate', 1299, 'Make a smooth, full-bodied brew with this easy-clean glass press.', 4.4, 366, 'coffee.jpg'],
  ['Luma Desk Lamp', 'Home', 'Kindred', 1599, 'A warm, adjustable desk light for focused evenings and quiet reading.', 4.5, 147, 'lamp.jpg'],
  ['Haven Cotton Throw', 'Home', 'Haven', 1899, 'A soft woven throw that brings texture and comfort to a sofa or bed.', 4.7, 238, 'bottle.jpg'],
  ['Botanical Face Serum', 'Beauty', 'Verde Skin', 899, 'A lightweight hydrating serum with a fresh botanical finish.', 4.3, 563, 'serum.jpg'],
  ['Daily Ritual Skincare Set', 'Beauty', 'Moss & Moon', 1599, 'A simple three-step routine for clean, calm and moisturized skin.', 4.5, 311, 'skincare-set.jpg'],
  ['The Small Joy Journal', 'Books', 'Paper Finch', 699, 'A guided journal for noticing good things and making space to think.', 4.8, 129, 'journal.jpg'],
  ['Kitchen Garden Cookbook', 'Books', 'Open Table', 1199, 'Seasonal recipes for simple, generous meals at home.', 4.6, 88, 'cookbook.jpg'],
  ['Atlas Laptop Sleeve', 'Accessories', 'Carrywell', 1199, 'Protective felt sleeve with a slim profile and soft lining.', 4.4, 201, 'sleeve.jpg'],
  ['Flow Stainless Bottle', 'Accessories', 'Everyday', 799, 'A leak-resistant insulated bottle that keeps drinks cool for hours.', 4.6, 497, 'bottle.jpg']
];

const catalog = [];

// Push original 24
initial24Tuples.forEach(([title, category, brand, price, description, rating, reviewCount, assetName], idx) => {
  const origPrice = Math.round(price * 1.25);
  const discount = Math.round(((origPrice - price) / origPrice) * 100);
  catalog.push({
    id: idx + 1,
    title,
    name: title,
    category,
    brand,
    description,
    price,
    originalPrice: origPrice,
    discount,
    rating,
    reviewCount,
    stock: 12 + (idx * 3 % 25),
    imageAsset: assetName,
    imageCategory: category,
    badge: idx === 0 ? 'Bestseller' : idx === 4 ? 'Editor Choice' : null,
    featured: idx < 6,
    createdAt: '2026-07-01'
  });
});

let currentId = 25;

function addProduct(data, imgType) {
  const pool = images[imgType] || images.headphones;
  const primaryImg = pool[(currentId * 7) % pool.length];
  const secondaryImg = pool[(currentId * 7 + 1) % pool.length];
  const tertiaryImg = pool[(currentId * 7 + 2) % pool.length];

  const origPrice = data.originalPrice || Math.round(data.price * (1.15 + (currentId % 20) / 100));
  const discount = Math.round(((origPrice - data.price) / origPrice) * 100);

  catalog.push({
    id: currentId,
    title: data.title,
    name: data.title,
    category: data.category,
    brand: data.brand,
    description: data.description,
    price: data.price,
    originalPrice: origPrice,
    discount,
    rating: Number((4.1 + ((currentId % 9) * 0.1)).toFixed(1)),
    reviewCount: 45 + ((currentId * 37) % 1850),
    stock: 5 + ((currentId * 11) % 65),
    imageUrl: primaryImg,
    additionalImages: [secondaryImg, tertiaryImg],
    badge: currentId % 7 === 0 ? 'Bestseller' : currentId % 11 === 0 ? 'Trending' : currentId % 19 === 0 ? 'Hot Deal' : null,
    featured: currentId % 15 === 0,
    createdAt: `2026-0${7 + (currentId % 2)}-${String(1 + (currentId % 28)).padStart(2, '0')}`
  });
  currentId++;
}

// 1. ELECTRONICS (~60 items)
const electronicsItems = [
  // Headphones
  ['Sony WH-1000XM5 Noise-Canceling Wireless Headphones', 'Electronics', 'Sony', 29990, 'Industry-leading noise canceling with two processors, 8 microphones, and ultra-clear hands-free calling with 30-hour battery life.', 'headphones'],
  ['Bose QuietComfort 45 Bluetooth Headphones', 'Electronics', 'Bose', 26900, 'Iconic quiet, comfort, and sound with TriPort acoustic architecture and Quiet/Aware modes.', 'headphones'],
  ['Sennheiser Momentum 4 Wireless Headphones', 'Electronics', 'Sennheiser', 24990, 'Audiophile-inspired 42mm transducer system with 60-hour battery life and adaptive noise cancellation.', 'headphones'],
  ['JBL Live 660NC Wireless Over-Ear NC Headphones', 'Electronics', 'JBL', 8499, 'Signature JBL Pure Bass sound with ambient aware, talkthru tech, and up to 50 hours of playback.', 'headphones'],
  ['Audio-Technica ATH-M50xBT2 Studio Monitor Headphones', 'Electronics', 'Audio-Technica', 17490, 'Proprietary 45 mm large-aperture drivers for exceptional clarity across an extended frequency range.', 'headphones'],
  ['boAt Rockerz 550 Over-Ear Bluetooth Headphone', 'Electronics', 'boAt', 1799, '50mm dynamic drivers with deep bass, physical noise isolation, and 20-hour non-stop battery.', 'headphones'],
  ['Anker Soundcore Life Q30 Hybrid ANC Headphones', 'Electronics', 'Anker', 6999, 'Custom 40mm silk-diaphragm drivers with multi-mode active noise cancellation and Hi-Res Audio certification.', 'headphones'],
  ['Marshall Major IV On-Ear Bluetooth Headphones', 'Electronics', 'Marshall', 11999, 'Iconic Marshall design with 80+ solid hours of wireless playtime and wireless charging.', 'headphones'],
  ['Skullcandy Crusher Evo Sensory Bass Headphones', 'Electronics', 'Skullcandy', 14999, 'Patented adjustable sensory bass with Personal Sound by Audiodo and 40-hour battery life.', 'headphones'],
  ['Philips TAPH805 Hi-Res Active Noise Canceling Headphone', 'Electronics', 'Philips', 7990, 'Hi-Res Audio certified with quick charge and touch controls for seamless music navigation.', 'headphones'],

  // TWS Earbuds
  ['Apple AirPods Pro (2nd Gen) with MagSafe Case USB-C', 'Electronics', 'Apple', 23900, 'Up to 2x more Active Noise Cancellation with Transparency mode, Personalized Spatial Audio, and precision finding.', 'headphones'],
  ['Sony WF-1000XM5 Truly Wireless Noise Canceling Earbuds', 'Electronics', 'Sony', 22990, 'Integrated Processor V2 with dynamic driver X for deep bass, crisp vocals, and crystal-clear calls.', 'headphones'],
  ['Samsung Galaxy Buds2 Pro Studio Quality TWS', 'Electronics', 'Samsung', 13999, '24-bit Hi-Fi audio with intelligent 360 audio, 3 high SNR microphones, and IPX7 water resistance.', 'headphones'],
  ['OnePlus Buds Pro 2 with Dynaudio Spatial Audio', 'Electronics', 'OnePlus', 9999, 'MelodyBoost dual drivers co-created with Dynaudio, smart adaptive noise cancellation up to 48dB.', 'headphones'],
  ['boAt Airdopes 141 True Wireless Earbuds with 42H Playtime', 'Electronics', 'boAt', 1299, 'ENx environmental noise cancellation technology, ASAP fast charge, and IPX4 sweat resistance.', 'headphones'],
  ['Noise Buds VS102 with 50 Hours Playtime & Instacharge', 'Electronics', 'Noise', 1099, '11mm speaker driver, dedicated gaming low latency mode, and ultra-clear calling.', 'headphones'],
  ['JBL Tune 230NC TWS with Active Noise Cancellation', 'Electronics', 'JBL', 4999, 'Smartly designed 6.0mm drivers enhanced by the Dot form factor deliver JBL Pure Bass sound.', 'headphones'],
  ['Realme Buds Air 5 Pro with 50dB Deep ANC', 'Electronics', 'Realme', 4699, 'Dual dynamic bass drivers with LDAC HD audio codec and 360-degree spatial audio effect.', 'headphones'],
  ['Nothing Ear (2) Hi-Res Audio TWS Earbuds', 'Electronics', 'Nothing', 8999, 'Ultra-light 4.5g transparent design with custom 11.6mm driver and personalized active noise cancellation.', 'headphones'],
  ['Jabra Elite 4 Active Bluetooth Earbuds', 'Electronics', 'Jabra', 5999, 'Secure active fit with IP57 water and sweat proofing, HearThrough technology, and 4-microphone call tech.', 'headphones'],

  // Speakers & Smart Audio
  ['JBL Flip 6 Portable Waterproof Bluetooth Speaker', 'Electronics', 'JBL', 9999, '2-way speaker system engineered for loud, crystal-clear, powerful sound with IP67 water and dust resistance.', 'speaker'],
  ['Marshall Emberton II Portable Bluetooth Speaker', 'Electronics', 'Marshall', 14999, 'True Stereophonic multi-directional sound with 30+ hours of portable playtime and IP67 rating.', 'speaker'],
  ['Bose SoundLink Flex Bluetooth Portable Speaker', 'Electronics', 'Bose', 13900, 'PositionIQ technology detects orientation for optimal sound anywhere, rugged waterproof design.', 'speaker'],
  ['Sony SRS-XE300 X-Series Wireless Portable Speaker', 'Electronics', 'Sony', 15990, 'Line-Shape Diffuser spreads sound wider, dual passive radiators, 24-hour battery, and retractable strap.', 'speaker'],
  ['boAt Stone 1200 14W Bluetooth Speaker with RGB LEDs', 'Electronics', 'boAt', 3499, '14W booming stereo audio, 360-degree ergonomic cylinder, and integrated RGB ambient lighting.', 'speaker'],
  ['Tribit StormBox Micro 2 Portable Pocket Speaker', 'Electronics', 'Tribit', 4299, 'RunStretch technology provides 12 hours of playtime with built-in powerbank function and tear-resistant strap.', 'speaker'],
  ['Amazon Echo Dot (5th Gen) Smart Speaker with Alexa', 'Electronics', 'Amazon', 4499, 'Deeper bass and clearer vocals than previous generations, with smart home voice automation.', 'speaker'],
  ['Google Nest Mini (2nd Gen) Smart Assistant Speaker', 'Electronics', 'Google', 3999, 'Google Assistant built-in, 2x stronger bass, and improved voice recognition with 3 far-field mics.', 'speaker'],
  ['Sony HT-S20R 5.1ch Real Surround Sound Soundbar', 'Electronics', 'Sony', 17990, '5.1 separate audio channels with wired rear speakers, 3ch soundbar, and external subwoofer for cinematic audio.', 'speaker'],
  ['JBL Cinema SB271 220W Dolby Digital Soundbar', 'Electronics', 'JBL', 11999, '220W max output with wireless subwoofer, dedicated sound modes, and HDMI ARC connectivity.', 'speaker'],

  // Smart Gadgets & Cameras
  ['Amazon Fire TV Stick 4K with Alexa Voice Remote', 'Electronics', 'Amazon', 4999, 'Cinematic 4K Ultra HD streaming with Dolby Vision, HDR10+, and immersive Dolby Atmos audio.', 'speaker'],
  ['TP-Link Tapo C200 Pan/Tilt Smart Security Wi-Fi Camera', 'Electronics', 'TP-Link', 2199, '1080p full HD video with 360-degree horizontal range, night vision up to 30ft, and motion detection.', 'camera'],
  ['Mi 360 Home Security Camera 2K Pro', 'Electronics', 'Xiaomi', 3999, 'Upgraded 3MP sensor with 2K resolution, dual-band Wi-Fi connection, and physical privacy shield.', 'camera'],
  ['Anker 737 Power Bank (PowerCore 24K) 140W Output', 'Electronics', 'Anker', 12999, 'Ultra-powerful 24,000mAh portable charger with smart digital display and Power Delivery 3.1.', 'headphones'],
  ['Mi 20000mAh 18W Fast Charging Power Bank 3i', 'Electronics', 'Xiaomi', 1999, 'Triple port output, dual input charging with Type-C and Micro-USB, advanced 12-layer circuit protection.', 'headphones'],
  ['Belkin BoostCharge Pro 3-in-1 Fast Wireless Charger', 'Electronics', 'Belkin', 11999, 'Official MagSafe 15W wireless charging stand for iPhone, Apple Watch, and AirPods simultaneously.', 'headphones'],
  ['UGREEN Nexode 100W 4-Port GaN Fast Desktop Charger', 'Electronics', 'UGREEN', 5499, 'GaN II technology powering 3 USB-C and 1 USB-A ports for laptops, tablets, and phones simultaneously.', 'headphones'],
  ['Wipro 16A Smart Wi-Fi Plug with Energy Monitoring', 'Electronics', 'Wipro', 999, 'Control heavy appliances remotely, set automated schedules, and monitor live electricity consumption.', 'speaker'],
  ['Philips Wiz 9W RGB Smart LED Bulb (B22)', 'Electronics', 'Philips', 699, '16 million colors and tunable warm-to-cool white light controllable via app and voice assistants.', 'speaker'],
  ['GoPro HERO12 Black Waterproof Action Camera', 'Electronics', 'GoPro', 37990, 'Incredible 5.3K60 video, HyperSmooth 6.0 stabilization, HDR video, and rugged waterproof up to 33ft.', 'camera'],
  ['DJI Osmo Mobile 6 Smartphone Gimbal Stabilizer', 'Electronics', 'DJI', 11990, '3-axis stabilization with ActiveTrack 5.0, built-in extension rod, and quick launch magnetic phone clamp.', 'camera'],
  ['Fujifilm Instax Mini 12 Instant Film Camera', 'Electronics', 'Fujifilm', 6499, 'Automatic exposure, built-in selfie mirror, and close-up lens mode for delightful instant memory prints.', 'camera']
];

electronicsItems.forEach(([title, category, brand, price, description, imgType]) => {
  addProduct({ title, category, brand, price, description }, imgType);
});

// 2. LAPTOPS (~35 items)
const laptopsItems = [
  ['Apple MacBook Air M3 (13.6-inch, 8GB RAM, 256GB SSD)', 'Laptops', 'Apple', 104900, 'Supercharged by M3 chip, incredibly thin and fast, with 18 hours of battery life and Liquid Retina display.'],
  ['Apple MacBook Pro 14 M3 Pro (18GB RAM, 512GB SSD)', 'Laptops', 'Apple', 199900, 'Groundbreaking performance with 11-core CPU, 14-core GPU, Liquid Retina XDR screen, and extreme battery life.'],
  ['Dell XPS 13 Plus 9320 (Intel Core i7 13th Gen, 16GB, 1TB SSD)', 'Laptops', 'Dell', 169990, 'Seamless edge-to-edge glass touchpad, capacitive touch function row, and stunning 3.5K OLED touchscreen.'],
  ['Dell Inspiron 15 3530 (Intel Core i5 13th Gen, 16GB, 512GB SSD)', 'Laptops', 'Dell', 56990, 'Reliable everyday productivity laptop with 120Hz anti-glare display and express charge technology.'],
  ['HP Spectre x360 2-in-1 (Intel Core Ultra 7, 16GB, 1TB SSD)', 'Laptops', 'HP', 154990, 'AI-accelerated 2-in-1 laptop with 2.8K OLED touch display, 9MP webcam, and HP Rechargeable Tilt Pen.'],
  ['HP Pavilion 14 (Intel Core i5 13th Gen, 16GB, 512GB SSD)', 'Laptops', 'HP', 64990, 'Compact micro-edge display, Bang & Olufsen audio, fast charge, and fingerprint reader security.'],
  ['Lenovo ThinkPad X1 Carbon Gen 11 (Core i7, 16GB, 1TB SSD)', 'Laptops', 'Lenovo', 178990, 'Ultralight carbon-fiber business flagship with legendary spill-resistant keyboard and military-grade durability.'],
  ['Lenovo IdeaPad Slim 3 15.6-inch (Ryzen 5 7520U, 16GB, 512GB)', 'Laptops', 'Lenovo', 44990, 'FHD IPS narrow bezel display, Dolby Audio speakers, Rapid Charge Boost, and privacy webcam shutter.'],
  ['ASUS ROG Zephyrus G14 Gaming Laptop (Ryzen 9, RTX 4060, 16GB, 1TB)', 'Laptops', 'ASUS', 149990, 'Ultraportable 1.65kg gaming beast with ROG Nebula 2.5K 165Hz display and AniMe Matrix LED lid.'],
  ['ASUS ZenBook 14 OLED (Intel Core Ultra 7 155H, 16GB, 1TB SSD)', 'Laptops', 'ASUS', 109990, 'Stunning 3K 120Hz ASUS Lumina OLED display, 75Wh battery, and sleek all-metal chassis at just 1.2kg.'],
  ['ASUS TUF Gaming F15 (Intel Core i7 12th Gen, RTX 3050 4GB, 16GB)', 'Laptops', 'ASUS', 72990, 'High-durability gaming laptop with 144Hz FHD IPS display, dual Arc Flow fans, and RGB backlit keyboard.'],
  ['Acer Predator Helios Neo 16 (Intel Core i7 13th Gen, RTX 4060, 16GB)', 'Laptops', 'Acer', 119990, '165Hz WQXGA gaming screen with liquid metal thermal grease and customized 5th Gen AeroBlade 3D fan.'],
  ['Acer Swift Go 14 (Intel Core i5 13th Gen, 16GB RAM, 512GB SSD)', 'Laptops', 'Acer', 59990, 'Lightweight aluminum build with 2.8K 90Hz OLED panel, dual heat pipes, and 1440p QHD webcam.'],
  ['MSI Katana 15 (Intel Core i7 13th Gen, RTX 4050, 16GB, 1TB SSD)', 'Laptops', 'MSI', 84990, 'Sharpened gaming performance with 4-zone RGB keyboard, Cooler Boost 5, and 144Hz gaming panel.'],
  ['Microsoft Surface Laptop 5 (13.5-inch PixelSense, Core i5, 8GB, 256GB)', 'Laptops', 'Microsoft', 89990, 'Sleek touchscreen laptop with vibrant colors, Dolby Vision IQ, and OmniSonic speakers with Dolby Atmos.'],
  ['Samsung Galaxy Book3 Pro 360 (Intel Core i7 13th Gen, 16GB, 512GB)', 'Laptops', 'Samsung', 142990, '3K 120Hz AMOLED touchscreen with bundled S Pen, Galaxy connected ecosystem, and Quad AKG speakers.'],
  ['LG Gram 16 Ultra-Lightweight Laptop (Intel Core i7, 16GB, 1TB SSD)', 'Laptops', 'LG', 124990, 'Featherlight 1.19kg chassis with 80Wh massive battery, WQXGA IPS anti-glare screen, and Intel Iris Xe.'],
  ['Gigabyte G5 KF (Intel Core i5 12th Gen, RTX 4060, 16GB, 512GB)', 'Laptops', 'Gigabyte', 76990, 'Discrete GPU MUX switch design, WINDFORCE cooling system, and 144Hz high refresh display.'],
  ['Infinix ZERO BOOK ULTRA (Intel Core i9 13th Gen, 32GB, 1TB SSD)', 'Laptops', 'Infinix', 79990, 'Flagship 14-core Intel i9 processing power with ICE STORM 2.0 dual cooling and quad-array speakers.'],
  ['Honor MagicBook X16 Pro (Intel Core i5 13th Gen, 16GB, 512GB)', 'Laptops', 'Honor', 52990, 'Eye Comfort certified 16-inch IPS anti-glare display with 60Wh fast-charging battery and metallic body.']
];

laptopsItems.forEach(([title, category, brand, price, description]) => {
  addProduct({ title, category, brand, price, description }, 'laptop');
});

// 3. MOBILES (~45 items)
const mobilesItems = [
  ['Apple iPhone 15 Pro Max (256GB, Natural Titanium)', 'Mobiles', 'Apple', 148900, 'Forged in titanium with industry-leading A17 Pro chip, customizable Action button, and 5x Telephoto optical zoom.'],
  ['Apple iPhone 15 (128GB, Blue)', 'Mobiles', 'Apple', 71900, 'Dynamic Island, 48MP Main camera with 2x Telephoto, USB-C connectivity, and durable color-infused glass design.'],
  ['Apple iPhone 14 (128GB, Midnight)', 'Mobiles', 'Apple', 58900, 'Super Retina XDR OLED display, advanced dual-camera system with Photonic Engine, and all-day battery.'],
  ['Samsung Galaxy S24 Ultra 5G (256GB, Titanium Gray, AI Phone)', 'Mobiles', 'Samsung', 129999, 'Galaxy AI capabilities with Circle to Search, 200MP camera, built-in S Pen, and Snapdragon 8 Gen 3.'],
  ['Samsung Galaxy S23 FE 5G (128GB, Mint)', 'Mobiles', 'Samsung', 42999, 'Dynamic AMOLED 2X 120Hz display with pro-grade 50MP camera and IP68 water and dust resistance.'],
  ['Samsung Galaxy A55 5G (128GB, Awesome Iceblue)', 'Mobiles', 'Samsung', 39999, 'Metal frame with Gorilla Glass Victus+, 50MP OIS camera, Samsung Knox Vault security, and 5000mAh battery.'],
  ['Samsung Galaxy Z Flip5 (256GB, Mint Foldable)', 'Mobiles', 'Samsung', 85999, '3.4-inch Flex Window cover screen with zero-gap Flex Hinge and hands-free FlexCam photo capture.'],
  ['Google Pixel 8 Pro (128GB, Bay Blue, Google Tensor G3)', 'Mobiles', 'Google', 93999, 'Best-in-class computational photography, Super Actua display, Temperature Sensor, and 7 years of OS updates.'],
  ['Google Pixel 7a (128GB, Sea Blue)', 'Mobiles', 'Google', 37999, 'Google Tensor G2 chip with 64MP dual rear cameras, wireless charging, and Titan M2 security chip.'],
  ['OnePlus 12 5G (256GB, Silky Black, Snapdragon 8 Gen 3)', 'Mobiles', 'OnePlus', 64999, '4th Gen Hasselblad camera for mobile, 2K 120Hz ProXDR display, 5400mAh battery, and 100W SUPERVOOC charging.'],
  ['OnePlus 12R 5G (128GB, Cool Blue)', 'Mobiles', 'OnePlus', 39999, 'Snapdragon 8 Gen 2 with 4th Gen LTPO 120Hz display, 5500mAh massive battery, and 100W flash charging.'],
  ['OnePlus Nord CE 4 5G (128GB, Celadon Marble)', 'Mobiles', 'OnePlus', 24999, 'Snapdragon 7 Gen 3 performance with 100W charging, Sony LYT-600 OIS camera, and 120Hz AMOLED panel.'],
  ['Xiaomi 14 Ultra (512GB, Leica Quad Camera System)', 'Mobiles', 'Xiaomi', 99999, '1-inch LYT-900 sensor with stepless variable aperture, Snapdragon 8 Gen 3, and 90W HyperCharge.'],
  ['Redmi Note 13 Pro+ 5G (256GB, Fusion Purple)', 'Mobiles', 'Xiaomi', 30999, '200MP OIS camera with 3D curved AMOLED 120Hz screen, IP68 water resistance, and 120W HyperCharge.'],
  ['Nothing Phone (2) (256GB, Dark Grey, Glyph Interface)', 'Mobiles', 'Nothing', 36999, 'Unique customizable Glyph lighting interface, Nothing OS 2.5, Snapdragon 8+ Gen 1, and dual 50MP Sony sensors.'],
  ['Nothing Phone (2a) (128GB, Milk White)', 'Mobiles', 'Nothing', 23999, 'Custom MediaTek Dimensity 7200 Pro chipset, iconic transparent design, 120Hz flexible AMOLED display.'],
  ['iQOO 12 5G (256GB, Legend White BMW Motorsport Edition)', 'Mobiles', 'iQOO', 52999, 'Snapdragon 8 Gen 3 with dedicated Q1 supercomputing display chip and 50MP + 50MP + 64MP periscope telephoto.'],
  ['iQOO Z9 5G (128GB, Brushed Green)', 'Mobiles', 'iQOO', 19999, 'Segment-leading MediaTek Dimensity 7200 with Sony IMX882 OIS camera and 1800 nits AMOLED screen.'],
  ['Motorola Edge 50 Pro (256GB, Luxe Lavender)', 'Mobiles', 'Motorola', 31999, 'Pantone validated true color 1.5K 144Hz pOLED display, 50MP AI camera, 125W TurboPower charging.'],
  ['Motorola Moto G84 5G (256GB, Viva Magenta Vegan Leather)', 'Mobiles', 'Motorola', 17999, '10-bit 120Hz pOLED screen with 50MP OIS ultra-pixel camera and Dolby Atmos spatial stereo speakers.'],
  ['Realme 12 Pro+ 5G (256GB, Submarine Blue)', 'Mobiles', 'Realme', 29999, '64MP Periscope Portrait camera with luxury watch design by Ollivier Saveo and 120Hz curved display.'],
  ['Vivo V30 Pro 5G (256GB, Andaman Blue)', 'Mobiles', 'Vivo', 41999, 'ZEISS professional portrait camera system with studio-quality Smart Aura Light and 80W FlashCharge.']
];

mobilesItems.forEach(([title, category, brand, price, description]) => {
  addProduct({ title, category, brand, price, description }, 'phone');
});

// 4. COMPUTERS & MONITORS (~30 items)
const computersItems = [
  ['LG UltraGear 27-inch QHD IPS 165Hz Gaming Monitor (27GN800)', 'Computers', 'LG', 21990, '1ms G-to-G response time with NVIDIA G-SYNC compatibility, HDR10, and sRGB 99% color gamut.'],
  ['Dell UltraSharp 27 4K USB-C Hub Monitor (U2723QE)', 'Computers', 'Dell', 54990, 'IPS Black technology with 2000:1 contrast ratio, 98% DCI-P3, RJ45 Ethernet, and 90W power delivery.'],
  ['Samsung Odyssey G7 32-inch Curved 240Hz QLED Gaming Monitor', 'Computers', 'Samsung', 46990, '1000R curved screen matching human eye contours with WQHD resolution, 1ms response, and CoreSync lighting.'],
  ['BenQ PD2705U 27-inch 4K UHD Designer & Mac Monitor', 'Computers', 'BenQ', 44990, 'Factory calibrated color accuracy with AQCOLOR tech, Calman verified, Pantone validated, and USB-C single cable.'],
  ['Acer Nitro 23.8-inch FHD IPS 180Hz Fast Gaming Monitor', 'Computers', 'Acer', 9999, '0.5ms ultra-low latency with AMD FreeSync Premium, dual HDMI 2.0, DisplayPort, and HDR10 support.'],
  ['Logitech MX Master 3S Wireless Performance Mouse', 'Computers', 'Logitech', 8995, 'Quiet Click buttons with 8,000 DPI track-on-glass sensor and MagSpeed electromagnetic scrolling wheel.'],
  ['Logitech MX Keys S Advanced Wireless Illuminated Keyboard', 'Computers', 'Logitech', 9995, 'Spherically-dished keys matching fingertips with smart backlighting sensors and multi-device Easy-Switch.'],
  ['Keychron K2 V2 Wireless Mechanical Keyboard (Gateron Brown)', 'Computers', 'Keychron', 7999, '75% compact layout with Mac & Windows support, hot-swappable tactile switches, and Bluetooth 5.1.'],
  ['Razer DeathAdder V3 Pro Wireless Ergonomic Esports Mouse', 'Computers', 'Razer', 13999, 'Ultra-lightweight 63g design with Focus Pro 30K Optical Sensor and Gen-3 Optical Mouse Switches.'],
  ['Corsair K70 RGB PRO Mechanical Gaming Keyboard (Cherry MX Red)', 'Computers', 'Corsair', 14499, 'AXON hyper-processing technology with 8,000Hz polling rate, durable aluminum frame, and PBT double-shot keycaps.'],
  ['Samsung T7 Shield 1TB Portable External Solid State Drive (SSD)', 'Computers', 'Samsung', 9499, 'Rugged rubberized drop-resistant exterior with IP65 water/dust resistance and up to 1,050 MB/s transfer speeds.'],
  ['SanDisk Extreme PRO 1TB Portable NVMe SSD USB 3.2 Gen 2x2', 'Computers', 'SanDisk', 11999, 'Blazing 2,000MB/s read/write speeds forged in aluminum chassis acting as a heatsink with 3-meter drop protection.'],
  ['Elgato Stream Deck MK.2 (15 Customizable LCD Studio Keys)', 'Computers', 'Elgato', 13499, 'Instant tactile control for OBS, Twitch, YouTube, Spotify, and creative tools with swappable faceplates.'],
  ['Logitech Brio 4K Ultra HD Pro Webcam with HDR & RightLight 3', 'Computers', 'Logitech', 18995, '4K streaming with dual omnidirectional mics, adjustable field of view (90/78/65 degrees), and Windows Hello.'],
  ['Anker 555 USB-C Hub 8-in-1 PowerExpand Multiport Adapter', 'Computers', 'Anker', 4999, '100W Power Delivery input, 4K@60Hz HDMI, 10Gbps USB-C & USB-A data ports, SD/microSD cards, and Gigabit Ethernet.'],
  ['TP-Link Archer AX55 AX3000 Dual-Band Gigabit Wi-Fi 6 Router', 'Computers', 'TP-Link', 4999, 'Next-gen 3.0 Gbps speeds with OFDMA, MU-MIMO, Target Wake Time, and HomeShield security protection.'],
  ['Wacom One Creative Pen Display Graphics Tablet (13.3-inch)', 'Computers', 'Wacom', 27999, 'Natural pen feel on anti-glare glass screen with battery-free pressure-sensitive digital stylus.'],
  ['Razer Seiren Mini USB Condenser Streaming Microphone', 'Computers', 'Razer', 3699, 'Supercardioid pickup pattern with 14mm condenser capsule and built-in shock mount for crisp vocal clarity.'],
  ['Seagate One Touch 2TB External Hard Drive HDD with Password', 'Computers', 'Seagate', 5999, 'Password activated hardware encryption with stylish brushed metal enclosure and USB 3.0 quick plug-and-play.'],
  ['HyperX Cloud Stinger 2 Core Gaming Headset for PC', 'Computers', 'HyperX', 3290, 'DTS Headphone:X Spatial Audio with swivel-to-mute noise cancelling mic and soft memory foam ear cushions.']
];

computersItems.forEach(([title, category, brand, price, description]) => {
  addProduct({ title, category, brand, price, description }, 'monitor');
});

// 5. MEN'S FASHION (~50 items)
const mensFashionItems = [
  ["Levi's Men's 511 Slim Fit Stretch Denim Jeans", "Men's Fashion", "Levi's", 2799, "A modern slim with room to move, upgraded with innovative stretch technology for maximum flexibility."],
  ["Levi's Men's Trucker Denim Jacket in Classic Indigo", "Men's Fashion", "Levi's", 3999, "The original jean jacket since 1967, featuring pointed collar, button flap chest pockets, and durable heavyweight cotton."],
  ["Tommy Hilfiger Men's Classic Pique Regular Fit Polo Shirt", "Men's Fashion", "Tommy Hilfiger", 2999, "Iconic embroidered flag logo on pure breathable organic cotton pique with a ribbed two-button placket."],
  ["U.S. Polo Assn. Men's Solid Slim Fit Button-Down Casual Shirt", "Men's Fashion", "U.S. Polo Assn.", 1699, "Woven in premium long-staple cotton with signature horse embroidery and structured spread collar."],
  ["Allen Solly Men's Modern Flat-Front Work Chino Trousers", "Men's Fashion", "Allen Solly", 1999, "Smart-casual wrinkle-resistant stretch chinos tailored for all-day office comfort and evening outings."],
  ["Raymond Men's Pure Wool Tailored Single-Breasted Blazer", "Men's Fashion", "Raymond", 7999, "Expertly crafted in 100% fine wool with notch lapels, double back vents, and silky jacquard lining."],
  ["Louis Philippe Men's Wrinkle-Free Formal Dress Shirt", "Men's Fashion", "Louis Philippe", 2499, "Luxurious 100% Egyptian cotton with liquid ammonia finish for a crisp wrinkle-free drape throughout the day."],
  ["Peter England Men's Cotton Check Regular Fit Shirt", "Men's Fashion", "Peter England", 1199, "Soft washed yarn-dyed checks featuring a button-down collar and chest patch pocket."],
  ["Van Heusen Men's Ultra-Flex Formal Stretch Trousers", "Men's Fashion", "Van Heusen", 1899, "Auto-flex waistband technology with stain-repellent finish for seamless movement and sharp tailoring."],
  ["Jack & Jones Men's Slim Fit Graphic Crewneck T-Shirt", "Men's Fashion", "Jack & Jones", 899, "Soft combed cotton jersey featuring contemporary Scandinavian typography and ribbed neckline."],
  ["Flying Machine Men's Tapered Light Wash Distress Jeans", "Men's Fashion", "Flying Machine", 2199, "Streetwear-inspired mild whiskering and distressed detailing with comfort-stretch cotton blend."],
  ["Manyavar Men's Embroidered Silk Blend Kurta Pajama Set", "Men's Fashion", "Manyavar", 4999, "Traditional mandarin collar with intricate thread embroidery and matched churidar for festive celebrations."],
  ["Fabindia Men's Handloom Cotton Long Kurta in Royal Blue", "Men's Fashion", "Fabindia", 1890, "Breathable handcrafted pure cotton dyed in rich natural indigo hues with side slits and coconut shell buttons."],
  ["Puma Men's Regular Fit Cotton Fleece Track Pants", "Men's Fashion", "Puma", 1599, "French terry cotton blend with elasticated drawcord waist, ribbed cuffs, and side zip pockets."],
  ["Under Armour Men's Tech 2.0 Short-Sleeve Training Tee", "Men's Fashion", "Under Armour", 1799, "UA Tech ultra-soft quick-drying fabric with moisture transport system and anti-odor technology."],
  ["Nike Sportswear Club Men's Fleece Pullover Hoodie", "Men's Fashion", "Nike", 3495, "Brushed-back fleece provides plush warmth with an adjustable drawstring hood and kangaroo pouch pocket."],
  ["Adidas Originals Trefoil Men's Essential Crew Sweatshirt", "Men's Fashion", "Adidas", 3299, "Heavyweight cotton French terry with embroidered Trefoil heritage logo and ribbed hem."],
  ["Wrangler Men's Regular Fit Western Denim Work Shirt", "Men's Fashion", "Wrangler", 1999, "Authentic Western front and back yokes, twin snap flap pockets, and durable stonewashed cotton."],
  ["Arrow Men's Classic French Cuff Formal Tuxedo Shirt", "Men's Fashion", "Arrow", 2299, "Pristine white cotton with wingtip collar, pleated bib front, and double cuffs for black-tie elegance."],
  ["Celio Men's Cotton Linen Blend Casual Summer Shirt", "Men's Fashion", "Celio", 1799, "Airy linen-cotton weave designed for tropical warmth, featuring roll-up sleeves and relaxed spread collar."]
];

mensFashionItems.forEach(([title, category, brand, price, description]) => {
  addProduct({ title, category, brand, price, description }, 'mensFashion');
});

// 6. WOMEN'S FASHION (~50 items)
const womensFashionItems = [
  ["Zara Floral Print Belted A-Line Midi Dress", "Women's Fashion", "Zara", 3590, "Flattering V-neckline with puffed elbow sleeves, matching fabric belt, and side hidden zipper."],
  ["Mango Textured Double-Breasted Trench Coat", "Women's Fashion", "Mango", 7990, "Water-repellent cotton blend with notched lapels, storm flap, shoulder epaulettes, and buckled waist belt."],
  ["H&M Linen-Blend Wrap Midi Dress in Sage Green", "Women's Fashion", "H&M", 2499, "Airy linen and viscose blend with adjustable wrap ties, flutter short sleeves, and flared hemline."],
  ["Levi's Women's 721 High Rise Skinny Stretch Jeans", "Women's Fashion", "Levi's", 2899, "Iconic high-rise waist engineered to flatter your shape with Stellar Stretch recovery denim."],
  ["Biba Women's Printed Cotton Anarkali Suit Set with Dupatta", "Women's Fashion", "Biba", 4599, "Flowing tiered floral Anarkali with golden gota patti accents, matched churidar, and chiffon dupatta."],
  ["W for Woman Women's Geometric Print Straight Kurta", "Women's Fashion", "W for Woman", 1699, "Contemporary mandarin neck straight-cut kurta with asymmetrical hem and contrast embroidery."],
  ["Aurelia Women's Rayon Embroidered Festive Kurta in Ruby", "Women's Fashion", "Aurelia", 1399, "Silky soft rayon with delicate zari neckline embroidery, side slits, and three-quarter sleeves."],
  ["Vero Moda Women's High-Waist Pleated Wide Leg Trousers", "Women's Fashion", "Vero Moda", 2299, "Sophisticated high-rise silhouette with front pleats, slant side pockets, and relaxed flowy drape."],
  ["Only Women's Cropped Faux Leather Biker Jacket", "Women's Fashion", "Only", 3499, "Asymmetric front zip with classic notched collar, metallic snap buttons, and zippered sleeve cuffs."],
  ["Marks & Spencer Women's Pure Linen Button-Down Shirt", "Women's Fashion", "Marks & Spencer", 2799, "Crafted from European linen with easy relaxed fit, single patch pocket, and curved shirt hem."],
  ["Forever New Women's Pleated Satin Cocktail Dress", "Women's Fashion", "Forever New", 5800, "Lustrous emerald satin with one-shoulder drape, sunburst pleated skirt, and cinched waistline."],
  ["Global Desi Women's Bohemian Tiered Maxi Dress", "Women's Fashion", "Global Desi", 2199, "Boho-chic Indian ethnic block print with tassel tie-up neck and flared ruffled tiers."],
  ["Fabindia Women's Handcrafted Tussar Silk Saree in Marigold", "Women's Fashion", "Fabindia", 6990, "Loom-woven wild tussar silk featuring metallic zari woven border and matched unstitched blouse piece."],
  ["AND Women's A-Line V-Neck Casual Floral Dress", "Women's Fashion", "AND", 2399, "Subtle floral print on breathable georgette with smocked back waist and inner satin lining."],
  ["Calvin Klein Women's Modern Cotton Bralette & Legging Set", "Women's Fashion", "Calvin Klein", 4499, "Iconic repeating logo waistband with breathable modal-cotton stretch for supreme loungewear comfort."]
];

womensFashionItems.forEach(([title, category, brand, price, description]) => {
  addProduct({ title, category, brand, price, description }, 'womensFashion');
});

// 7. SHOES (~40 items)
const shoesItems = [
  ["Nike Air Zoom Pegasus 40 Road Running Shoes", "Shoes", "Nike", 10495, "Responsive Nike React foam with dual Zoom Air units at forefoot and heel for energizing everyday runs."],
  ["Nike Air Force 1 '07 Classic White Leather Sneakers", "Shoes", "Nike", 8195, "Legendary court silhouette with stitched overlays, encapsulated Air-Sole cushioning, and clean white styling."],
  ["Adidas Ultraboost Light Performance Running Shoes", "Shoes", "Adidas", 14999, "30% lighter Light BOOST midsole technology with Primeknit+ upper and Continental Natural Rubber grip."],
  ["Adidas Originals Stan Smith Classic Leather Sneakers", "Shoes", "Adidas", 6999, "Timeless minimalist white sneakers featuring perforated 3-Stripes and green heel tab branding."],
  ["Puma Smash v2 L Leather Casual Low-Top Sneakers", "Shoes", "Puma", 2499, "Clean tennis-inspired silhouette with soft leather upper and durable rubber outsole for daily wear."],
  ["Puma Velocity Nitro 3 Lightweight Distance Running Shoes", "Shoes", "Puma", 8999, "NITRO advanced nitrogen-injected foam offering superior responsiveness and cushioning in a featherlight package."],
  ["Asics Gel-Kayano 30 Stability Road Running Shoes", "Shoes", "Asics", 13999, "4D GUIDANCE SYSTEM for adaptive stability with PureGEL technology for softer landings over marathons."],
  ["New Balance 574 Core Heritage Lifestyle Sneakers", "Shoes", "New Balance", 7499, "Classic suede and mesh upper with ENCAP midsole cushioning combining lightweight foam with durable polyurethane."],
  ["Skechers Men's Go Walk 6 Slip-On Walking Shoes", "Shoes", "Skechers", 4499, "Ultra GO lightweight cushioning with high-rebound Hyper Pillar Technology for walking comfort."],
  ["Clarks Men's Tilden Walk Formal Leather Oxford Shoes", "Shoes", "Clarks", 5999, "Supple full-grain leather with discreet elastic side gores and OrthoLite footbed with Cushion Soft padding."],
  ["Woodland Men's Khaki Leather Outdoor Trekking Boots", "Shoes", "Woodland", 4295, "Heavy-duty nubuck leather with deep lugged rubber sole and rust-proof brass eyelets for rugged trails."],
  ["Red Tape Men's Classic Leather Chelsea Boots in Tan", "Shoes", "Red Tape", 2699, "Elasticated side panels, pull-tab heel, and cushioned EVA sole with premium genuine leather upper."],
  ["Crocs Classic Unisex Slip-Resistant Lightweight Clogs", "Shoes", "Crocs", 2495, "Iconic Croslite foam construction with ventilation ports and pivoting heel strap for a secure fit."],
  ["Metro Women's Pointed Toe Formal Block Heel Pumps", "Shoes", "Metro", 2290, "Comfortably cushioned insole with 2-inch stable block heel and glossy synthetic upper for workwear."],
  ["Aldo Women's Stessy Patent Leather Stiletto Pumps", "Shoes", "Aldo", 7999, "Sleek pointed toe with Pillow Walk comfort technology and towering 4-inch glossy stiletto heel."]
];

shoesItems.forEach(([title, category, brand, price, description]) => {
  addProduct({ title, category, brand, price, description }, 'shoes');
});

// 8. WATCHES (~35 items)
const watchesItems = [
  ["Casio G-Shock GA-2100 Carbon Core Guard Octagonal Watch", "Watches", "Casio", 8495, "Slim octagonal bezel with carbon fiber reinforced resin case, 200m water resistance, and shock absorption."],
  ["Casio Vintage Digital Gold-Tone Stainless Steel Watch", "Watches", "Casio", 3995, "Retro 1980s aesthetic with electro-luminescent backlight, 1/100-second stopwatch, and daily alarm."],
  ["Titan Neo Analog Champagne Dial Leather Men's Watch", "Watches", "Titan", 3495, "Refined sunray dial with genuine brown leather strap and mineral glass crystal for everyday elegance."],
  ["Titan Raga Viva Rose Gold Analog Women's Watch", "Watches", "Titan", 4995, "Jewelry-inspired rose gold mesh strap with mother-of-pearl dial and Swarovski crystal hour indices."],
  ["Fossil Grant Chronograph Brown Leather Men's Watch", "Watches", "Fossil", 10995, "Roman numeral markers with triple chronograph sub-dials and interchangeable genuine leather strap."],
  ["Fossil Jacqueline Rose Gold Stainless Steel Women's Watch", "Watches", "Fossil", 9995, "Slim 36mm case with three-hand date movement and delicate rose gold-tone five-link bracelet."],
  ["Seiko 5 Sports Automatic Stainless Steel Watch (SRPD55K1)", "Watches", "Seiko", 22500, "Calibre 4R36 automatic movement with 41-hour power reserve, day/date display, and 100m water resistance."],
  ["Timex Expedition Scout 40mm Field Watch with Indiglo", "Watches", "Timex", 3795, "Durable tactical nylon strap with INDIGLO night-light dial, date window, and 50m water resistance."],
  ["Citizen Eco-Drive Promaster Diver 200M Solar Watch", "Watches", "Citizen", 26900, "Powered by any light source with never-change battery, unidirectional rotating bezel, and luminous hands."],
  ["Armani Exchange Men's Hampton Black Stainless Steel Watch", "Watches", "Armani Exchange", 11495, "Minimalist monochrome black dial with textured sub-ring and fold-over double push clasp."],
  ["Tommy Hilfiger Men's Multi-Dial Sport Watch with Silicone Strap", "Watches", "Tommy Hilfiger", 8995, "Sporty silicone strap with red, white, and navy accents and multifunction day-date-24hr sub-eyes."]
];

watchesItems.forEach(([title, category, brand, price, description]) => {
  addProduct({ title, category, brand, price, description }, 'watches');
});

// 9. BAGS & ACCESSORIES (~30 items)
const bagsItems = [
  ["American Tourister 32L Casual Laptop Backpack", "Bags & Accessories", "American Tourister", 1799, "Tractum suspension shoulder straps, rain cover pocket, dual water bottle holders, and 15.6-inch laptop compartment."],
  ["Wildcraft 45L Rucksack Waterproof Hiking Backpack", "Bags & Accessories", "Wildcraft", 2999, "Ergonomic back system with air mesh padding, multi-level gear loops, and high-tenacity nylon ripstop fabric."],
  ["Samsonite Xenon 3.0 Slim Leather Laptop Briefcase", "Bags & Accessories", "Samsonite", 8990, "Ballistic nylon with top leather handles, padded tablet sleeve, and smart trolley strap sleeve for travel."],
  ["Lavie Women's Monogram Structured Shoulder Handbag", "Bags & Accessories", "Lavie", 1899, "Spacious twin compartments with central zip divider, golden metallic hardware, and detachable shoulder strap."],
  ["Caprese Women's Faux Leather Tote Handbag in Blush", "Bags & Accessories", "Caprese", 2199, "Clean minimalist silhouette with embossed logo, multiple utility pockets, and reinforced flat shoulder handles."],
  ["Baggit Women's Vegan Leather Crossbody Sling Bag", "Bags & Accessories", "Baggit", 1290, "Cruelty-free textured faux leather with secure magnetic snap flap and adjustable cross-body strap."],
  ["Wildhorn Men's Genuine Hunter Leather RFID Wallet & Keychain", "Bags & Accessories", "Wildhorn", 899, "Handcrafted full-grain distressed leather with RFID blocking aluminum lining and matte presentation box."],
  ["Tommy Hilfiger Men's Reversible Black/Brown Leather Belt", "Bags & Accessories", "Tommy Hilfiger", 1899, "Rotatable polished zinc buckle allowing two versatile styling options with genuine split leather."],
  ["Ray-Ban Classic Aviator Polarized Sunglasses (RB3025)", "Bags & Accessories", "Ray-Ban", 9890, "Timeless teardrop pilot shape with crystal green G-15 polarized lenses and gold metal frame."],
  ["Oakley Holbrook Matte Black Square Sunglasses (OO9102)", "Bags & Accessories", "Oakley", 8590, "Lightweight O Matter frame with metal rivet accents and Prizm Black lenses for enhanced color contrast."],
  ["Fastrack UV Protected Wayfarer Unisex Sunglasses", "Bags & Accessories", "Fastrack", 999, "100% UVA/UVB protection with lightweight polycarbonate frame and durable scratch-resistant lenses."]
];

bagsItems.forEach(([title, category, brand, price, description]) => {
  addProduct({ title, category, brand, price, description }, 'bags');
});

// 10. BEAUTY (~45 items)
const beautyItems = [
  ["L'Oreal Paris Revitalift 1.5% Pure Hyaluronic Acid Face Serum", "Beauty", "L'Oreal", 799, "Concentrated anti-wrinkle serum that re-plumps skin in 1 hour, fragrance-free and dermatologist validated."],
  ["Minimalist 10% Niacinamide Face Serum with Zinc & EUK-134", "Beauty", "Minimalist", 599, "Pure vitamin B3 formula that reduces blemishes, controls excess sebum production, and repairs skin barrier."],
  ["Plum Green Tea Alcohol-Free Face Toner with Glycolic Acid", "Beauty", "Plum", 395, "Non-drying clarifying toner with organic green tea extracts that tightens enlarged pores and prevents acne."],
  ["The Derma Co 1% Salicylic Acid Foaming Face Wash", "Beauty", "The Derma Co", 349, "Exfoliates dead skin cells, unclogs pores, and treats blackheads with salicylic acid and zinc PCA."],
  ["Forest Essentials Soundarya Radiance Cream with 24K Gold", "Beauty", "Forest Essentials", 5400, "Ayurvedic anti-aging facial moisturizer infused with pure 24 karat gold bhasma and cow's ghee."],
  ["Kama Ayurveda Pure Rose Water Facial Mist (200ml)", "Beauty", "Kama Ayurveda", 1495, "Steam-distilled from the highest quality Kannauj roses to hydrate, tone, and revive tired facial skin."],
  ["Cetaphil Gentle Skin Cleanser for Sensitive Skin (500ml)", "Beauty", "Cetaphil", 630, "Soap-free, non-irritating formula with hydrating glycerin, niacinamide, and panthenol pro-vitamin B5."],
  ["Neutrogena Hydro Boost Water Gel Face Moisturizer (50g)", "Beauty", "Neutrogena", 850, "Unique water-gel matrix instantly quenches dry skin with 72-hour moisture lock and hyaluronic acid."],
  ["Dot & Key Watermelon Cooling Sunscreen SPF 50+ PA++++", "Beauty", "Dot & Key", 445, "Ultra-light fluid sunscreen with zero white cast, infused with watermelon extracts and hyaluronic acid."],
  ["Maybelline New York Super Stay Matte Ink Liquid Lipstick", "Beauty", "Maybelline", 599, "Flawless matte finish that lasts up to 16 hours with precise arrow applicator and intense pigment."],
  ["MAC Retro Matte Lipstick in Ruby Woo (Iconic Vivid Blue-Red)", "Beauty", "MAC", 1950, "Long-wearing full coverage matte finish with rich color payoff that defined beauty culture worldwide."],
  ["Biotique Bio Kelp Protein Shampoo for Falling Hair (650ml)", "Beauty", "Biotique", 420, "Natural blend of pure kelp, natural bark, and bhringraj to invigorate scalp and promote hair growth."],
  ["Tresemme Keratin Smooth Hair Conditioning Mask (300ml)", "Beauty", "Tresemme", 499, "Salon-quality formula with keratin and argan oil providing up to 72 hours of frizz control."]
];

beautyItems.forEach(([title, category, brand, price, description]) => {
  addProduct({ title, category, brand, price, description }, 'beauty');
});

// 11. HOME & KITCHEN (~50 items)
const homeKitchenItems = [
  ["Philips Digital Air Fryer HD9252/90 with Rapid Air Tech", "Home & Kitchen", "Philips", 8999, "Fry with up to 90% less fat using Rapid Air Technology, 7 preset touch screen menus, and keep-warm function."],
  ["Prestige Iris 750 Watt Mixer Grinder with 3 Stainless Steel Jars", "Home & Kitchen", "Prestige", 2999, "Heavy-duty 750W copper motor with 3 stainless steel jars, transparent juicer jar, and overload protection."],
  ["Pigeon by Stovekraft Cruise 1800W Induction Cooktop", "Home & Kitchen", "Pigeon", 1699, "7 segment LED display with preset Indian cooking menus, auto-off function, and crystal glass plate."],
  ["Wonderchef Nutri-Blend 400W High-Speed Smoothie Maker", "Home & Kitchen", "Wonderchef", 2499, "22,000 RPM super-fast extraction with chirurgic steel blades and unbreakable transparent polycarbonate jars."],
  ["Hawkins Futura Hard Anodized 3 Litre Pressure Cooker", "Home & Kitchen", "Hawkins", 2375, "Hard anodized non-reactive black body heats rapidly and evenly, with stay-cool handles and safety valve."],
  ["Prestige Deluxe Alpha Stainless Steel Cookware Set (3 Pcs)", "Home & Kitchen", "Prestige", 3899, "Heavy gauge alpha base compatible with induction and gas, includes kadai, fry pan, and sauce pan."],
  ["Milton Thermosteel Flip Lid 1000ml Vacuum Insulated Flask", "Home & Kitchen", "Milton", 999, "Double walled 304 grade stainless steel keeps beverages piping hot or icy cold for 24 continuous hours."],
  ["Borosil Glass Mixing Bowl Set with Lids (Set of 3: 0.5L, 1L, 1.5L)", "Home & Kitchen", "Borosil", 1199, "100% borosilicate glass safe for microwave, conventional oven, dishwasher, and freezer storage."],
  ["Cello Opalware Imperial Dinner Set (33 Pieces Floral Design)", "Home & Kitchen", "Cello", 2799, "Break, chip, and scratch resistant thermal shock resistant opalware with elegant fade-proof patterns."],
  ["Delonghi Dedica Style Pump Espresso Coffee Machine (EC685)", "Home & Kitchen", "Delonghi", 19990, "15-bar professional pressure with manual adjustable Cappuccino System and ultra-slim 15cm metal body."],
  ["AGARO Royal 4-Slice Automatic Pop-Up Bread Toaster", "Home & Kitchen", "AGARO", 2299, "Dual independent control panels with 6 browning levels, defrost, reheat, and removable crumb trays."],
  ["Kent Grand Plus RO+UV+UF Alkaline Water Purifier (9L)", "Home & Kitchen", "Kent", 14999, "Multiple purification process with TDS controller and in-tank UV disinfection to deliver 100% pure water."]
];

homeKitchenItems.forEach(([title, category, brand, price, description]) => {
  addProduct({ title, category, brand, price, description }, 'kitchen');
});

// 12. HOME DECOR & BEDDING (~30 items)
const homeDecorItems = [
  ["Wakefit Orthopedic Memory Foam Mattress (Queen Size 78x60x6)", "Home", "Wakefit", 10999, "High density pressure-relieving memory foam with breathable differential contouring for spinal alignment."],
  ["SleepyCat Original Memory Foam Support Pillow (Set of 2)", "Home", "SleepyCat", 1899, "Zero pressure memory foam with bamboo fabric removable zipper cover for antibacterial cooling sleep."],
  ["Spaces 100% Cotton 300 Thread Count King Bed Sheet Set", "Home", "Spaces", 2199, "Silky soft sateen weave in 100% breathable long-staple cotton with 2 matching Oxford pillow covers."],
  ["Solimo Microfibre All-Season AC Comforter Quilt (Double Bed)", "Home", "Solimo", 1499, "200 GSM hollow siliconized polyester filling with diamond stitching to prevent shifting and cold spots."],
  ["Philips Smart Wi-Fi HexaStyle LED Downlight (Tunable White)", "Home", "Philips", 1199, "Tunable warm white to cool daylight controlled via WiZ app with scheduled automated lighting."],
  ["D-Decor Polyester Blackout Window Curtain Pack (Set of 2)", "Home", "D-Decor", 1699, "Triple weave thermal insulation blocking 95% sunlight and UV rays with rust-free stainless steel grommets."],
  ["Urban Space Handcrafted Bohemian Macrame Wall Hanging", "Home", "Urban Space", 799, "100% natural cotton cord hand-woven on sustainable wooden dowel with geometric tassel details."],
  ["Iris Home Fragrance Ceramic Ultrasonic Aroma Diffuser", "Home", "Iris", 1599, "Whisper-quiet ultrasonic mist generator with 7 soothing ambient color lights and auto waterless shut-off."],
  ["Hosley Vanilla Lavender Scented Glass Jar Candles (Set of 4)", "Home", "Hosley", 699, "Hand-poured natural soy wax blend with lead-free cotton wicks offering 30 hours of therapeutic burn each."]
];

homeDecorItems.forEach(([title, category, brand, price, description]) => {
  addProduct({ title, category, brand, price, description }, 'home');
});

// 13. SPORTS & FITNESS (~35 items)
const sportsItems = [
  ["Bowflex SelectTech 552 Adjustable Dumbbells (Pair 2.5-24 kg)", "Sports & Fitness", "Bowflex", 24990, "Replaces 15 pairs of traditional dumbbells with intuitive dial selection mechanism and molded trays."],
  ["Boldfit TPE Eco-Friendly Non-Slip 6mm Yoga Mat with Strap", "Sports & Fitness", "Boldfit", 999, "Dual-layer textured non-slip surface with alignment lines, waterproof moisture-resistant cushioning."],
  ["Strauss Heavy Resistance Loop Exercise Bands (Set of 5)", "Sports & Fitness", "Strauss", 499, "100% natural latex bands in 5 color-coded resistance levels from X-Light to X-Heavy with carrying pouch."],
  ["Cockatoo CTM-05 2.0HP Motorized Treadmill for Home", "Sports & Fitness", "Cockatoo", 16990, "1.5 to 2.0 HP peak DC motor with 12 preset programs, AUX input, and foldable hydraulic soft-drop system."],
  ["Lifelong LLF54 FitPro Incline Fitness Magnetic Exercise Bike", "Sports & Fitness", "Lifelong", 7999, "Magnetic resistance flywheel with pulse sensors on handlebars, LCD monitor, and adjustable ergonomic saddle."],
  ["Renpho Smart Digital Bluetooth Body Fat Scale with App", "Sports & Fitness", "Renpho", 1899, "13 essential body composition metrics including BMI, Body Fat %, Muscle Mass, and Bone Mass."],
  ["Caresmith Charge Boost Percussion Muscle Massage Gun", "Sports & Fitness", "Caresmith", 2499, "High-torque brushless motor with 6 interchangeable massage heads and 30 speed levels for deep tissue recovery."],
  ["Nivia Storm Football (Size 5 FIFA Approved Match Ball)", "Sports & Fitness", "Nivia", 699, "32-panel rubberized stitched construction with reinforced bladder for true flight and optimal bounce."],
  ["Yonex Nanoray 18i Light Carbon Badminton Racquet (77g)", "Sports & Fitness", "Yonex", 2190, "AERO frame aerodynamic design with isometric head shape for speedy swing and high repulsion power."],
  ["Cosco 3-Star Tournament Table Tennis Balls (Pack of 6)", "Sports & Fitness", "Cosco", 299, "ITTF approved 40+ mm non-celluloid plastic balls with seamless spherical balance and consistent rebound."]
];

sportsItems.forEach(([title, category, brand, price, description]) => {
  addProduct({ title, category, brand, price, description }, 'sports');
});

// 14. BOOKS (~30 items)
const booksItems = [
  ["Atomic Habits by James Clear (Hardcover Edition)", "Books", "Penguin", 699, "An easy and proven way to build good habits and break bad ones through tiny changes that deliver remarkable results."],
  ["The Psychology of Money by Morgan Housel", "Books", "Jaico", 399, "Timeless lessons on wealth, greed, and happiness exploring how people think about money through 19 short stories."],
  ["Sapiens: A Brief History of Humankind by Yuval Noah Harari", "Books", "Vintage", 499, "Groundbreaking narrative exploring how Biology and History have defined us and enhanced our understanding of what it means to be human."],
  ["Ikigai: The Japanese Secret to a Long and Happy Life", "Books", "Hutchinson", 450, "Discover the Japanese philosophy that brings meaning, joy, and purpose to every day for longevity and fulfillment."],
  ["Thinking, Fast and Slow by Daniel Kahneman", "Books", "Penguin", 550, "Nobel laureate Daniel Kahneman's seminal exploration of the two systems that drive the way we think and make decisions."],
  ["Deep Work: Rules for Focused Success by Cal Newport", "Books", "Grand Central", 499, "The definitive guide on mastering distraction-free concentration to achieve peak productivity in an increasingly chaotic world."],
  ["Rich Dad Poor Dad by Robert T. Kiyosaki", "Books", "Plata", 399, "What the rich teach their kids about money that the poor and middle class do not — the #1 personal finance book."],
  ["The Alchemist by Paulo Coelho (25th Anniversary Edition)", "Books", "HarperCollins", 350, "The magical story of Santiago, an Andalusian shepherd boy who yearns to travel in search of worldly treasure."],
  ["To Kill a Mockingbird by Harper Lee (Classic Edition)", "Books", "Arrow", 399, "A gripping, heart-wrenching tale of coming-of-age in a South poisoned by virulent prejudice through the eyes of Scout Finch."],
  ["The Midnight Library by Matt Haig", "Books", "Canongate", 450, "Between life and death there is a library where every book gives you a chance to try another life you could have lived."]
];

booksItems.forEach(([title, category, brand, price, description]) => {
  addProduct({ title, category, brand, price, description }, 'books');
});

// 15. TOYS (~25 items)
const toysItems = [
  ["LEGO Creator 3in1 Deep Sea Creatures Building Kit (31088)", "Toys", "LEGO", 1399, "Build a scary shark with opening mouth, posable crab, or rebuild into a flexible Squid or Giant-Mouthed Angler Fish."],
  ["LEGO Technic Monster Jam Dragon Truck Building Toy (42149)", "Toys", "LEGO", 1799, "Pull-back motor action monster truck with fierce dragon spikes and horns that rebuilds into a Crocodile Buggy."],
  ["Hasbro Gaming Monopoly Classic Family Board Game", "Toys", "Hasbro", 1199, "The fast-dealing property trading game with classic metal tokens, Chance and Community Chest cards."],
  ["Mattel UNO Classic Fast Fun Card Game for Everyone", "Toys", "Mattel", 199, "The classic color-matching card game featuring wild cards, customizable rule cards, and family-friendly gameplay."],
  ["Nerf Elite 2.0 Commander RD-6 Dart Blaster with 12 Darts", "Toys", "Nerf", 1299, "Rotating 6-dart drum with slam fire action, tactical rails, and barrel attachment points for battle customization."],
  ["Hot Wheels 10-Car Pack Die-Cast Gift Set (1:64 Scale)", "Toys", "Hot Wheels", 1299, "Collection of 10 highly detailed 1:64 scale die-cast vehicles featuring authentic decorations and rolling wheels."],
  ["Barbie Fashionistas Doll with Floral Ruffle Dress", "Toys", "Barbie", 899, "Trendy floral ruffle dress doll celebrating diversity and offering endless possibilities for storytelling fashion play."],
  ["Play-Doh Modeling Compound 10-Pack Colors Non-Toxic Set", "Toys", "Play-Doh", 499, "10 cans of squishy, colorful, non-toxic modeling clay for creative sculpting, shaping, and tactile imagination."],
  ["Smartivity STEM Hydraulic Crane Educational Wooden DIY Kit", "Toys", "Smartivity", 699, "Hands-on engineering kit teaching Pascal's law through building a functional 360-degree rotating hydraulic crane."]
];

toysItems.forEach(([title, category, brand, price, description]) => {
  addProduct({ title, category, brand, price, description }, 'toys');
});

// 16. GROCERIES (~20 items)
const groceriesItems = [
  ["Blue Tokai Coffee Roasters Vienna Roast Ground Arabica (250g)", "Groceries", "Blue Tokai", 450, "Dark roast 100% specialty Arabica coffee with rich cocoa, toasted walnut, and caramel notes roasted fresh."],
  ["Davidoff Rich Aroma Masterpiece Instant Coffee (100g Glass Jar)", "Groceries", "Davidoff", 695, "Full-bodied South American and East African Arabica blend crafted for discerning coffee connoisseurs."],
  ["Twinings Pure Green Tea Bags with Lemon & Honey (50 Tea Bags)", "Groceries", "Twinings", 495, "Delicate Chinese green tea infused with zesty natural lemon and sweet honey undertones rich in antioxidants."],
  ["Lindt Excellence 85% Cocoa Dark Chocolate Bar (100g)", "Groceries", "Lindt", 350, "Expertly crafted Swiss dark chocolate offering robust cocoa character without bitterness and notes of dried fruit."],
  ["Ferrero Rocher Premium Hazelnut Chocolates Box (24 Pieces)", "Groceries", "Ferrero", 995, "Whole crunchy hazelnut enveloped in creamy filling, crisp wafer shell, milk chocolate, and roasted hazelnut pieces."],
  ["Borges Extra Virgin Cold-Pressed Olive Oil (1 Litre Glass Bottle)", "Groceries", "Borges", 1399, "First cold pressing of handpicked Mediterranean olives preserving natural aroma and heart-healthy polyphenols."],
  ["Dabur 100% Pure Raw Forest Honey Squeezy Pack (500g)", "Groceries", "Dabur", 275, "Naturally rich in antioxidants and enzymes, sourced directly from pristine Himalayan and Sundarbans flora."],
  ["Nutraj Premium California Raw Whole Almonds (500g Vacuum Pouch)", "Groceries", "Nutraj", 499, "100% natural, crisp, non-GMO California almonds packed with plant protein, vitamin E, and dietary fiber."]
];

groceriesItems.forEach(([title, category, brand, price, description]) => {
  addProduct({ title, category, brand, price, description }, 'groceries');
});

// Fill out additional realistic variations programmatically until we reach 524 items
const brandMap = {
  Electronics: ['Sony', 'Bose', 'Sennheiser', 'JBL', 'boAt', 'Noise', 'Anker', 'Marshall', 'Philips', 'Audio-Technica', 'Realme', 'OnePlus', 'Apple', 'Samsung', 'TP-Link', 'Amazon', 'Google'],
  Laptops: ['Apple', 'Dell', 'HP', 'Lenovo', 'ASUS', 'Acer', 'MSI', 'Samsung', 'LG', 'Microsoft', 'Infinix', 'Honor'],
  Mobiles: ['Apple', 'Samsung', 'Google', 'OnePlus', 'Xiaomi', 'Nothing', 'iQOO', 'Motorola', 'Realme', 'Vivo', 'Oppo'],
  Computers: ['LG', 'Dell', 'Samsung', 'BenQ', 'Acer', 'Logitech', 'Keychron', 'Razer', 'Corsair', 'SanDisk', 'Elgato', 'TP-Link', 'Wacom', 'HyperX', 'Seagate', 'Anker'],
  "Men's Fashion": ["Levi's", 'Tommy Hilfiger', 'U.S. Polo Assn.', 'Allen Solly', 'Raymond', 'Louis Philippe', 'Peter England', 'Van Heusen', 'Jack & Jones', 'Manyavar', 'Fabindia', 'Puma', 'Nike', 'Adidas', 'Wrangler'],
  "Women's Fashion": ['Zara', 'Mango', 'H&M', "Levi's", 'Biba', 'W for Woman', 'Aurelia', 'Vero Moda', 'Only', 'Marks & Spencer', 'Forever New', 'Global Desi', 'Fabindia', 'AND', 'Calvin Klein'],
  Fashion: ['Stride', 'Urban Monkey', 'Bewakoof', 'Souled Store', 'Roadster', 'HRX', 'Snitch', 'Cultsport'],
  Shoes: ['Nike', 'Adidas', 'Puma', 'Asics', 'New Balance', 'Skechers', 'Clarks', 'Woodland', 'Red Tape', 'Crocs', 'Metro', 'Aldo', 'Bata', 'Red Chief'],
  Watches: ['Casio', 'Titan', 'Fossil', 'Seiko', 'Timex', 'Citizen', 'Armani Exchange', 'Tommy Hilfiger', 'Fastrack', 'Daniel Wellington', 'Tissot'],
  'Bags & Accessories': ['American Tourister', 'Wildcraft', 'Samsonite', 'Lavie', 'Caprese', 'Baggit', 'Wildhorn', 'Tommy Hilfiger', 'Ray-Ban', 'Oakley', 'Fastrack', 'Skybags', 'VIP'],
  Accessories: ['Solara', 'Carrywell', 'Everyday', 'Spigen', 'DailyObjects', 'Chumbak', 'Zouk', 'Mokobara'],
  Beauty: ["L'Oreal", 'Minimalist', 'Plum', 'The Derma Co', 'Forest Essentials', 'Kama Ayurveda', 'Cetaphil', 'Neutrogena', 'Dot & Key', 'Maybelline', 'MAC', 'Biotique', 'Tresemme', 'Nykaa', 'Clinique'],
  'Home & Kitchen': ['Philips', 'Prestige', 'Pigeon', 'Wonderchef', 'Hawkins', 'Milton', 'Borosil', 'Cello', 'Delonghi', 'AGARO', 'Kent', 'Bajaj', 'Morphy Richards', 'Usha'],
  Home: ['Wakefit', 'SleepyCat', 'Spaces', 'Solimo', 'Philips', 'D-Decor', 'Urban Space', 'Iris', 'Hosley', 'Story@Home', 'Kurl-on', 'Bombay Dyeing'],
  'Sports & Fitness': ['Bowflex', 'Boldfit', 'Strauss', 'Cockatoo', 'Lifelong', 'Renpho', 'Caresmith', 'Nivia', 'Yonex', 'Cosco', 'Decathlon', 'Kore'],
  Books: ['Penguin', 'Jaico', 'Vintage', 'Hutchinson', 'HarperCollins', 'Canongate', 'Bloomsbury', 'Rupa', 'Simon & Schuster', 'Pan Macmillan'],
  Toys: ['LEGO', 'Hasbro', 'Mattel', 'Nerf', 'Hot Wheels', 'Barbie', 'Play-Doh', 'Smartivity', 'Funskool', 'Fisher-Price', 'Skillmatics'],
  Groceries: ['Blue Tokai', 'Davidoff', 'Twinings', 'Lindt', 'Ferrero', 'Borges', 'Dabur', 'Nutraj', 'Happilo', 'Quaker', 'Tata Tea', 'Saffola', 'Epigamia']
};

const categoryImgMap = {
  Electronics: 'headphones',
  Laptops: 'laptop',
  Mobiles: 'phone',
  Computers: 'monitor',
  "Men's Fashion": 'mensFashion',
  "Women's Fashion": 'womensFashion',
  Fashion: 'mensFashion',
  Shoes: 'shoes',
  Watches: 'watches',
  'Bags & Accessories': 'bags',
  Accessories: 'bags',
  Beauty: 'beauty',
  'Home & Kitchen': 'kitchen',
  Home: 'home',
  'Sports & Fitness': 'sports',
  Books: 'books',
  Toys: 'toys',
  Groceries: 'groceries'
};

const itemGenerators = [
  {
    category: 'Electronics',
    templates: [
      '{brand} Wireless Bluetooth Earbuds with ANC & 40H Playtime',
      '{brand} True Wireless Stereo In-Ear Earbuds with ENC Mic',
      '{brand} Studio Pro Over-Ear Wireless Headphones with Deep Bass',
      '{brand} Portable Rugged Outdoor Bluetooth Speaker with Bass Radiator',
      '{brand} Compact Home Theater Soundbar with Wired Subwoofer',
      '{brand} Smart 1080p Wi-Fi Security Camera with Night Vision',
      '{brand} 10000mAh Magnetic Wireless Fast Charging Power Bank',
      '{brand} 65W GaN Triple Port USB-C Fast Charger'
    ],
    prices: [1299, 1799, 2499, 3999, 5499, 7999, 9999, 14999]
  },
  {
    category: 'Laptops',
    templates: [
      '{brand} Slim 14-inch Ultrabook (Intel Core i5, 16GB RAM, 512GB SSD)',
      '{brand} Creator Pro 15.6-inch Laptop (AMD Ryzen 7, 16GB, 1TB SSD)',
      '{brand} Gaming Laptop (Intel Core i7 13th Gen, RTX 4050, 16GB RAM)',
      '{brand} Touchscreen 2-in-1 Convertible Laptop with Digital Pen'
    ],
    prices: [49990, 59990, 69990, 84990, 109990]
  },
  {
    category: 'Mobiles',
    templates: [
      '{brand} 5G Smartphone (8GB RAM, 128GB Storage, 120Hz AMOLED)',
      '{brand} Pro 5G Smartphone (12GB RAM, 256GB Storage, 108MP OIS)',
      '{brand} Ultra Flagship Smartphone with Snapdragon 8 Processor',
      '{brand} Lite 5G Smartphone (6GB RAM, 128GB, 5000mAh Battery)'
    ],
    prices: [14999, 19999, 27999, 34999, 49999, 69999]
  },
  {
    category: 'Computers',
    templates: [
      '{brand} 27-inch IPS QHD 144Hz Ergonomic Productivity Monitor',
      '{brand} Mechanical Gaming Keyboard with RGB Backlit Hot-Swap Keys',
      '{brand} Wireless Ergonomic Precision Mouse with Silent Click',
      '{brand} 1TB Fast Portable NVMe Solid State Drive SSD',
      '{brand} 1080p Pro Webcam with Dual Noise-Cancelling Microphones'
    ],
    prices: [2499, 4999, 8999, 14999, 21990]
  },
  {
    category: "Men's Fashion",
    templates: [
      '{brand} Classic Slim Fit Cotton Stretch Oxford Shirt',
      '{brand} 100% Breathable Linen Casual Summer Shirt',
      '{brand} Premium Cotton Pique Solid Polo T-Shirt',
      '{brand} Regular Fit Stretch Chino Pants for Men',
      '{brand} Slim Tapered Clean Denim Jeans in Dark Indigo',
      '{brand} Casual Cotton Zip-Up Lightweight Bomber Jacket',
      '{brand} Relaxed Fit Graphic Streetwear Cotton Hoodie'
    ],
    prices: [1199, 1499, 1899, 2299, 2799, 3499]
  },
  {
    category: "Women's Fashion",
    templates: [
      '{brand} Elegant Floral Print Tiered A-Line Midi Dress',
      '{brand} Relaxed Pure Linen Button-Down Tunic Shirt',
      '{brand} High-Rise Wide-Leg Pleated Tailored Trousers',
      '{brand} Pure Cotton Printed Anarkali Kurti with Dupatta',
      '{brand} Classic Structured Double-Breasted Trench Jacket',
      '{brand} Bohemian Smocked Waist Flared Maxi Dress'
    ],
    prices: [1299, 1699, 2199, 2799, 3499, 4999]
  },
  {
    category: 'Shoes',
    templates: [
      '{brand} Air Cushion Lightweight Road Running Shoes',
      '{brand} Classic Low-Top Leather Casual Lifestyle Sneakers',
      '{brand} Breathable Mesh Slip-On Walking Sport Shoes',
      '{brand} Genuine Leather Formal Dress Oxford Shoes',
      '{brand} High-Traction Rugged Outdoor Trail Running Shoes'
    ],
    prices: [2499, 3499, 4999, 6999, 8999]
  },
  {
    category: 'Watches',
    templates: [
      '{brand} Analog Chronograph Multi-Dial Stainless Steel Watch',
      '{brand} Minimalist Slim Quartz Watch with Genuine Leather Strap',
      '{brand} Automatic Mechanical Movement Skeleton Dial Watch',
      '{brand} Water-Resistant Classic Sports Analog-Digital Watch'
    ],
    prices: [2995, 4995, 7995, 11995, 18995]
  },
  {
    category: 'Bags & Accessories',
    templates: [
      '{brand} Water-Resistant Everyday Commuter Laptop Backpack 30L',
      '{brand} Structured Faux Leather Elegant Shoulder Tote Bag',
      '{brand} Genuine Leather Bifold RFID Protected Men\'s Wallet',
      '{brand} Polarized UV400 Protection Classic Sunglasses'
    ],
    prices: [899, 1499, 1999, 2999, 4499]
  },
  {
    category: 'Beauty',
    templates: [
      '{brand} 10% Vitamin C Radiance & Dark Spot Correcting Serum (30ml)',
      '{brand} Ultra-Hydrating Ceramide Barrier Repair Face Moisturizer',
      '{brand} Broad Spectrum SPF 50+ Invisible Matte Sunscreen Gel',
      '{brand} Deep Cleansing Gentle Face Wash with Tea Tree & BHA',
      '{brand} Intense Nourishing Hair Treatment Mask with Argan Oil'
    ],
    prices: [399, 599, 799, 999, 1499]
  },
  {
    category: 'Home & Kitchen',
    templates: [
      '{brand} Digital Smart Air Fryer with Touch Controls (4.5L)',
      '{brand} High-Speed Multi-Purpose Mixer Grinder with 3 Jars',
      '{brand} Premium Tri-Ply Stainless Steel Non-Stick Fry Pan 24cm',
      '{brand} Double-Wall Vacuum Insulated Stainless Steel Bottle (1L)',
      '{brand} Electric Fast-Boil Stainless Steel Kettle with Auto-Cutoff'
    ],
    prices: [1299, 1999, 2899, 3999, 5999]
  },
  {
    category: 'Home',
    templates: [
      '{brand} Ergonomic Orthopedic Contour Memory Foam Bed Pillow',
      '{brand} 100% Pure Cotton 250TC King Size Fitted Bed Sheet Set',
      '{brand} Ultrasonic Cool Mist Essential Oil Aromatherapy Diffuser',
      '{brand} Handwoven Textured Cotton Sofa Throw Blanket with Tassels'
    ],
    prices: [899, 1499, 1999, 2799]
  },
  {
    category: 'Sports & Fitness',
    templates: [
      '{brand} Non-Slip Extra Thick High Density Workout Yoga Mat',
      '{brand} Multi-Resistance Exercise Tube Bands Set with Door Anchor',
      '{brand} Smart Bluetooth Digital Body Composition Scale',
      '{brand} Deep Tissue Muscle Massage Gun with 4 Massage Heads'
    ],
    prices: [699, 1199, 1899, 2499]
  },
  {
    category: 'Books',
    templates: [
      '{brand} Collector\'s Deluxe Hardcover Edition (International Bestseller)',
      '{brand} Practical Guide to Mindful Living & Sustainable Habit Building',
      '{brand} Strategic Frameworks for Modern Entrepreneurship & Growth'
    ],
    prices: [399, 499, 699, 899]
  },
  {
    category: 'Toys',
    templates: [
      '{brand} Creative Building Blocks Construction Adventure Set',
      '{brand} Interactive Educational STEM Science Exploration Kit',
      '{brand} High-Speed Remote Control Off-Road Racing Vehicle'
    ],
    prices: [599, 999, 1499, 1999]
  },
  {
    category: 'Groceries',
    templates: [
      '{brand} Single-Origin Artisanal Whole Bean Roasted Coffee (250g)',
      '{brand} Premium Organic Cold-Pressed Extra Virgin Oil (1L)',
      '{brand} Natural Wildflower Honey Glass Jar (500g)',
      '{brand} Roasted & Salted Premium Mixed Dry Fruits & Nuts (400g)'
    ],
    prices: [350, 499, 699, 899]
  }
];

// Loop through generators to fill up to 524
let genIndex = 0;
while (catalog.length < 524) {
  const gen = itemGenerators[genIndex % itemGenerators.length];
  const brands = brandMap[gen.category] || ['Everyday'];
  const brand = brands[(catalog.length * 3) % brands.length];
  const template = gen.templates[(catalog.length) % gen.templates.length];
  const title = template.replace('{brand}', brand);
  const price = gen.prices[(catalog.length * 5) % gen.prices.length];
  const imgType = categoryImgMap[gen.category] || 'headphones';
  const description = `Crafted with premium materials and engineered for superior durability, the ${title} delivers exceptional performance, modern style, and dependable value.`;

  addProduct({ title, category: gen.category, brand, price, description }, imgType);
  genIndex++;
}

console.log(`Successfully generated ${catalog.length} products total.`);

// Generate the final JavaScript code for products.js and productsData.json
const code = `// ShopSphere Scalable Product Catalog Dataset
// Total Products: ${catalog.length}
// Schema: id, title, name, category, brand, description, price, originalPrice, discount, rating, reviewCount, stock, image, additionalImages, badge, featured, createdAt

const asset = (name) => \`\${import.meta.env.BASE_URL}assets/products/\${name}\`;

const imageForCategory = {
  Electronics: asset('headphones.jpg'),
  Laptops: asset('laptop.jpg'),
  Mobiles: asset('phone.jpg'),
  Computers: asset('monitor.jpg'),
  "Men's Fashion": asset('shirt.jpg'),
  "Women's Fashion": asset('dress.jpg'),
  Fashion: asset('dress.jpg'),
  Shoes: asset('sneakers.jpg'),
  Watches: asset('watch.jpg'),
  "Bags & Accessories": asset('bag.jpg'),
  Accessories: asset('bottle.jpg'),
  "Home & Kitchen": asset('dinner.jpg'),
  Home: asset('lamp.jpg'),
  Beauty: asset('skincare.jpg'),
  "Sports & Fitness": asset('bottle.jpg'),
  Books: asset('book.jpg'),
  Toys: asset('journal.jpg'),
  Groceries: asset('coffee.jpg'),
};

const rawCatalog = ${JSON.stringify(catalog, null, 2)};

export const products = rawCatalog.map((p) => {
  let img = p.imageUrl;
  if (p.imageAsset) {
    img = asset(p.imageAsset);
  } else if (!img) {
    img = imageForCategory[p.category] || asset('headphones.jpg');
  }

  let addImages = (p.additionalImages || []).map((aimg) => {
    if (aimg && aimg.startsWith('__ASSET__')) {
      return asset(aimg.replace('__ASSET__', ''));
    }
    return aimg || img;
  });

  if (addImages.length === 0) {
    addImages = [img, img];
  }

  return {
    ...p,
    image: img,
    imageUrl: img,
    additionalImages: addImages
  };
});

export const categories = [
  "Electronics",
  "Laptops",
  "Mobiles",
  "Computers",
  "Men's Fashion",
  "Women's Fashion",
  "Fashion",
  "Shoes",
  "Watches",
  "Bags & Accessories",
  "Accessories",
  "Beauty",
  "Home & Kitchen",
  "Home",
  "Sports & Fitness",
  "Books",
  "Toys",
  "Groceries"
];

export function getProduct(id) {
  return products.find((product) => String(product.id) === String(id));
}

export function searchProducts(query) {
  const term = query.trim().toLowerCase();
  if (!term) return products;
  return products.filter((product) => {
    return (
      (product.title && product.title.toLowerCase().includes(term)) ||
      (product.name && product.name.toLowerCase().includes(term)) ||
      (product.brand && product.brand.toLowerCase().includes(term)) ||
      (product.category && product.category.toLowerCase().includes(term)) ||
      (product.description && product.description.toLowerCase().includes(term))
    );
  });
}
`;

fs.writeFileSync(path.join(__dirname, 'src/data/products.js'), code, 'utf8');
console.log('Successfully wrote src/data/products.js!');
