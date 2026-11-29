const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'data', 'kitemeals_db.json');
const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));

const dishesByCategory = {
  'Biryani': [
    {
      id: 'bir-1',
      restaurant_id: 'rest-1',
      restaurant_name: 'Kakatiya Military Hotel',
      name: 'Warangal Chicken Dum Biryani',
      description: 'Flavourful dum biryani prepared with tender chicken chunks, aromatic basmati rice, mint, and fried onions.',
      price: 240,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80',
      prep_time_mins: 20
    },
    {
      id: 'bir-2',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Special Mutton Dum Biryani',
      description: 'Signature Hyderabadi-Warangal style kacchi dum biryani with marinated tender goat meat and saffron.',
      price: 330,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&q=80',
      prep_time_mins: 25
    },
    {
      id: 'bir-3',
      restaurant_id: 'rest-1',
      restaurant_name: 'Kakatiya Military Hotel',
      name: 'Telangana Natu Kodi Dum Biryani',
      description: 'Country chicken cooked in aromatic spices with slow-steamed long grain basmati rice.',
      price: 290,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=600&q=80',
      prep_time_mins: 25
    },
    {
      id: 'bir-4',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Royal Nizami Veg Dum Biryani',
      description: 'Farm-fresh diced vegetables, paneer cubes, and saffron basmati rice layered in clay pot with salan.',
      price: 190,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=600&q=80',
      prep_time_mins: 20
    },
    {
      id: 'bir-5',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Spicy Gongura Chicken Biryani',
      description: 'Tangy Andhra gongura leaves infused tender chicken masala layered with fragrant ghee rice.',
      price: 260,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80',
      prep_time_mins: 20
    },
    {
      id: 'bir-6',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Kaju Paneer Dum Biryani',
      description: 'Roasted cashew nuts and malai paneer cooked with kewra water and aromatic saffron rice.',
      price: 230,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=600&q=80',
      prep_time_mins: 20
    },
    {
      id: 'bir-7',
      restaurant_id: 'rest-1',
      restaurant_name: 'Kakatiya Military Hotel',
      name: 'Signature Military Bagara Rice',
      description: 'Authentic spiced Warangal bagara rice with mint, whole cloves, and caramelized shallots.',
      price: 140,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'bir-8',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Tandoori Chicken Tikka Biryani',
      description: 'Smoky charcoal-grilled chicken tikka chunks folded into rich dum biryani rice.',
      price: 270,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&q=80',
      prep_time_mins: 20
    },
    {
      id: 'bir-9',
      restaurant_id: 'rest-1',
      restaurant_name: 'Kakatiya Military Hotel',
      name: 'Warangal Egg Dum Biryani',
      description: 'Golden shallow-fried boiled eggs in spiced onion-tomato gravy layered with basmati rice.',
      price: 180,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'bir-10',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Ulavacharu Chicken Dum Biryani',
      description: 'Traditional horsegram soup reduction infused basmati rice with succulent chicken pieces.',
      price: 280,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&q=80',
      prep_time_mins: 25
    }
  ],

  'South Indian': [
    {
      id: 'si-1',
      restaurant_id: 'rest-1',
      restaurant_name: 'Kakatiya Military Hotel',
      name: 'Warangal Country Chicken Curry (Natu Kodi)',
      description: 'Tender country chicken simmered in stone-ground Telangana spices, poppy seeds, and fresh curry leaves.',
      price: 280,
      is_veg: false,
      image_url: '/dishes/si-1-natu-kodi.jpg',
      prep_time_mins: 20
    },
    {
      id: 'si-2',
      restaurant_id: 'rest-1',
      restaurant_name: 'Kakatiya Military Hotel',
      name: 'Telangana Mutton Curry (Gaddi Mutton)',
      description: 'Succulent mutton pieces slow-cooked with charred onions and stone-ground spices.',
      price: 340,
      is_veg: false,
      image_url: '/dishes/si-2-mutton-curry.jpg',
      prep_time_mins: 25
    },
    {
      id: 'si-3',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Gutti Vankaya Kura (Stuffed Brinjal)',
      description: 'Small tender brinjals stuffed with roasted peanut, sesame, and dry coconut paste in tangy gravy.',
      price: 150,
      is_veg: true,
      image_url: '/dishes/si-3-gutti-vankaya.jpg',
      prep_time_mins: 15
    },
    {
      id: 'si-4',
      restaurant_id: 'rest-1',
      restaurant_name: 'Kakatiya Military Hotel',
      name: 'Chicken 65 (Military Style)',
      description: 'Crisp fried boneless chicken bites tossed with fresh curry leaves, green chillies, and pepper.',
      price: 220,
      is_veg: false,
      image_url: '/dishes/si-4-chicken-65.jpg',
      prep_time_mins: 15
    },
    {
      id: 'si-5',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Andhra Tomato Pappu with Ghee',
      description: 'Tangy red tomato and toor dal mash tempered with garlic, mustard seeds, and pure desi ghee.',
      price: 110,
      is_veg: true,
      image_url: '/dishes/si-5-tomato-pappu.jpg',
      prep_time_mins: 12
    },
    {
      id: 'si-6',
      restaurant_id: 'rest-1',
      restaurant_name: 'Kakatiya Military Hotel',
      name: 'Telangana Mutton Liver Fry',
      description: 'Fresh goat liver cubes shallow-fried with crushed black pepper, shallots, and curry leaves.',
      price: 240,
      is_veg: false,
      image_url: '/dishes/si-6-mutton-liver-fry.jpg',
      prep_time_mins: 20
    },
    {
      id: 'si-7',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Bendakaya Pulusu (Okra Stew)',
      description: 'Crisp ladyfingers simmered in sweet and tangy tamarind jaggery sauce with shallots.',
      price: 130,
      is_veg: true,
      image_url: '/dishes/si-7-bendakaya-pulusu.jpg',
      prep_time_mins: 15
    },
    {
      id: 'si-8',
      restaurant_id: 'rest-1',
      restaurant_name: 'Kakatiya Military Hotel',
      name: 'Spicy Pepper Chicken Roast',
      description: 'Boneless chicken chunks pan-roasted with freshly crushed tellicherry pepper and green chillies.',
      price: 230,
      is_veg: false,
      image_url: '/dishes/si-8-pepper-chicken.jpg',
      prep_time_mins: 15
    },
    {
      id: 'si-9',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Gongura Royyala Kura (Prawns)',
      description: 'Fresh prawns cooked in tangy gongura sorrel leaf paste with fiery red chilli gravy.',
      price: 280,
      is_veg: false,
      image_url: '/dishes/si-9-gongura-royyalu.jpg',
      prep_time_mins: 20
    },
    {
      id: 'si-10',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Chintapandu Pulihora (Tamarind Rice)',
      description: 'Traditional temple-style tangy tamarind rice garnished with crunchy peanuts and curry leaves.',
      price: 100,
      is_veg: true,
      image_url: '/dishes/si-10-chintapandu-pulihora.jpg',
      prep_time_mins: 10
    }
  ],

  'Tiffins': [
    {
      id: 'tif-1',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'Ghee Karam Dosa (Red Chutney)',
      description: 'Crispy golden crepe smeared with spicy red chilli garlic chutney, roasted gram powder, and pure desi ghee.',
      price: 85,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&q=80',
      prep_time_mins: 12
    },
    {
      id: 'tif-2',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'MLA Upma Pesarattu',
      description: 'Nutritious whole green gram crepe stuffed with piping hot semolina upma, ginger, and onions.',
      price: 95,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'tif-3',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'Button Sambar Idli (Ghee Dipped)',
      description: 'Plump mini idlis immersed in piping hot, aromatic lentil sambar, garnished with cilantro and pure melted ghee.',
      price: 75,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&q=80',
      prep_time_mins: 10
    },
    {
      id: 'tif-4',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'Crispy Medu Vada (3 Pcs)',
      description: 'Crispy golden fried lentil donuts with a fluffy interior. Served with coconut chutney and sambar.',
      price: 70,
      is_veg: true,
      image_url: '/dishes/tif-4-medu-vada.jpg',
      prep_time_mins: 10
    },
    {
      id: 'tif-5',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'Ghee Podi Thatte Idli',
      description: 'Jumbo steamed flat rice cake smothered in coarse spicy gun powder and bubbling desi ghee.',
      price: 80,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&q=80',
      prep_time_mins: 10
    },
    {
      id: 'tif-6',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'Onion Rava Dosa',
      description: 'Ultra-crisp semolina crepe studded with diced onions, green chillies, cumin seeds, and crushed pepper.',
      price: 90,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'tif-7',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'Poori with Potato Masala (3 Pcs)',
      description: 'Puffy deep-fried golden wheat pooris served with lightly spiced potato bhaji and allam chutney.',
      price: 80,
      is_veg: true,
      image_url: '/dishes/tif-7-poori-masala.jpg',
      prep_time_mins: 12
    },
    {
      id: 'tif-8',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'Mysore Bonda (4 Pcs)',
      description: 'Crispy outer shell with pillowy soft spiced batter inside, served with peanut chutney.',
      price: 60,
      is_veg: true,
      image_url: '/dishes/tif-8-mysore-bonda.jpg',
      prep_time_mins: 10
    },
    {
      id: 'tif-9',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'Cheese Corn Dosa',
      description: 'Crisp golden dosa filled with melting grated cheddar cheese and sweet corn kernels.',
      price: 110,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'tif-10',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'Spicy Masala Dosa',
      description: 'Classic crisp dosa rolled with seasoned potato onion mash, mustard tempering, and butter.',
      price: 85,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&q=80',
      prep_time_mins: 12
    }
  ],

  'Meals': [
    {
      id: 'mel-1',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Godavari Special Veg Thali',
      description: 'Steaming Sona Masoori rice, Ghee, Kandi Podi, Gongura, Gutti Vankaya, Dal, Sambhar, Rasam, Curd, Sweet.',
      price: 190,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'mel-2',
      restaurant_id: 'rest-1',
      restaurant_name: 'Kakatiya Military Hotel',
      name: 'Telangana Military Non-Veg Bhojanam',
      description: 'Rice, Chicken curry gravy, Mutton soup (charu), fry piece, pappu, curd, and hot papad.',
      price: 260,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1545247181-516773cae754?w=600&q=80',
      prep_time_mins: 20
    },
    {
      id: 'mel-3',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Curd Rice with Pomegranate & Tadka',
      description: 'Creamy beaten curd blended with soft rice, mustard seeds, curry leaves, ginger, and fresh pomegranate.',
      price: 90,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&q=80',
      prep_time_mins: 10
    },
    {
      id: 'mel-4',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Sambar Rice with Aloo Roast',
      description: 'Comforting lentil sambar rice tempered with pure desi ghee, served with spicy golden potato fry.',
      price: 120,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&q=80',
      prep_time_mins: 12
    },
    {
      id: 'mel-5',
      restaurant_id: 'rest-1',
      restaurant_name: 'Kakatiya Military Hotel',
      name: 'Rayalaseema Ragi Mudda with Natu Kodi',
      description: 'Nutritious steamed finger millet ball served with authentic fiery country chicken gravy.',
      price: 240,
      is_veg: false,
      image_url: '/dishes/si-1-natu-kodi.jpg',
      prep_time_mins: 20
    },
    {
      id: 'mel-6',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Executive Mini Veg Meal Pack',
      description: 'Compact box with Rice, Dal, Sambar, Veg Poriyal, Curd, Pickle, and Sweet.',
      price: 130,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&q=80',
      prep_time_mins: 12
    },
    {
      id: 'mel-7',
      restaurant_id: 'rest-1',
      restaurant_name: 'Kakatiya Military Hotel',
      name: 'Mutton Pulao Meal Box',
      description: 'Spiced basmati rice with tender mutton pieces, boiled egg, mirchi ka salan, and raita.',
      price: 290,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1545247181-516773cae754?w=600&q=80',
      prep_time_mins: 20
    },
    {
      id: 'mel-8',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Rasam Rice with Masala Papad',
      description: 'Zesty black pepper and garlic tomato rasam rice served with crispy roasted spiced papad.',
      price: 95,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&q=80',
      prep_time_mins: 10
    },
    {
      id: 'mel-9',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Deluxe Andhra Bhojanam (Unlimited Pack)',
      description: 'Full feast including 3 curries, sambar, rasam, payasam, appalam, podi, ghee, and sweet.',
      price: 230,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'mel-10',
      restaurant_id: 'rest-1',
      restaurant_name: 'Kakatiya Military Hotel',
      name: 'Chicken Curry Meal with Bagara Rice',
      description: 'Aromatic bagara rice served with hearty chicken gravy, onion salad, and roasted papad.',
      price: 210,
      is_veg: false,
      image_url: '/dishes/si-1-natu-kodi.jpg',
      prep_time_mins: 15
    }
  ],

  'Pizza': [
    {
      id: 'piz-1',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Paneer Tikka Woodfired Pizza',
      description: '10-inch hand-stretched crust, San Marzano tomato sauce, mozzarella, tandoori paneer, onions.',
      price: 299,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80',
      prep_time_mins: 20
    },
    {
      id: 'piz-2',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Classic Margherita Fresh Basil Pizza',
      description: 'Authentic thin crust layered with slow-cooked tomato reduction, mozzarella, and fresh basil leaves.',
      price: 229,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'piz-3',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Warangal Spicy Chicken Feast Pizza',
      description: 'Loaded with spicy tandoori chicken chunks, red paprika, jalapenos, and melted cheddar.',
      price: 349,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80',
      prep_time_mins: 20
    },
    {
      id: 'piz-4',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Farmhouse Veggie Supreme Pizza',
      description: 'Crunchy bell peppers, sweet corn, black olives, red onions, mushrooms, and mozzarella cheese.',
      price: 279,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&q=80',
      prep_time_mins: 20
    },
    {
      id: 'piz-5',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'BBQ Smoked Chicken Pizza',
      description: 'Smoky hickory barbecue chicken slices, caramelized onions, and double mozzarella blend.',
      price: 339,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80',
      prep_time_mins: 20
    },
    {
      id: 'piz-6',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Double Cheese Burst Pizza',
      description: 'Crust overflowing with molten liquid cheese, topped with golden mozzarella and Italian oregano.',
      price: 289,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600&q=80',
      prep_time_mins: 18
    },
    {
      id: 'piz-7',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Peri Peri Paneer Pizza',
      description: 'Fiery African peri-peri spiced paneer cubes, roasted capsicum, and spicy garlic drizzle.',
      price: 299,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&q=80',
      prep_time_mins: 20
    },
    {
      id: 'piz-8',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Chicken Pepperoni & Sausage Pizza',
      description: 'Generously topped with chicken pepperoni discs, herbal sausages, and dried oregano.',
      price: 369,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80',
      prep_time_mins: 20
    },
    {
      id: 'piz-9',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Wild Mushroom & Garlic Pizza',
      description: 'Sautéed button mushrooms, roasted garlic cloves, thyme, and artisan cheese crust.',
      price: 289,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80',
      prep_time_mins: 18
    },
    {
      id: 'piz-10',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Mexican Fiesta Spicy Pizza',
      description: 'Jalapenos, sweet corn, red beans, Mexican seasoning, and creamy queso dip on crust.',
      price: 299,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&q=80',
      prep_time_mins: 20
    }
  ],

  'Burgers': [
    {
      id: 'bur-1',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Warangal Crispy Chicken Burger',
      description: 'Spicy buttermilk fried chicken fillet, crunchy iceberg lettuce, cheddar slice, and sriracha mayo.',
      price: 189,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'bur-2',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Classic Veggie Supreme Burger',
      description: 'Crisp vegetable patty with potatoes, peas, and carrots, dressed with thousand island sauce.',
      price: 129,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&q=80',
      prep_time_mins: 12
    },
    {
      id: 'bur-3',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Paneer Tikka Brioche Burger',
      description: 'Marinated grilled paneer slab with mint chutney, crisp red onions, and melted cheese in brioche.',
      price: 169,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'bur-4',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Double Decker Mutton Smash Burger',
      description: 'Twin smashed mutton patties, caramelized onions, smoked cheese, and garlic aioli.',
      price: 249,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
      prep_time_mins: 20
    },
    {
      id: 'bur-5',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Spicy Zinger Tower Burger',
      description: 'Extra-crunchy chicken zinger breast topped with a golden potato hash brown and cheese sauce.',
      price: 219,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'bur-6',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Crispy Peri Peri Chicken Burger',
      description: 'Tender chicken patty tossed in African peri peri dust with jalapeno cheese sauce.',
      price: 199,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'bur-7',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Cheese Lava Melt Burger',
      description: 'Golden crumbed cheese patty filled with liquid cheddar that bursts with every bite.',
      price: 179,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&q=80',
      prep_time_mins: 12
    },
    {
      id: 'bur-8',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'BBQ Pulled Chicken Burger',
      description: 'Slow-simmered shredded chicken in sweet smoky BBQ sauce with crunchy purple coleslaw.',
      price: 209,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'bur-9',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Mushroom Swiss Brioche Burger',
      description: 'Grilled portobello and button mushrooms with melted Swiss cheese and balsamic reduction.',
      price: 189,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'bur-10',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Twin Sliders Mini Combo',
      description: 'Two mini burgers (1 Crispy Chicken + 1 Cheese Veggie) served with salted French fries.',
      price: 229,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
      prep_time_mins: 15
    }
  ],

  'Chinese': [
    {
      id: 'chn-1',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Chilli Chicken Dry (Indo-Chinese)',
      description: 'Boneless chicken cubes tossed with garlic, ginger, green chillies, soy sauce, and capsicum.',
      price: 210,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1569058242252-623df46b5025?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'chn-2',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Veg Hakka Noodles',
      description: 'Wok-tossed noodles with shredded cabbage, carrots, spring onions, and white pepper.',
      price: 140,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&q=80',
      prep_time_mins: 12
    },
    {
      id: 'chn-3',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Egg & Chicken Fried Rice',
      description: 'Aromatic long grain rice wok-tossed with scrambled eggs, chicken bites, and light soy.',
      price: 180,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'chn-4',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Veg Manchurian Gravy',
      description: 'Crisp vegetable dumplings cooked in rich tangy garlic, coriander, and soya broth.',
      price: 160,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1569058242252-623df46b5025?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'chn-5',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Schezwan Chicken Noodles',
      description: 'Spicy fiery noodles stir-fried with chicken strips and homemade red Schezwan chili paste.',
      price: 190,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'chn-6',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Crispy Chilli Paneer',
      description: 'Batter-fried paneer cubes tossed with red onions, bell peppers, dark soy, and cilantro.',
      price: 190,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1569058242252-623df46b5025?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'chn-7',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Dragon Chicken Spicy',
      description: 'Thin chicken tenders tossed in cashews, red chilli paste, honey, and toasted sesame.',
      price: 230,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1569058242252-623df46b5025?w=600&q=80',
      prep_time_mins: 18
    },
    {
      id: 'chn-8',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Veg Spring Rolls (6 Pcs)',
      description: 'Crispy golden rolls packed with glass noodles and crunchy veggies, with sweet chilli dip.',
      price: 150,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&q=80',
      prep_time_mins: 12
    },
    {
      id: 'chn-9',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Singapore Chicken Fried Rice',
      description: 'Fragrant yellow curry spiced fried rice with chicken, bell peppers, and scallions.',
      price: 190,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'chn-10',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Crispy Honey Chilli Potatoes',
      description: 'Crisp fried potato fingers glazed in a sticky sweet honey-chilli sauce with sesame.',
      price: 140,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1569058242252-623df46b5025?w=600&q=80',
      prep_time_mins: 12
    }
  ],

  'Snacks': [
    {
      id: 'snk-1',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'Telangana Mirchi Bajji (4 Pcs)',
      description: 'Large Bhavnagri chillies stuffed with tangy ajwain and tamarind powder, fried in besan.',
      price: 60,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80',
      prep_time_mins: 10
    },
    {
      id: 'snk-2',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Peri Peri Loaded Cheesy Fries',
      description: 'Crisp golden potato fries dusted with peri peri seasoning and smothered with liquid cheddar.',
      price: 120,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?w=600&q=80',
      prep_time_mins: 10
    },
    {
      id: 'snk-3',
      restaurant_id: 'rest-1',
      restaurant_name: 'Kakatiya Military Hotel',
      name: 'Spicy Chicken Wings (6 Pcs)',
      description: 'Crispy fried chicken wings tossed in Andhra chilli garlic marinade with curry leaves.',
      price: 190,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'snk-4',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'Crispy Onion Pakoda Plate',
      description: 'Sliced onions coated in seasoned chickpea flour and deep-fried to perfection with fried chillies.',
      price: 50,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80',
      prep_time_mins: 10
    },
    {
      id: 'snk-5',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Crispy Chicken Popcorn',
      description: 'Bite-sized tender chicken nuggets seasoned with garlic herb crust, served with mayo.',
      price: 140,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=600&q=80',
      prep_time_mins: 12
    },
    {
      id: 'snk-6',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Melted Mozzarella Cheese Sticks (5 Pcs)',
      description: 'Herb breaded mozzarella batons fried golden, served with warm marinara dipping sauce.',
      price: 160,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1531749668029-2db88e4276c7?w=600&q=80',
      prep_time_mins: 12
    },
    {
      id: 'snk-7',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'Masala Vada (Garee) 4 Pcs',
      description: 'Crunchy chana dal patties infused with onions, ginger, and curry leaves.',
      price: 55,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80',
      prep_time_mins: 10
    },
    {
      id: 'snk-8',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Corn Cheese Balls (6 Pcs)',
      description: 'Sweet corn and mozzarella stuffed mashed potato balls with crispy breadcrumb coating.',
      price: 130,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1531749668029-2db88e4276c7?w=600&q=80',
      prep_time_mins: 12
    },
    {
      id: 'snk-9',
      restaurant_id: 'rest-1',
      restaurant_name: 'Kakatiya Military Hotel',
      name: 'Mutton Keema Balls (6 Pcs)',
      description: 'Traditional Telangana spiced minced goat meat balls deep-fried to a crunchy finish.',
      price: 220,
      is_veg: false,
      image_url: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=600&q=80',
      prep_time_mins: 15
    },
    {
      id: 'snk-10',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Crispy Salted Fries Basket',
      description: 'Classic straight-cut potato fries tossed in sea salt, served with tomato ketchup.',
      price: 89,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?w=600&q=80',
      prep_time_mins: 10
    }
  ],

  'Desserts': [
    {
      id: 'des-1',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Warangal Apricot Delight (Signature)',
      description: 'Creamy layered custard dessert topped with slow-stewed dried apricots, almond flakes, and rich sweet malai.',
      price: 130,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&q=80',
      prep_time_mins: 5
    },
    {
      id: 'des-2',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Shahi Double Ka Meetha',
      description: 'Royal Hyderabadi fried bread pudding soaked in saffron-infused reduced milk and garnished with pistachios.',
      price: 110,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=600&q=80',
      prep_time_mins: 5
    },
    {
      id: 'des-3',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Gulab Jamun with Rabdi (2 Pcs)',
      description: 'Warm melt-in-the-mouth khoya jamuns served on a bed of thick chilled saffron rabdi.',
      price: 90,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=600&q=80',
      prep_time_mins: 5
    },
    {
      id: 'des-4',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Authentic Qubani Ka Meetha',
      description: 'Slow-cooked dried Turkish apricot compote served with a generous scoop of vanilla ice cream.',
      price: 120,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&q=80',
      prep_time_mins: 5
    },
    {
      id: 'des-5',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Sizzling Hot Chocolate Brownie',
      description: 'Rich dark chocolate fudge brownie with walnuts, topped with vanilla ice cream and hot chocolate fudge.',
      price: 160,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&q=80',
      prep_time_mins: 8
    },
    {
      id: 'des-6',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Kesar Rasmalai (2 Pcs)',
      description: 'Delicate cottage cheese patties immersed in chilled cardamom and saffron sweetened milk.',
      price: 95,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=600&q=80',
      prep_time_mins: 5
    },
    {
      id: 'des-7',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Royal Kesar Pista Kulfi Falooda',
      description: 'Creamy matka kulfi slices layered with sweet basil seeds, rose syrup, and fine falooda sev.',
      price: 140,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&q=80',
      prep_time_mins: 8
    },
    {
      id: 'des-8',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'New York Baked Cheesecake Slice',
      description: 'Velvety smooth cream cheese on a crunchy graham cracker crust, drizzled with strawberry compote.',
      price: 180,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600&q=80',
      prep_time_mins: 5
    },
    {
      id: 'des-9',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Ghee Semiya Payasam Cup',
      description: 'Traditional Telugu vermicelli pudding cooked in pure milk, roasted cashews, raisins, and cardamom.',
      price: 70,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=600&q=80',
      prep_time_mins: 5
    },
    {
      id: 'des-10',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Death by Chocolate Sundae Jar',
      description: 'Layers of chocolate cake, dark mousse, choco chips, hot fudge, and vanilla cream in a glass jar.',
      price: 170,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&q=80',
      prep_time_mins: 8
    }
  ],

  'Beverages': [
    {
      id: 'bev-1',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'Authentic Degree Filter Coffee',
      description: 'Frothy, rich South Indian chicory-blend coffee brewed fresh and served in traditional style.',
      price: 40,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&q=80',
      prep_time_mins: 5
    },
    {
      id: 'bev-2',
      restaurant_id: 'rest-3',
      restaurant_name: 'Thousand Pillars Biryani & Grill',
      name: 'Special Hyderabadi Irani Chai',
      description: 'Slow-brewed thick creamy tea infused with spices, served piping hot.',
      price: 30,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600&q=80',
      prep_time_mins: 5
    },
    {
      id: 'bev-3',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Creamy Mango Lassi',
      description: 'Thick churned sweet yoghurt blended with real Alphonso mango pulp and cardamom.',
      price: 80,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=600&q=80',
      prep_time_mins: 5
    },
    {
      id: 'bev-4',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'Spiced Masala Buttermilk (Majjiga)',
      description: 'Cooling churned buttermilk with ginger, green chillies, curry leaves, and cumin.',
      price: 35,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=600&q=80',
      prep_time_mins: 5
    },
    {
      id: 'bev-5',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Belgian Chocolate Thickshake',
      description: 'Decadent milkshake made with imported Belgian chocolate, vanilla gelato, and chocolate chips.',
      price: 150,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600&q=80',
      prep_time_mins: 8
    },
    {
      id: 'bev-6',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Chilled Cold Coffee with Ice Cream',
      description: 'Bold espresso blended with chilled milk, sugar, and topped with a scoop of vanilla ice cream.',
      price: 120,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600&q=80',
      prep_time_mins: 5
    },
    {
      id: 'bev-7',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Fresh Mint Lime Soda',
      description: 'Refreshing sparkling soda with fresh squeezed lemon juice, mint leaves, and black salt.',
      price: 60,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&q=80',
      prep_time_mins: 5
    },
    {
      id: 'bev-8',
      restaurant_id: 'rest-2',
      restaurant_name: 'Subedari Tiffin House',
      name: 'Kesar Badam Milk with Crushed Nuts',
      description: 'Rich warm milk simmered with real saffron strands, crushed almonds, and green cardamom.',
      price: 75,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=600&q=80',
      prep_time_mins: 5
    },
    {
      id: 'bev-9',
      restaurant_id: 'rest-4',
      restaurant_name: 'Nakkalagutta Bakers & Pizzeria',
      name: 'Oreo Crumble Thick Milkshake',
      description: 'Crushed Oreo cookies blended with creamy ice cream, drizzled with rich chocolate sauce.',
      price: 140,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600&q=80',
      prep_time_mins: 8
    },
    {
      id: 'bev-10',
      restaurant_id: 'rest-5',
      restaurant_name: 'Godavari Ruchulu',
      name: 'Tender Coconut Cooler with Basil Seeds',
      description: 'Sweet tender coconut water served with delicate coconut malai and soaked sabja seeds.',
      price: 85,
      is_veg: true,
      image_url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&q=80',
      prep_time_mins: 5
    }
  ]
};

// Flatten into all dishes
let allDishes = [];
for (const [catName, list] of Object.entries(dishesByCategory)) {
  list.forEach(dish => {
    allDishes.push({
      ...dish,
      category: catName,
      category_name: catName,
      is_available: true
    });
  });
}

db.menu_items = allDishes;
fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
console.log('Successfully written ' + allDishes.length + ' dishes into DB.');
