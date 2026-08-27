const asset = (name) => `${import.meta.env.BASE_URL}assets/products/${name}`;
const imageForCategory = {
  Electronics: asset('headphones.jpg'),
  Laptops: asset('laptop.jpg'),
  Mobiles: asset('phone.jpg'),
  "Men's Fashion": asset('shirt.jpg'),
  "Women's Fashion": asset('dress.jpg'),
  Fashion: asset('dress.jpg'),
  Accessories: asset('bottle.jpg'),
  'Home & Kitchen': asset('bottle.jpg'),
  Home: asset('bottle.jpg'),
  Beauty: asset('skincare.jpg'),
  Books: asset('book.jpg'),
};
const imageByTitle = {
  'Aurora Noise-Cancelling Headphones': 'headphones.jpg',
  'Pulse Smartwatch': 'watch.jpg',
  'Nova Bluetooth Speaker': 'speaker.jpg',
  'PixelView 4K Monitor': 'monitor.jpg',
  'ZenBook Air Laptop': 'laptop.jpg',
  'SwiftBook Pro 15': 'laptop-pro.jpg',
  'Glacier X5 Smartphone': 'phone.jpg',
  'Lumen Mini Smartphone': 'phone-mini.jpg',
  'Everyday Oxford Shirt': 'shirt.jpg',
  'Canvas Weekend Jacket': 'jacket.jpg',
  'Linen Midi Dress': 'dress.jpg',
  'Satin Crossbody Bag': 'bag.jpg',
  'Cloud Knit Sneakers': 'sneakers.jpg',
  'Amber Pendant Necklace': 'necklace.jpg',
  'Stoneware Dinner Set': 'dinner.jpg',
  'BrewMate Coffee Press': 'coffee.jpg',
  'Luma Desk Lamp': 'lamp.jpg',
  'Haven Cotton Throw': 'bottle.jpg',
  'Botanical Face Serum': 'serum.jpg',
  'Daily Ritual Skincare Set': 'skincare-set.jpg',
  'The Small Joy Journal': 'journal.jpg',
  'Kitchen Garden Cookbook': 'cookbook.jpg',
  'Atlas Laptop Sleeve': 'sleeve.jpg',
  'Flow Stainless Bottle': 'bottle.jpg',
};
const imageForProduct = (title, category) => asset(imageByTitle[title] || imageForCategory[category]);

const catalog = [
  ['Aurora Noise-Cancelling Headphones', 'Electronics', 'Sonique', 4999, 'Immersive wireless audio with adaptive noise cancellation and a 30-hour battery.', 4.6, 842],
  ['Pulse Smartwatch', 'Electronics', 'Orbit', 3299, 'A bright AMOLED fitness companion with sleep tracking, GPS and message alerts.', 4.4, 391],
  ['Nova Bluetooth Speaker', 'Electronics', 'EchoNest', 2199, 'Room-filling sound in a compact, water-resistant speaker.', 4.5, 267],
  ['PixelView 4K Monitor', 'Electronics', 'Viewline', 18499, 'A color-rich 27-inch display for work, play and creative projects.', 4.7, 118],
  ['ZenBook Air Laptop', 'Laptops', 'Zenith', 62999, 'Lightweight performance, all-day battery life and a crisp 14-inch display.', 4.5, 204],
  ['SwiftBook Pro 15', 'Laptops', 'Northstar', 78999, 'Powerful everyday computing with a vivid screen and fast solid-state storage.', 4.6, 96],
  ['Glacier X5 Smartphone', 'Mobiles', 'Glacier', 28999, 'A fast 5G phone with a bright camera system and long-lasting battery.', 4.3, 512],
  ['Lumen Mini Smartphone', 'Mobiles', 'Lumen', 14999, 'A pocket-friendly phone with a smooth display and dependable performance.', 4.2, 730],
  ['Everyday Oxford Shirt', "Men's Fashion", 'Harbor & Co.', 1299, 'Soft cotton tailoring with a clean fit for weekdays and weekends.', 4.4, 321],
  ['Canvas Weekend Jacket', "Men's Fashion", 'Fieldwork', 2499, 'A durable lightweight layer with useful pockets and an easy silhouette.', 4.6, 187],
  ['Linen Midi Dress', "Women's Fashion", 'Mira Lane', 2199, 'Breathable linen blend with a relaxed waist and timeless midi length.', 4.5, 448],
  ['Satin Crossbody Bag', "Women's Fashion", 'Thread & Tide', 1799, 'A polished everyday bag with a structured shape and adjustable strap.', 4.3, 205],
  ['Cloud Knit Sneakers', 'Fashion', 'Stride', 2999, 'Cushioned knit sneakers designed for light steps and long days.', 4.7, 611],
  ['Amber Pendant Necklace', 'Accessories', 'Solara', 999, 'A delicate gold-tone pendant that adds a warm finish to any look.', 4.5, 172],
  ['Stoneware Dinner Set', 'Home & Kitchen', 'Clayhouse', 3499, 'A versatile 12-piece ceramic set made for everyday tables.', 4.6, 289],
  ['BrewMate Coffee Press', 'Home & Kitchen', 'BrewMate', 1299, 'Make a smooth, full-bodied brew with this easy-clean glass press.', 4.4, 366],
  ['Luma Desk Lamp', 'Home', 'Kindred', 1599, 'A warm, adjustable desk light for focused evenings and quiet reading.', 4.5, 147],
  ['Haven Cotton Throw', 'Home', 'Haven', 1899, 'A soft woven throw that brings texture and comfort to a sofa or bed.', 4.7, 238],
  ['Botanical Face Serum', 'Beauty', 'Verde Skin', 899, 'A lightweight hydrating serum with a fresh botanical finish.', 4.3, 563],
  ['Daily Ritual Skincare Set', 'Beauty', 'Moss & Moon', 1599, 'A simple three-step routine for clean, calm and moisturized skin.', 4.5, 311],
  ['The Small Joy Journal', 'Books', 'Paper Finch', 699, 'A guided journal for noticing good things and making space to think.', 4.8, 129],
  ['Kitchen Garden Cookbook', 'Books', 'Open Table', 1199, 'Seasonal recipes for simple, generous meals at home.', 4.6, 88],
  ['Atlas Laptop Sleeve', 'Accessories', 'Carrywell', 1199, 'Protective felt sleeve with a slim profile and soft lining.', 4.4, 201],
  ['Flow Stainless Bottle', 'Accessories', 'Everyday', 799, 'A leak-resistant insulated bottle that keeps drinks cool for hours.', 4.6, 497],
];

export const products = catalog.map(([title, category, brand, price, description, rating, reviewCount], index) => ({
  id: index + 1,
  title,
  description,
  price,
  originalPrice: Math.round(price * 1.2),
  discount: 17,
  rating,
  reviewCount,
  category,
  brand,
  image: imageForProduct(title, category),
  additionalImages: [imageForProduct(title, category), imageForProduct(title, category)],
  stock: 8 + (index % 17),
}));

export const categories = [...new Set(products.map((product) => product.category))];

export function getProduct(id) {
  return products.find((product) => String(product.id) === String(id));
}

export function searchProducts(query) {
  const term = query.trim().toLowerCase();
  if (!term) return products;
  return products.filter((product) => [product.title, product.brand, product.category, product.description]
    .some((field) => field.toLowerCase().includes(term)));
}
