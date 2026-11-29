const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_FILE = path.join(DATA_DIR, 'kitemeals_db.json');

// Default initial state
const defaultState = {
  system_settings: {
    platform_name: "Kite Meals",
    client_name: "Ranjith Kumar",
    city: "Warangal",
    state: "Telangana",
    support_phone: "+91 870 245 8900",
    support_email: "support@kitemeals.in",
    fssai_license: "13624012000456",
    address: "Kite Meals HQ, Near Public Gardens, Hanamkonda, Warangal, Telangana - 506001",
    base_delivery_charge: 35,
    free_delivery_threshold: 499,
    tax_rate_percent: 5,
    platform_fee: 5,
    order_timeout_seconds: 45
  },
  delivery_zones: [
    { id: "zone-1", name: "Hanamkonda", pincodes: ["506001"], delivery_fee: 25, is_active: true },
    { id: "zone-2", name: "Kazipet", pincodes: ["506003"], delivery_fee: 30, is_active: true },
    { id: "zone-3", name: "Subedari", pincodes: ["506001"], delivery_fee: 25, is_active: true },
    { id: "zone-4", name: "Nakkalagutta", pincodes: ["506001"], delivery_fee: 25, is_active: true },
    { id: "zone-5", name: "Hunter Road", pincodes: ["506002"], delivery_fee: 35, is_active: true },
    { id: "zone-6", name: "Waddepally", pincodes: ["506370"], delivery_fee: 35, is_active: true },
    { id: "zone-7", name: "Kishanpura", pincodes: ["506001"], delivery_fee: 25, is_active: true },
    { id: "zone-8", name: "Warangal City / Girmajipet", pincodes: ["506002"], delivery_fee: 40, is_active: true }
  ],
  users: [],
  restaurants: [],
  menu_categories: [],
  menu_items: [],
  orders: [],
  delivery_assignments: [],
  otp_records: [],
  coupons: [],
  banners: [],
  reviews: [],
  support_tickets: [],
  audit_logs: []
};

class Database {
  constructor() {
    this.data = this.load();
    if (!this.data.users || this.data.users.length === 0) {
      this.seedInitialData();
    }
  }

  load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf8');
        return JSON.parse(raw);
      }
    } catch (err) {
      console.error('Error reading database file, using defaults:', err);
    }
    return JSON.parse(JSON.stringify(defaultState));
  }

  save() {
    try {
      const tempPath = `${DB_FILE}.tmp`;
      fs.writeFileSync(tempPath, JSON.stringify(this.data, null, 2), 'utf8');
      fs.renameSync(tempPath, DB_FILE);
    } catch (err) {
      console.error('Error saving database:', err);
    }
  }

  seedInitialData() {
    console.log('Seeding initial Kite Meals Warangal data...');
    const salt = bcrypt.genSaltSync(10);
    const hashPassword = (pw) => bcrypt.hashSync(pw, salt);

    // Users
    this.data.users = [
      {
        id: "usr-admin-1",
        name: "Ranjith Kumar (Admin)",
        email: "admin@kitemeals.in",
        password_hash: hashPassword("admin123"),
        role: "admin",
        phone: "+91 98480 12345",
        status: "active",
        created_at: new Date().toISOString()
      },
      {
        id: "usr-rest-1",
        name: "Suresh Reddy (Kakatiya Military)",
        email: "kakatiya@kitemeals.in",
        password_hash: hashPassword("rest123"),
        role: "restaurant",
        phone: "+91 98480 23456",
        status: "active",
        created_at: new Date().toISOString()
      },
      {
        id: "usr-rest-2",
        name: "Venkatesh Rao (Subedari Tiffins)",
        email: "subedari@kitemeals.in",
        password_hash: hashPassword("rest123"),
        role: "restaurant",
        phone: "+91 98480 34567",
        status: "active",
        created_at: new Date().toISOString()
      },
      {
        id: "usr-rest-3",
        name: "Mohammed Farhan (Thousand Pillars Biryani)",
        email: "thousandpillars@kitemeals.in",
        password_hash: hashPassword("rest123"),
        role: "restaurant",
        phone: "+91 98480 45678",
        status: "active",
        created_at: new Date().toISOString()
      },
      {
        id: "usr-partner-1",
        name: "Ravi Teja",
        email: "ravi.rider@kitemeals.in",
        password_hash: hashPassword("partner123"),
        role: "delivery_partner",
        phone: "+91 97000 11111",
        vehicle_type: "Hero Splendor (TS 03 EA 4589)",
        status: "active",
        is_online: true,
        current_zone: "Hanamkonda",
        rating: 4.85,
        total_deliveries: 420,
        earnings_today: 450,
        created_at: new Date().toISOString()
      },
      {
        id: "usr-partner-2",
        name: "Karthik Goud",
        email: "karthik.rider@kitemeals.in",
        password_hash: hashPassword("partner123"),
        role: "delivery_partner",
        phone: "+91 97000 22222",
        vehicle_type: "Honda Activa (TS 03 EB 7821)",
        status: "active",
        is_online: true,
        current_zone: "Subedari",
        rating: 4.9,
        total_deliveries: 310,
        earnings_today: 320,
        created_at: new Date().toISOString()
      },
      {
        id: "usr-cust-1",
        name: "Sneha Sharma",
        email: "customer@kitemeals.in",
        password_hash: hashPassword("customer123"),
        role: "customer",
        phone: "+91 91234 56789",
        status: "active",
        addresses: [
          {
            id: "addr-1",
            title: "Home",
            area: "Hanamkonda",
            street: "Flat 302, Kakatiya Residency, Near Collectorate",
            landmark: "Opposite Asian Sridevi Mall",
            pincode: "506001",
            is_default: true
          },
          {
            id: "addr-2",
            title: "Office",
            area: "Kazipet",
            street: "Tech Hub, Railway Colony Road",
            landmark: "Near Kazipet Junction",
            pincode: "506003",
            is_default: false
          }
        ],
        created_at: new Date().toISOString()
      }
    ];

    // Restaurants - Realistic Warangal restaurants clearly tagged Demo Restaurant / Sample Menu
    this.data.restaurants = [
      {
        id: "rest-1",
        name: "Kakatiya Military Hotel",
        slug: "kakatiya-military-hotel",
        owner_user_id: "usr-rest-1",
        tagline: "Authentic Telangana Mutton, Bagara Rice & Warangal Spices",
        description: "A cherished Warangal culinary landmark known for hearty Telangana non-veg curries, aromatic Bagara rice, and rich country chicken gravies cooked with freshly ground spices.",
        phone: "+91 870 256 1234",
        email: "kakatiya@kitemeals.in",
        address: "Near Kakatiya University Cross Road, Hanamkonda, Warangal",
        zone: "Hanamkonda",
        lat: 18.0134,
        lng: 79.5512,
        image_url: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80",
        banner_url: "https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&q=80",
        cuisines: ["Telangana", "Biryani", "South Indian", "Military"],
        avg_rating: 4.7,
        rating_count: 840,
        cost_for_two: 450,
        delivery_time_mins: "25-35",
        is_veg_only: false,
        is_open: true,
        is_accepting_orders: true,
        is_demo: true,
        is_local_favourite: true,
        is_popular: true,
        delivery_radius_km: 10,
        packaging_charge: 20,
        opening_hours: "11:30 AM - 11:00 PM",
        created_at: new Date().toISOString()
      },
      {
        id: "rest-2",
        name: "Subedari Tiffin House",
        slug: "subedari-tiffin-house",
        owner_user_id: "usr-rest-2",
        tagline: "Crisp Ghee Karam Dosas, MLA Pesarattu & Hot Filter Coffee",
        description: "Warangal's go-to morning and evening breakfast destination. Famous for melting Ghee Podi Dosas, Upma Pesarattu, fresh steaming Idlis, and authentic South Indian tiffins.",
        phone: "+91 870 257 5678",
        email: "subedari@kitemeals.in",
        address: "Court Road, Subedari, Hanamkonda, Warangal",
        zone: "Subedari",
        lat: 18.0055,
        lng: 79.5689,
        image_url: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=800&q=80",
        banner_url: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=1200&q=80",
        cuisines: ["South Indian", "Tiffins", "Vegetarian", "Beverages"],
        avg_rating: 4.6,
        rating_count: 1120,
        cost_for_two: 200,
        delivery_time_mins: "20-30",
        is_veg_only: true,
        is_open: true,
        is_accepting_orders: true,
        is_demo: true,
        is_local_favourite: true,
        is_popular: true,
        delivery_radius_km: 8,
        packaging_charge: 15,
        opening_hours: "6:30 AM - 10:30 PM",
        created_at: new Date().toISOString()
      },
      {
        id: "rest-3",
        name: "Thousand Pillars Biryani & Grill",
        slug: "thousand-pillars-biryani",
        owner_user_id: "usr-rest-3",
        tagline: "Slow-Cooked Dum Biryanis & Charcoal Tandoori Kebabs",
        description: "Named after the historic landmark, serving royal Dum Biryanis layered with saffron basmati rice, tender marinated meats, and smoky tandoori platters.",
        phone: "+91 870 244 8899",
        email: "thousandpillars@kitemeals.in",
        address: "Main Road, Near Kazipet Junction, Kazipet, Warangal",
        zone: "Kazipet",
        lat: 17.9812,
        lng: 79.5245,
        image_url: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&q=80",
        banner_url: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=1200&q=80",
        cuisines: ["Biryani", "Mughlai", "North Indian", "Kebabs"],
        avg_rating: 4.5,
        rating_count: 670,
        cost_for_two: 500,
        delivery_time_mins: "30-40",
        is_veg_only: false,
        is_open: true,
        is_accepting_orders: true,
        is_demo: true,
        is_local_favourite: true,
        is_popular: true,
        delivery_radius_km: 12,
        packaging_charge: 25,
        opening_hours: "12:00 PM - 11:30 PM",
        created_at: new Date().toISOString()
      },
      {
        id: "rest-4",
        name: "Nakkalagutta Bakers & Pizzeria",
        slug: "nakkalagutta-bakers",
        owner_user_id: "usr-admin-1",
        tagline: "Hand-tossed Gourmet Pizzas, Burgers & Artisan Pastries",
        description: "Trendy comfort cafe offering freshly baked sourdough pizzas, loaded smash burgers, artisan milkshakes, and signature pastries.",
        phone: "+91 870 254 9900",
        email: "bakers@kitemeals.in",
        address: "Nakkalagutta Main Road, Hanamkonda, Warangal",
        zone: "Nakkalagutta",
        lat: 18.0089,
        lng: 79.5621,
        image_url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80",
        banner_url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80",
        cuisines: ["Pizza", "Burgers", "Desserts", "Beverages"],
        avg_rating: 4.4,
        rating_count: 490,
        cost_for_two: 400,
        delivery_time_mins: "25-35",
        is_veg_only: false,
        is_open: true,
        is_accepting_orders: true,
        is_demo: true,
        is_local_favourite: false,
        is_popular: true,
        delivery_radius_km: 8,
        packaging_charge: 20,
        opening_hours: "11:00 AM - 11:00 PM",
        created_at: new Date().toISOString()
      },
      {
        id: "rest-5",
        name: "Godavari Ruchulu",
        slug: "godavari-ruchulu",
        owner_user_id: "usr-admin-1",
        tagline: "Traditional Andhra & Telangana Pure Veg Meals & Thalis",
        description: "Authentic South Indian pure vegetarian meals served with steaming rice, pure ghee, gun powder (kandi podi), gongura pacchadi, and rich avakai.",
        phone: "+91 870 252 3344",
        email: "godavari@kitemeals.in",
        address: "Hunter Road, Opp Kakatiya Medical College, Warangal",
        zone: "Hunter Road",
        lat: 17.9945,
        lng: 79.5810,
        image_url: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80",
        banner_url: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=1200&q=80",
        cuisines: ["South Indian", "Meals", "Vegetarian", "Thalis"],
        avg_rating: 4.6,
        rating_count: 530,
        cost_for_two: 300,
        delivery_time_mins: "25-30",
        is_veg_only: true,
        is_open: true,
        is_accepting_orders: true,
        is_demo: true,
        is_local_favourite: true,
        is_popular: false,
        delivery_radius_km: 9,
        packaging_charge: 15,
        opening_hours: "11:30 AM - 10:30 PM",
        created_at: new Date().toISOString()
      }
    ];

    // Menu Categories
    this.data.menu_categories = [
      // Rest 1: Kakatiya Military Hotel
      { id: "cat-1-1", restaurant_id: "rest-1", name: "Telangana Non-Veg Specials", display_order: 1, is_active: true },
      { id: "cat-1-2", restaurant_id: "rest-1", name: "Bagara Rice & Biryanis", display_order: 2, is_active: true },
      { id: "cat-1-3", restaurant_id: "rest-1", name: "Starters & Fries", display_order: 3, is_active: true },
      { id: "cat-1-4", restaurant_id: "rest-1", name: "Breads & Combos", display_order: 4, is_active: true },

      // Rest 2: Subedari Tiffin House
      { id: "cat-2-1", restaurant_id: "rest-2", name: "Signature Dosas", display_order: 1, is_active: true },
      { id: "cat-2-2", restaurant_id: "rest-2", name: "Classic Tiffins", display_order: 2, is_active: true },
      { id: "cat-2-3", restaurant_id: "rest-2", name: "Snacks & Savouries", display_order: 3, is_active: true },
      { id: "cat-2-4", restaurant_id: "rest-2", name: "Hot & Cold Beverages", display_order: 4, is_active: true },

      // Rest 3: Thousand Pillars Biryani
      { id: "cat-3-1", restaurant_id: "rest-3", name: "Royal Dum Biryanis", display_order: 1, is_active: true },
      { id: "cat-3-2", restaurant_id: "rest-3", name: "Tandoori Kebabs & Platters", display_order: 2, is_active: true },
      { id: "cat-3-3", restaurant_id: "rest-3", name: "Mughlai Curries", display_order: 3, is_active: true },

      // Rest 4: Nakkalagutta Bakers
      { id: "cat-4-1", restaurant_id: "rest-4", name: "Hand-Crafted Pizzas", display_order: 1, is_active: true },
      { id: "cat-4-2", restaurant_id: "rest-4", name: "Juicy Burgers & Fries", display_order: 2, is_active: true },
      { id: "cat-4-3", restaurant_id: "rest-4", name: "Desserts & Shakes", display_order: 3, is_active: true },

      // Rest 5: Godavari Ruchulu
      { id: "cat-5-1", restaurant_id: "rest-5", name: "Traditional Meals & Thalis", display_order: 1, is_active: true },
      { id: "cat-5-2", restaurant_id: "rest-5", name: "Telugu Veg Curries", display_order: 2, is_active: true },
      { id: "cat-5-3", restaurant_id: "rest-5", name: "Rice Specials", display_order: 3, is_active: true }
    ];

    // Menu Items
    this.data.menu_items = [
      // Rest 1: Kakatiya Military Hotel
      {
        id: "item-101",
        restaurant_id: "rest-1",
        category_id: "cat-1-1",
        name: "Warangal Country Chicken Curry (Natu Kodi)",
        description: "Tender country chicken simmered in stone-ground Telangana spices, poppy seeds, and fresh curry leaves. Best paired with Bagara rice.",
        price: 280,
        is_veg: false,
        image_url: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=500&q=80",
        is_available: true,
        prep_time_mins: 20,
        has_variants: true,
        variants: [
          { name: "Regular Portion (Serves 1-2)", price: 280 },
          { name: "Family Pack (Serves 3-4)", price: 490 }
        ],
        addons: [
          { name: "Extra Spices (Spicy)", price: 0 },
          { name: "Extra Curry Gravy", price: 40 }
        ]
      },
      {
        id: "item-102",
        restaurant_id: "rest-1",
        category_id: "cat-1-1",
        name: "Telangana Mutton Curry (Gaddi Mutton)",
        description: "Succulent mutton pieces slow-cooked with charred onions, ginger-garlic paste, and traditional regional spices.",
        price: 340,
        is_veg: false,
        image_url: "https://images.unsplash.com/photo-1545247181-516773cae754?w=500&q=80",
        is_available: true,
        prep_time_mins: 25,
        has_variants: true,
        variants: [
          { name: "Regular Portion", price: 340 },
          { name: "Large Portion", price: 580 }
        ],
        addons: [
          { name: "Add Bone Marrow Piece", price: 50 },
          { name: "Extra Salan", price: 30 }
        ]
      },
      {
        id: "item-103",
        restaurant_id: "rest-1",
        category_id: "cat-1-2",
        name: "Signature Bagara Rice",
        description: "Fragrant seasoned basmati rice cooked with whole spices, mint, coriander, and caramelized shallots.",
        price: 140,
        is_veg: true,
        image_url: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=500&q=80",
        is_available: true,
        prep_time_mins: 15,
        has_variants: false,
        variants: [],
        addons: [
          { name: "Add Pure Ghee Topping", price: 25 },
          { name: "Onion Raita", price: 20 }
        ]
      },
      {
        id: "item-104",
        restaurant_id: "rest-1",
        category_id: "cat-1-2",
        name: "Warangal Chicken Dum Biryani",
        description: "Flavourful dum biryani prepared with tender chicken chunks, aromatic basmati rice, mint, and fried onions. Served with Mirchi ka Salan and Raita.",
        price: 240,
        is_veg: false,
        image_url: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&q=80",
        is_available: true,
        prep_time_mins: 20,
        has_variants: true,
        variants: [
          { name: "Single Pack", price: 240 },
          { name: "Jumbo Pack (Serves 2)", price: 420 }
        ],
        addons: [
          { name: "Extra Boiled Egg", price: 15 },
          { name: "Double Masala", price: 30 }
        ]
      },
      {
        id: "item-105",
        restaurant_id: "rest-1",
        category_id: "cat-1-3",
        name: "Chicken 65 (Military Style)",
        description: "Crisp fried boneless chicken bites tossed with fresh curry leaves, green chillies, and crushed black pepper.",
        price: 220,
        is_veg: false,
        image_url: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=500&q=80",
        is_available: true,
        prep_time_mins: 15,
        has_variants: false,
        variants: [],
        addons: []
      },

      // Rest 2: Subedari Tiffin House
      {
        id: "item-201",
        restaurant_id: "rest-2",
        category_id: "cat-2-1",
        name: "Ghee Karam Dosa (Red Chutney)",
        description: "Crispy golden crepe smeared with spicy red chilli garlic chutney, roasted gram powder, and a generous dollop of pure desi ghee.",
        price: 85,
        is_veg: true,
        image_url: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500&q=80",
        is_available: true,
        prep_time_mins: 12,
        has_variants: false,
        variants: [],
        addons: [
          { name: "Extra Desi Ghee", price: 20 },
          { name: "Extra Podi Powder", price: 15 }
        ]
      },
      {
        id: "item-202",
        restaurant_id: "rest-2",
        category_id: "cat-2-1",
        name: "MLA Upma Pesarattu",
        description: "Nutritious whole green gram (moong dal) crepe stuffed with piping hot semolina upma, chopped ginger, and onions. Served with allam chutney.",
        price: 95,
        is_veg: true,
        image_url: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=500&q=80",
        is_available: true,
        prep_time_mins: 15,
        has_variants: false,
        variants: [],
        addons: [
          { name: "Extra Ginger Chutney", price: 15 }
        ]
      },
      {
        id: "item-203",
        restaurant_id: "rest-2",
        category_id: "cat-2-2",
        name: "Button Sambar Idli (Ghee Dipped)",
        description: "Plump mini idlis immersed in piping hot, aromatic lentil sambar, garnished with cilantro and pure melted ghee.",
        price: 75,
        is_veg: true,
        image_url: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500&q=80",
        is_available: true,
        prep_time_mins: 10,
        has_variants: false,
        variants: [],
        addons: []
      },
      {
        id: "item-204",
        restaurant_id: "rest-2",
        category_id: "cat-2-4",
        name: "Authentic Degree Filter Coffee",
        description: "Frothy, rich South Indian chicory-blend coffee brewed fresh and served in traditional style.",
        price: 40,
        is_veg: true,
        image_url: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&q=80",
        is_available: true,
        prep_time_mins: 5,
        has_variants: false,
        variants: [],
        addons: []
      },

      // Rest 3: Thousand Pillars Biryani & Grill
      {
        id: "item-301",
        restaurant_id: "rest-3",
        category_id: "cat-3-1",
        name: "Special Mutton Dum Biryani",
        description: "Signature Hyderabadi-Warangal style kacchi dum biryani with marinated tender goat meat, saffron, kewra water, and brown onions.",
        price: 330,
        is_veg: false,
        image_url: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=500&q=80",
        is_available: true,
        prep_time_mins: 25,
        has_variants: true,
        variants: [
          { name: "Single Pack", price: 330 },
          { name: "Family Pack (Serves 3)", price: 690 }
        ],
        addons: [
          { name: "Extra Mutton Piece", price: 90 },
          { name: "Boiled Egg", price: 15 }
        ]
      },
      {
        id: "item-302",
        restaurant_id: "rest-3",
        category_id: "cat-3-2",
        name: "Tandoori Chicken (Charcoal Roasted)",
        description: "Whole chicken leg & breast quarters marinated in yoghurt, mustard oil, Kashmiri mirch, and roasted in clay tandoor.",
        price: 260,
        is_veg: false,
        image_url: "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=500&q=80",
        is_available: true,
        prep_time_mins: 20,
        has_variants: true,
        variants: [
          { name: "Half Portion", price: 260 },
          { name: "Full Portion", price: 460 }
        ],
        addons: [
          { name: "Mint Chutney & Salad", price: 20 },
          { name: "Butter Naan", price: 45 }
        ]
      },

      // Rest 4: Nakkalagutta Bakers & Pizzeria
      {
        id: "item-401",
        restaurant_id: "rest-4",
        category_id: "cat-4-1",
        name: "Paneer Tikka Woodfired Pizza",
        description: "10-inch hand-stretched crust with rich San Marzano tomato sauce, mozzarella, tandoori paneer cubes, bell peppers, and red onions.",
        price: 299,
        is_veg: true,
        image_url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&q=80",
        is_available: true,
        prep_time_mins: 20,
        has_variants: true,
        variants: [
          { name: "Medium 10 inch", price: 299 },
          { name: "Large 12 inch", price: 449 }
        ],
        addons: [
          { name: "Extra Cheese Crust", price: 60 },
          { name: "Jalapenos & Olives", price: 35 }
        ]
      },
      {
        id: "item-402",
        restaurant_id: "rest-4",
        category_id: "cat-4-2",
        name: "Warangal Crispy Chicken Burger",
        description: "Spicy buttermilk fried chicken fillet, crunchy iceberg lettuce, cheddar slice, and sriracha mayo in a toasted brioche bun.",
        price: 189,
        is_veg: false,
        image_url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80",
        is_available: true,
        prep_time_mins: 15,
        has_variants: false,
        variants: [],
        addons: [
          { name: "Add Peri Peri Fries", price: 60 },
          { name: "Add Cold Beverage Can", price: 40 }
        ]
      },
      {
        id: "item-403",
        restaurant_id: "rest-4",
        category_id: "cat-4-3",
        name: "Warangal Apricot Delight (Signature)",
        description: "Creamy layered custard dessert topped with slow-stewed dried apricots, almond flakes, and rich sweet malai cream.",
        price: 130,
        is_veg: true,
        image_url: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=500&q=80",
        is_available: true,
        prep_time_mins: 5,
        has_variants: false,
        variants: [],
        addons: []
      },

      // Rest 5: Godavari Ruchulu
      {
        id: "item-501",
        restaurant_id: "rest-5",
        category_id: "cat-5-1",
        name: "Godavari Special Veg Thali",
        description: "Comprehensive Telugu feast: Steaming Sona Masoori rice, Ghee, Kandi Podi, Gongura Pacchadi, Gutti Vankaya curry, Dal, Sambhar, Rasam, Curd, Papad & Sweet.",
        price: 190,
        is_veg: true,
        image_url: "https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?w=500&q=80",
        is_available: true,
        prep_time_mins: 15,
        has_variants: false,
        variants: [],
        addons: [
          { name: "Extra Desi Ghee Cup", price: 20 },
          { name: "Extra Gongura Pacchadi", price: 25 }
        ]
      },
      {
        id: "item-502",
        restaurant_id: "rest-5",
        category_id: "cat-5-2",
        name: "Gutti Vankaya Kura (Stuffed Brinjal)",
        description: "Small tender brinjals stuffed with roasted peanut, sesame, and dry coconut paste cooked in a rich tangy gravy.",
        price: 150,
        is_veg: true,
        image_url: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&q=80",
        is_available: true,
        prep_time_mins: 15,
        has_variants: false,
        variants: [],
        addons: []
      }
    ];

    // Coupons
    this.data.coupons = [
      {
        code: "WARANGAL50",
        discount_percent: 50,
        max_discount: 100,
        min_order_value: 199,
        description: "50% OFF up to ₹100 on orders above ₹199 in Warangal",
        is_active: true
      },
      {
        code: "KITEMEALS",
        discount_percent: 25,
        max_discount: 75,
        min_order_value: 249,
        description: "25% OFF up to ₹75 on your Kite Meals order",
        is_active: true
      },
      {
        code: "FREESHIP",
        discount_amount: 35,
        min_order_value: 299,
        description: "Free Delivery on orders above ₹299",
        is_active: true
      }
    ];

    // Banners with diverse culinary dishes (Not just biryani!)
    this.data.banners = [
      {
        id: "ban-1",
        title: "Telangana Natu Kodi & Bagara Rice",
        subtitle: "Aromatic country chicken slow-cooked with Warangal spices, poppy seeds, and fresh curry leaves.",
        tag: "Telangana Military",
        cta_text: "Order Curries",
        link: "/restaurant/rest-1",
        bg_gradient: "from-red-800 via-orange-700 to-amber-700",
        image_url: "/dishes/si-1-natu-kodi.jpg",
        is_active: true
      },
      {
        id: "ban-2",
        title: "Crispy Ghee Karam Dosas & Tiffins",
        subtitle: "Red chilli podi dosas, piping hot MLA Pesarattu, and steaming degree filter coffee in 20 mins.",
        tag: "Breakfast Favourites",
        cta_text: "Explore Tiffins",
        link: "/restaurant/rest-2",
        bg_gradient: "from-amber-700 via-orange-600 to-yellow-600",
        image_url: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=800&q=80",
        is_active: true
      },
      {
        id: "ban-3",
        title: "Woodfired Pizzas & Smash Burgers",
        subtitle: "Hand-tossed sourdough crusts loaded with mozzarella, plus gourmet burgers & Apricot Delight.",
        tag: "Cafe & Fast Food",
        cta_text: "Order Pizzas",
        link: "/restaurant/rest-4",
        bg_gradient: "from-orange-700 via-red-600 to-rose-700",
        image_url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80",
        is_active: true
      },
      {
        id: "ban-4",
        title: "Traditional Telugu Pure Veg Meals",
        subtitle: "Steaming rice with pure desi ghee, gun powder (kandi podi), gongura pacchadi, and Gutti Vankaya.",
        tag: "Pure Veg Feast",
        cta_text: "Explore Thalis",
        link: "/restaurant/rest-5",
        bg_gradient: "from-teal-800 via-emerald-700 to-green-700",
        image_url: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80",
        is_active: true
      }
    ];

    // Sample Past Orders to demonstrate real dashboards immediately
    this.data.orders = [
      {
        id: "KM-20260913-1001",
        customer_id: "usr-cust-1",
        customer_name: "Sneha Sharma",
        customer_phone: "+91 91234 56789",
        restaurant_id: "rest-1",
        restaurant_name: "Kakatiya Military Hotel",
        delivery_partner_id: "usr-partner-1",
        partner_name: "Ravi Teja",
        partner_phone: "+91 97000 11111",
        partner_vehicle: "Hero Splendor (TS 03 EA 4589)",
        status: "delivered",
        status_timeline: [
          { status: "placed", time: new Date(Date.now() - 3600000).toISOString(), note: "Order placed by customer" },
          { status: "restaurant_confirmed", time: new Date(Date.now() - 3300000).toISOString(), note: "Accepted with 25 mins prep time" },
          { status: "preparing", time: new Date(Date.now() - 3000000).toISOString(), note: "Food is being prepared" },
          { status: "ready_for_pickup", time: new Date(Date.now() - 2100000).toISOString(), note: "Food packed and ready for pickup" },
          { status: "picked_up", time: new Date(Date.now() - 1800000).toISOString(), note: "Partner Ravi Teja picked up package" },
          { status: "out_for_delivery", time: new Date(Date.now() - 1700000).toISOString(), note: "En route to Hanamkonda" },
          { status: "delivered", time: new Date(Date.now() - 600000).toISOString(), note: "Delivered successfully with OTP verification" }
        ],
        delivery_address: {
          area: "Hanamkonda",
          street: "Flat 302, Kakatiya Residency, Near Collectorate",
          landmark: "Opp Asian Sridevi Mall",
          pincode: "506001"
        },
        items: [
          {
            item_id: "item-104",
            name: "Warangal Chicken Dum Biryani",
            price: 240,
            quantity: 1,
            selected_variant: "Single Pack",
            selected_addons: [{ name: "Extra Boiled Egg", price: 15 }]
          },
          {
            item_id: "item-103",
            name: "Signature Bagara Rice",
            price: 140,
            quantity: 1,
            selected_variant: null,
            selected_addons: []
          }
        ],
        subtotal: 395,
        packaging_charge: 20,
        delivery_charge: 25,
        tax: 20,
        discount: 100,
        coupon_applied: "WARANGAL50",
        total_amount: 360,
        payment_method: "online",
        payment_status: "completed",
        payment_ref: "PAY-WAR-98421",
        prep_time_mins: 25,
        delivery_otp: "482915",
        otp_verified: true,
        created_at: new Date(Date.now() - 3600000).toISOString()
      }
    ];

    this.save();
    console.log('Kite Meals data successfully initialized.');
  }
}

const db = new Database();
module.exports = db;
