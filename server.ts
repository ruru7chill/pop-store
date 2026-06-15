import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Database for demonstration (highly robust full-stack state)
let productsList = [
  {
    id: 'bts-proof-std',
    name: 'BTS - Proof (Standard Edition)',
    category: 'album',
    group: 'BTS',
    price: 950000,
    stock: 12,
    maxStock: 25,
    image: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=400',
    isPreOrder: false,
    description: 'The definitive anthology album of BTS. Proof is a 3-CD anthology album that features three new tracks, alongside many of their past hits, unreleased demos, and solo/unit tracks.',
    features: ['3 Compact Discs', 'Outer Sleeve & Outer Box', 'The Art of Proof (132p)', 'Photograph Booklet (104p)', 'Epilogue Booklet (80p)', 'Lyrics Booklet (44p)', 'Photocard Set (7ea)', 'Exclusive Postcard', 'Limited Poster']
  },
  {
    id: 'nct-golden-age',
    name: 'NCT - Golden Age (Archiving Ver.)',
    category: 'album',
    group: 'NCT',
    price: 430000,
    stock: 8,
    maxStock: 15,
    image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=400',
    isPreOrder: false,
    description: 'The 4th album from NCT features contributions from all active sub-units (NCT 127, NCT DREAM, WayV, NCT U). It delivers rich musical dynamics celebrating their unified golden era.',
    features: ['Cover (Archiving Ver)', 'Photo Book (224p)', 'Bookmark (Random 1 of 20)', 'Sticker Set', 'Photocard (Random 1 of 20)', 'Folded Poster']
  },
  {
    id: 'skz-5-star-ltd',
    name: 'Stray Kids - 5-STAR (Limited Edition)',
    category: 'album',
    group: 'Stray Kids',
    price: 490000,
    stock: 0, // Out of stock to test stock notification
    maxStock: 10,
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=400',
    isPreOrder: false,
    description: 'The limited edition highly sought after 5-STAR album from Stray Kids, featuring title track S-Class. Fully loaded with exclusive limited edition features.',
    features: ['Photobook (104p)', 'CD-R', 'Photocards (Random 2 of 24)', 'OOTD Mini Poster', 'Sticker Pack (16 sheets)', 'Cartoon Postcard', 'Special Folded Poster', 'BCT Photocard']
  },
  {
    id: 'bp-born-pink',
    name: 'BLACKPINK - Born Pink Box Set (Pink Ver.)',
    category: 'album',
    group: 'BLACKPINK',
    price: 520000,
    stock: 15,
    maxStock: 20,
    image: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&q=80&w=400',
    isPreOrder: false,
    description: 'The historic second full album from BLACKPINK including smash hit singles Pink Venom and Shut Down. Comes in a magnificent premium matte textured box packaging.',
    features: ['Package Box (Pink Version)', 'Photobook (80p)', 'Envelope', 'CD-R', 'Accordeon Lyrics Paper', 'Large Photocard (1 of 4)', 'Postcard (1 of 4)', 'Instant Films (2 of 8)', 'Selfie Photocard (1 of 8)']
  },
  {
    id: 'zb1-youth-shade',
    name: 'ZEROBASEONE - Youth in the Shade (Artbook Ver.)',
    category: 'album',
    group: 'ZEROBASEONE',
    price: 380000,
    stock: 5,
    maxStock: 12,
    image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&q=80&w=400',
    isPreOrder: false,
    description: 'The sensational debut mini-album from Boys Planet global group ZeroBaseOne. An album about the radiant beauty of youth and the underlying instability beneath.',
    features: ['Artbook (112p)', 'CD-R', 'Photocard (Random 1 of 18)', 'Frame (Random 1 of 9)', 'Coaster (Random 1 of 9)', 'Bookmark Set', 'Folded Poster']
  },
  {
    id: 'kickflip-bounce-pre',
    name: 'Kickflip - The First Bounce (1st Mini Album) [PRE-ORDER]',
    category: 'album',
    group: 'Kickflip',
    price: 360000,
    stock: 100,
    maxStock: 500,
    image: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&q=80&w=400',
    isPreOrder: true,
    preOrderEstimate: 'Estimated arrival in Indonesia: July 20, 2026 (3 weeks after official release on June 30, 2026)',
    releaseDate: '2026-06-30',
    description: 'The highly anticipated debut mini-album of rookie band Kickflip, packed with fresh skateboarding energies and high-bpm youthful pop-punk anthems!',
    features: ['Release Date: June 30, 2026', 'Photobook (96p)', 'CD-R & Lyrics Card', 'Kickflip Skate Sticker Sheet', 'Selfie Photocard (Random 2 of 12)', 'Preorder Exclusive Polaroid (First Press Only)']
  },
  {
    id: 'bp-jennie-exclusive_pc',
    name: 'BLACKPINK - Born Pink Exclusive Photocard (Jennie Ver)',
    category: 'photocard',
    group: 'BLACKPINK',
    price: 185000,
    stock: 0, // Out of stock to test stock notification
    maxStock: 8,
    image: '/images/kpop_photocard.png',
    isPreOrder: false,
    description: 'An ultimate collectible. This exclusive photocard featuring Jennie was distributed solely during the VIP Born Pink World Tour soundcheck events.',
    features: ['Tour Soundcheck Exclusive VIP card', 'Durable holographic material', 'Premium back signature stamp', 'Packaged with ultra-thick acid-free magnetic toploader wrapper']
  },
  {
    id: 'treasure-haruto-reboot',
    name: 'Treasure - REBOOT Lucky Draw Special Photocard (Haruto)',
    category: 'photocard',
    group: 'Treasure',
    price: 150000,
    stock: 3,
    maxStock: 5,
    image: '/images/kpop_photocard.png',
    isPreOrder: false,
    description: 'Official YG Select REBOOT Era offline Lucky Draw photocard featuring Treasure member Haruto with his signature wink posture.',
    features: ['Lucky Draw YG exclusive Card', 'Holographic gloss surface finish', 'Ships with card sleeve & pink protective outer frame']
  },
  {
    id: 'nct-jaemin-dreamscape_pc',
    name: 'NCT DREAM - Dream()Scape Preorder Photocard (Jaemin Ver)',
    category: 'photocard',
    group: 'NCT',
    price: 135000,
    stock: 14,
    maxStock: 20,
    image: '/images/kpop_photocard.png',
    isPreOrder: true,
    preOrderEstimate: 'Estimated arrival in Indonesia: August 5, 2026 (Ships immediately from Seoul warehouse after store release)',
    releaseDate: '2026-07-15',
    description: 'Official Soundwave pre-order exclusive store benefit photocard featuring NCT member Jaemin holding a cute miniature plush doll.',
    features: ['Soundwave Event Photocard', 'High-definition luxury metallic matte finish', 'Double-sided colored signature layout']
  },
  {
    id: 'bts-army-bomb-v4',
    name: 'BTS - Official Lightstick Special Edition (Army Bomb Ver 4)',
    category: 'lightstick',
    group: 'BTS',
    price: 890000,
    stock: 9,
    maxStock: 15,
    image: '/images/bts_army_bomb.png',
    isPreOrder: false,
    description: 'The absolute essential for every ARMY. Features Bluetooth connection to coordinate color changes with stadium acoustics during concerts, compatible with smart apps.',
    features: ['BTS Light Stick Special Edition', 'Dust Bag & Strap', '7 Member Photocard Set Included', 'Official Hologram Guarantee Sticker', 'AAA battery battery slot (batteries not included)']
  },
  {
    id: 'skz-nachimbong-v2',
    name: 'Stray Kids - Official Lightstick Nachimbong Ver 2',
    category: 'lightstick',
    group: 'Stray Kids',
    price: 935000,
    stock: 6,
    maxStock: 10,
    image: '/images/skz_nachimbong.png',
    isPreOrder: false,
    description: 'The official Stray Kids light stick Version 2, featuring a beautifully redesigned futuristic compass frame, dynamic colors, customized LED display screen support.',
    features: ['Nachimbong Ver 2 Light Stick', 'Premium logo carrying sling strap', 'Original collectible outer box', 'Internal custom magnetic compass spinner mechanism']
  },
  {
    id: 'treasure-teulight-v2',
    name: 'Treasure - Official Lightstick Teu-Light Ver 2',
    category: 'lightstick',
    group: 'Treasure',
    price: 880000,
    stock: 14,
    maxStock: 20,
    image: '/images/treasure_teulight.png',
    isPreOrder: false,
    description: 'The original official Treasure lightstick. Shaped like a glorious jewel diamond, emitting brilliant bright treasure blue and white LED sparks.',
    features: ['Teu-light ver 2 device', 'Comfortable rubber wrist rest strap', 'YG authenticity card', 'Special sound-sync firmware support for live events']
  },
  {
    id: 'nct-jaehyun-plush',
    name: 'NCT - Jaehyun Mini Animal Mascot Plush Toy',
    category: 'merchandise',
    group: 'NCT',
    price: 350000,
    stock: 4,
    maxStock: 8,
    image: '/images/kpop_plush.png',
    isPreOrder: false,
    description: 'An adorably soft premium mini animal plush doll designed in likeness of Jaehyun’s signature adorable peach cheeks with matching mini knit hoodie accessory.',
    features: ['Plush keychain size (10cm tall)', 'Soft short high-pile premium fleece fabric', 'Removable custom-embroidered knitted peach hat']
  },
  {
    id: 'treasure-hoodie-reboot',
    name: 'Treasure - REBOOT Tour Official Oversized Overshirt Hoodie',
    category: 'merchandise',
    group: 'Treasure',
    price: 1150000,
    stock: 2,
    maxStock: 5,
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=400',
    isPreOrder: false,
    description: 'Get the exact street-wear oversized fit worn by the member line during their REBOOT in Asia tour encore. Super heavy fleece lining, perfect for indoor or event wear.',
    features: ['Heavyweight 100% Cotton (450GSM)', 'Dual metallic custom front zipper closures', 'Subtle glow-in-the-dark REBOOT logo on back', 'Unisex free oversize length']
  },
  {
    id: 'kickflip-skate-deck',
    name: 'Kickflip - "Rookie Velocity" Official Collector Skate Deck [PRE-ORDER]',
    category: 'merchandise',
    group: 'Kickflip',
    price: 1250000,
    stock: 10,
    maxStock: 20,
    image: 'https://images.unsplash.com/photo-1547447134-cd3f5c716030?auto=format&fit=crop&q=80&w=400',
    isPreOrder: true,
    preOrderEstimate: 'Estimated arrival in Indonesia: August 18, 2026 (Authentic custom manufacturing 6 weeks after release)',
    releaseDate: '2026-07-10',
    description: 'Extremely rare official Kickflip skate deck, crafted from premium Canadian maple wood. Perfect for wall decoration or setting up your own skateboard.',
    features: ['Release Date: July 10, 2026', '7-ply premium Canadian Maple', 'Distinctive logo engraving back print', 'Double skateboard deck protective pouch', 'First press limited edition printed certificate of authenticity']
  }
];

let ordersList: any[] = [];
let restockSubscriptions: any[] = [];
let pushNotifications: any[] = [
  {
    id: 'promo-1',
    title: '✨ Welcome to K-Pop Pastel Store!',
    message: 'Nikmati diskon 10% untuk pembelanjaan album pertama Anda dengan mendaftar hari ini!',
    type: 'success',
    createdAt: new Date().toISOString(),
    isRead: false
  },
  {
    id: 'promo-2',
    title: '🔥 Debut Rookie Kickflip!',
    message: 'Pre-order Album Mini ke-1 Kickflip "The First Bounce" telah dibuka! Jangan lewatkan item bonus first press eksklusif.',
    type: 'info',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    isRead: false
  }
];

// Lazy Gemini API Client Initialization
let geminiClientCache: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClientCache) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== 'MY_GEMINI_API_KEY' && key.trim() !== '') {
      try {
        geminiClientCache = new GoogleGenAI({
          apiKey: key,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build'
            }
          }
        });
        console.log('Gemini Native Client initialized successfully.');
      } catch (err) {
        console.error('Error initializing Gemini client:', err);
      }
    }
  }
  return geminiClientCache;
}

// RESTOCK SIMULATION UTILITY
function notifyProductRestocked(product: any) {
  // Find subscriptions
  const matched = restockSubscriptions.filter(s => s.productId === product.id);
  if (matched.length > 0) {
    // Generate Notification Alert
    const notificationId = 'alert-' + Math.random().toString(36).substr(2, 9);
    pushNotifications.unshift({
      id: notificationId,
      title: `⚡ BARANG TERFAVORIT KEMBALI READY!`,
      message: `Kabar gembira! "${product.name}" sekarang sudah restock kembali sebanyak ${product.stock} pcs. Amankan photocard/album favorit Anda sekarang sebelum ludes!`,
      type: 'alert',
      createdAt: new Date().toISOString(),
      isRead: false
    });
    console.log(`Pushed restock notification to ${matched.length} subscribers for ${product.name}`);
  }
}

// TIMELINE TRANSIT SIMULATOR for realistic order notifications
function startStatusSimulation(orderId: string) {
  console.log(`Starting status timeline simulator for order: ${orderId}`);

  // Sim: Paid (10 seconds)
  setTimeout(() => {
    const orderIndex = ordersList.findIndex(o => o.id === orderId);
    if (orderIndex !== -1) {
      ordersList[orderIndex].status = 'paid';
      pushNotifications.unshift({
        id: 'status-paid-' + orderId,
        title: '💳 Pembayaran Berhasil!',
        message: `Pembayaran untuk Pesanan #${orderId.substring(0, 8)} telah terverifikasi via ${ordersList[orderIndex].paymentMethod.toUpperCase()}.`,
        type: 'success',
        createdAt: new Date().toISOString(),
        isRead: false
      });
      console.log(`Order ${orderId} updated to: paid`);
    }
  }, 10000);

  // Sim: Processing (25 seconds)
  setTimeout(() => {
    const orderIndex = ordersList.findIndex(o => o.id === orderId);
    if (orderIndex !== -1 && ordersList[orderIndex].status === 'paid') {
      ordersList[orderIndex].status = 'processing';
      pushNotifications.unshift({
        id: 'status-proc-' + orderId,
        title: '📦 Pesanan Sedang Diproses',
        message: `Pesanan #${orderId.substring(0, 8)} sedang dikemas rapi dengan double bubble wrap oleh tim logistik kami di Jakarta Pusat.`,
        type: 'info',
        createdAt: new Date().toISOString(),
        isRead: false
      });
      console.log(`Order ${orderId} updated to: processing`);
    }
  }, 25000);

  // Sim: Shipped (45 seconds)
  setTimeout(() => {
    const orderIndex = ordersList.findIndex(o => o.id === orderId);
    if (orderIndex !== -1 && ordersList[orderIndex].status === 'processing') {
      const trackingTypeStr = ordersList[orderIndex].items.some((i: any) => i.isPreOrder) ? 'Pre-Order Cargo' : 'J&T Express';
      const trackingRes = 'JP' + Math.floor(100000000 + Math.random() * 900000000);
      ordersList[orderIndex].status = 'shipped';
      ordersList[orderIndex].trackingNumber = trackingRes;
      pushNotifications.unshift({
        id: 'status-ship-' + orderId,
        title: '🚚 Pesanan Telah Dikirim!',
        message: `Hore! Pesanan #${orderId.substring(0, 8)} telah dikirim menggunakan @${trackingTypeStr}. Resi pelacakan Anda: ${trackingRes}`,
        type: 'success',
        createdAt: new Date().toISOString(),
        isRead: false
      });
      console.log(`Order ${orderId} updated to: shipped`);
    }
  }, 45000);

  // Sim: Delivered (70 seconds)
  setTimeout(() => {
    const orderIndex = ordersList.findIndex(o => o.id === orderId);
    if (orderIndex !== -1 && ordersList[orderIndex].status === 'shipped') {
      ordersList[orderIndex].status = 'delivered';
      pushNotifications.unshift({
        id: 'status-delv-' + orderId,
        title: '🎁 Pesanan Tiba di Alamat!',
        message: `Paket Pesanan #${orderId.substring(0, 8)} Anda telah berhasil diterima. Selamat unboxing merch kesayangan Anda!`,
        type: 'success',
        createdAt: new Date().toISOString(),
        isRead: false
      });
      console.log(`Order ${orderId} updated to: delivered`);
    }
  }, 70000);
}

// --- API ENDPOINTS ---

// GET PROD
app.get('/api/products', (req, res) => {
  res.json({ products: productsList });
});

// RESTOCK PRODUCT (Simulate restock to test alert)
app.post('/api/products/:id/restock', (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;
  const restockQty = Number(quantity) || 10;
  
  const product = productsList.find(p => p.id === id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  const wasOutOfStock = product.stock === 0;
  product.stock += restockQty;
  if (product.stock > product.maxStock) {
    product.maxStock = product.stock;
  }
  
  if (wasOutOfStock && product.stock > 0) {
    notifyProductRestocked(product);
  }
  
  res.json({ success: true, product });
});

// CREATE RESTOCK REQUEST
app.post('/api/restock-alert', (req, res) => {
  const { productId, productName, email, phone, kpopGroup } = req.body;
  
  if (!productId || !email) {
    return res.status(400).json({ error: 'Missing parameters' });
  }
  
  const sub = {
    id: 'sub-' + Math.random().toString(36).substr(2, 9),
    productId,
    productName,
    email,
    phone: phone || '-',
    createdAt: new Date().toISOString()
  };
  
  restockSubscriptions.push(sub);
  
  res.json({ success: true, subscription: sub });
});

// GET NOTIFICATION
app.get('/api/notifications', (req, res) => {
  res.json({ notifications: pushNotifications });
});

// CLEAR / READ NOTIFICATION
app.post('/api/notifications/read', (req, res) => {
  pushNotifications.forEach(n => n.isRead = true);
  res.json({ success: true });
});

// READ SINGLE NOTIFICATION
app.post('/api/notifications/:id/read', (req, res) => {
  const { id } = req.params;
  const n = pushNotifications.find(x => x.id === id);
  if (n) {
    n.isRead = true;
  }
  res.json({ success: true });
});

// GET ORDERS
app.get('/api/orders', (req, res) => {
  res.json({ orders: ordersList });
});

// POST CREATE ORDER
app.post('/api/orders', (req, res) => {
  const { user, items, totalPrice, paymentMethod } = req.body;
  
  // Mandatory check: register/profile fields must be complete before creating order
  if (!user || !user.name || !user.email || !user.phone || !user.shippingAddress) {
    return res.status(400).json({ error: 'Registrasi wajib! Harap lengkapi Nama, Email, Telepon, dan Alamat Pengiriman.' });
  }
  
  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'Keranjang belanja Anda kosong!' });
  }
  
  // Verify & subtract stock
  for (const item of items) {
    const product = productsList.find(p => p.id === item.productId);
    if (!product) {
      return res.status(404).json({ error: `Barang "${item.name}" tidak ditemukan` });
    }
    if (!product.isPreOrder && product.stock < item.quantity) {
      return res.status(400).json({ error: `Maaf, stok untuk "${product.name}" tidak mencukupi (Tersisa: ${product.stock} pcs).` });
    }
  }
  
  // Actually subtract stock for in-stock items
  for (const item of items) {
    const product = productsList.find(p => p.id === item.productId);
    if (product && !product.isPreOrder) {
      product.stock -= item.quantity;
    }
  }
  
  // Check if order contains pre-order items to calculate transparent delivery estimate
  const hasPreOrder = items.some((i: any) => i.isPreOrder);
  const deliveryEstimate = hasPreOrder 
    ? 'Pesanan Pre-Order akan dikirim dalam estimasi 3-4 minggu berdasarkan detail rilis album.' 
    : 'Pengiriman Reguler J&T Cargo / JNE, estimasi tiba dalam waktu 2-3 hari kerja.';

  const newOrder = {
    id: 'KPS-' + Math.floor(100000 + Math.random() * 900000),
    user,
    items,
    totalPrice,
    status: 'pending_payment',
    paymentMethod,
    paymentConfirmed: false,
    createdAt: new Date().toISOString(),
    deliveryEstimate
  };
  
  ordersList.unshift(newOrder);
  
  // Add checkout notification
  pushNotifications.unshift({
    id: 'order-create-' + newOrder.id,
    title: '🛒 Pesanan Baru Dibuat!',
    message: `Pesanan #${newOrder.id.substring(4)} berhasil diajukan. Selesaikan pembayaran dengan ${paymentMethod.toUpperCase()} segera.`,
    type: 'info',
    createdAt: new Date().toISOString(),
    isRead: false
  });
  
  // Run status simulator trigger
  startStatusSimulation(newOrder.id);
  
  res.json({ success: true, order: newOrder });
});

// SIMULATE MANUAL PAYMENT CONFIRMATION BY USER IN UI
app.post('/api/orders/:id/pay', (req, res) => {
  const { id } = req.params;
  const orderIndex = ordersList.findIndex(o => o.id === id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  ordersList[orderIndex].paymentConfirmed = true;
  ordersList[orderIndex].status = 'paid';
  
  pushNotifications.unshift({
    id: 'pay-manual-' + id,
    title: '✅ Pembayaran Dikonfirmasi!',
    message: `Terima kasih! Pembayaran untuk Pesanan #${id.substring(4)} telah sukses dikonfirmasi oleh sistem.`,
    type: 'success',
    createdAt: new Date().toISOString(),
    isRead: false
  });
  
  res.json({ success: true, order: ordersList[orderIndex] });
});

// INTEGRATED AI CUSTOMER SUPPORT CHAT ENDPOINT (Gemini API 3.5-flash)
app.post('/api/chat', async (req, res) => {
  const { messages } = req.body;
  if (!messages || messages.length === 0) {
    return res.status(400).json({ error: 'Pesan chat kosong.' });
  }
  
  const lastUserMessage = messages[messages.length - 1].text;
  
  // Check if native client is active
  const ai = getGeminiClient();
  if (ai) {
    try {
      console.log(`Sending user prompt to Gemini: "${lastUserMessage}"`);
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: lastUserMessage,
        config: {
          systemInstruction: 'Anda adalah Asisten Dukungan Pelanggan K-Pop Pastel Store yang sangat ramah, suportif, dan informatif. Jawab pertanyaan pengguna dengan sopan dalam Bahasa Indonesia yang kasual. Anda sangat berpengetahuan tentang album, photocard, lightstick, preorder, biaya pengiriman, status stock barang dari grup idol populer seperti BTS, BLACKPINK, Stray Kids, NCT, Treasure, Zerobaseone, dan band baru Kickflip. Informasikan pengguna bahwa pre-order membutuhkan sekitar 3-4 minggu untuk tiba. Selesaikan dengan bahasa fandom yang ceria (seperti menyertakan stiker teks imut, hati pastel, dll). Jangan pernah keluar dari karakter Anda sebagai pelayan K-Pop store.'
        }
      });
      
      const reply = response.text || 'Ada hal imut lainnya yang bisa dibantu hari ini, Chingu? 💕';
      return res.json({ reply: reply.trim() });
    } catch (err: any) {
      console.error('Error calling Gemini API:', err);
      // Fail gracefully and fall back to rules
    }
  }
  
  // INTELLIGENT RULE-BASED CUSTOMER SUPPORT CHATBACK (Strict Fallback to keep everything functional without keys)
  const lowerMsg = lastUserMessage.toLowerCase();
  let reply = '';
  
  if (lowerMsg.includes('pre-order') || lowerMsg.includes('preorder') || lowerMsg.includes('po')) {
    reply = 'Halo Chingu! 🌸 Untuk sistem pre-order di kpop store kami sangat transparan ya! Estimasi waktu pengiriman adalah sekitar 3-4 minggu setelah rilis resmi di Korea Selatan. Kami selalu mengirimkan nomor resi real-time setelah barang tiba di warehouse dan siap kirim ke alamatmu! 😊 Ada album/merch yang sedang kamu incar?';
  } else if (lowerMsg.includes('stok') || lowerMsg.includes('ready') || lowerMsg.includes('habis') || lowerMsg.includes('restock')) {
    reply = 'Hai Chingu! 🦄 K-Pop Store kami menggunakan sistem stok real-time yang terupdate otomatis di katalog. Jika barang bertuliskan "Habis", kamu bisa klik tombol "Notifikasi Restock" di detail produk lalu masukkan nomor HP/Email-mu. Begitu barang kami restock dari Korea, kamu akan langsung mendapat notifikasi push instan! Praktis banget kan~ 💕';
  } else if (lowerMsg.includes('bayar') || lowerMsg.includes('rekening') || lowerMsg.includes('pembayaran') || lowerMsg.includes('gopay') || lowerMsg.includes('dana')) {
    reply = 'Pertanyaan bagus, Chingu! Card payment/digital wallet kami sangat aman dan mendukung metode lokal lengkap: GoPay, OVO, Dana, ShopeePay, QRIS instan, dan Virtual Account (BCA/Mandiri). Pembayaran akan terverifikasi secara real-time otomatis, sehingga kamu tidak perlu kirim struk manual! 💳✨';
  } else if (lowerMsg.includes('nct') || lowerMsg.includes('dream') || lowerMsg.includes('127')) {
    reply = 'Wah, sesama NCTzen! 💚 Kebetulan kami punya album terbaru "Golden Age (Archiving Ver)" yang masih ready stock, dan juga pre-order benefit photocard Jaemin yang imut abis! Yuk masukkan ke keranjang belanjaanmu sekarang juga sebelum kehabisan slot~ 😉';
  } else if (lowerMsg.includes('kickflip')) {
    reply = 'OMG, kamu stan Kickflip juga?! 🛹 Rookie band yang satu ini emang lagi naik daun banget! Kami sedang membuka pre-order spesial untuk Mini Album ke-1 mereka "The First Bounce" lengkap dengan first press benefit sticker sheet dan poster. Serta ada Collector Skate Deck super eksklusif! Preorder sekarang yuk! ✨';
  } else if (lowerMsg.includes('bts') || lowerMsg.includes('army') || lowerMsg.includes('proof')) {
    reply = 'Borahae, ARMY! 💜 Kami menyediakan Album Legendaris "BTS - Proof (Standard Edition)" 3 CD komplit, serta Army Bomb official Ver 4 dengan Bluetooth sync yang siap diajak bising di konser! Semuanya original dan bersertifikat ya!';
  } else if (lowerMsg.includes('halo') || lowerMsg.includes('hai') || lowerMsg.includes('p') || lowerMsg.includes('pagi') || lowerMsg.includes('siang') || lowerMsg.includes('sore') || lowerMsg.includes('malam')) {
    reply = 'Halo Chingu! Selamat datang di K-Pop Pastel Store Support! 🦋 Aku adalah asisten AI pribadimu yang siap membantu memberikan informasi stok real-time, status pre-order, panduan pembayaran digital, atau melacak paket kirimanmu. Ada yang bisa dibantu? 💕';
  } else {
    reply = 'Terima kasih banyak pertanyaannya, Chingu! 💕 Aku asisten K-Pop Pastel Store merekomendasikanmu untuk mengecek produk pre-order terbaru kami dari NCT dan Kickflip, atau mendaftarkan restock alert di album Stray Kids 5-STAR yang sedang hits. Ada hal lain yang bisa kami bantu? ✨';
  }
  
  res.json({ reply });
});

// VITE MIDDLEWARE SETUP FOR FULL STACK APPS WITH CLIENT BUILD SERVING

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[K-Pop FullStack Server] running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
