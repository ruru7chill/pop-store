import { Product } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  // ALBUMS
  {
    id: 'bts-proof-std',
    name: 'BTS - Proof (Standard Edition)',
    category: 'album',
    group: 'BTS',
    price: 950000,
    stock: 12,
    maxStock: 25,
    image: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=400', // CD/Studio representation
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
    stock: 0, // OUT OF STOCK to test restock notification!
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
    stock: 100, // Pre-order has virtually unlimited stock simulation
    maxStock: 500,
    image: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&q=80&w=400',
    isPreOrder: true,
    preOrderEstimate: 'Estimated arrival in Indonesia: July 20, 2026 (3 weeks after official release on June 30, 2026)',
    releaseDate: '2026-06-30',
    description: 'The highly anticipated debut mini-album of rookie band Kickflip, packed with fresh skateboarding energies and high-bpm youthful pop-punk anthems!',
    features: ['Release Date: June 30, 2026', 'Photobook (96p)', 'CD-R & Lyrics Card', 'Kickflip Skate Sticker Sheet', 'Selfie Photocard (Random 2 of 12)', 'Preorder Exclusive Polaroid (First Press Only)']
  },

  // PHOTOCARDS
  {
    id: 'bp-jennie-exclusive_pc',
    name: 'BLACKPINK - Born Pink Exclusive Photocard (Jennie Ver)',
    category: 'photocard',
    group: 'BLACKPINK',
    price: 185000,
    stock: 0, // OUT OF STOCK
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

  // LIGHTSTICKS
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

  // MERCHANDISE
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
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=400', // hoodie representation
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
    image: 'https://images.unsplash.com/photo-1547447134-cd3f5c716030?auto=format&fit=crop&q=80&w=400', // skateboard decks
    isPreOrder: true,
    preOrderEstimate: 'Estimated arrival in Indonesia: August 18, 2026 (Authentic custom manufacturing 6 weeks after release)',
    releaseDate: '2026-07-10',
    description: 'Extremely rare official Kickflip skate deck, crafted from premium Canadian maple wood. Perfect for wall decoration or setting up your own skateboard.',
    features: ['Release Date: July 10, 2026', '7-ply premium Canadian Maple', 'Distinctive logo engraving back print', 'Double skateboard deck protective pouch', 'First press limited edition printed certificate of authenticity']
  }
];

export const KPOP_GROUPS = [
  'All Groups',
  'BTS',
  'BLACKPINK',
  'NCT',
  'Stray Kids',
  'Treasure',
  'ZEROBASEONE',
  'Kickflip'
];
