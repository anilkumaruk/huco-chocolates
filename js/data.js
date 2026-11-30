/* ==========================================================================
   HUCO CHOCOLATES — site content
   Every product, price, offer and contact detail lives here.
   Change a price or stock flag here and every section updates.
   ========================================================================== */

window.HUCO = {
  brand: {
    name: "Huco Chocolates",
    kannada: "ಹುಕೋ",
    tagline: "Crafted with Love & Purity",
    store: "https://hucochocolates.in",
    // WhatsApp number used by "Order on WhatsApp" (country code, no +)
    whatsapp: "916361766160",
    phone: "+91 63617 66160",
    hotline: "+91 77603 94931",
    address: "No 40, 5th Cross, Mutturayanagara, Bengaluru – 560055",
    hours: "Monday – Saturday · 10:00 AM – 6:00 PM",
    open: { days: [1, 2, 3, 4, 5, 6], from: 10, to: 18 } // 0 = Sunday
  },

  ticker: [
    "All over India delivery",
    "Buy 2 Get 1 Free on 3-in-1 combos",
    "60% premium cocoa",
    "No artificial flavours or preservatives",
    "Handcrafted in small batches in Bengaluru",
    "Namma Huco Style"
  ],

  categories: [
    { id: "bars", name: "Premium Bars", kn: "ಬಾರ್" },
    { id: "truffles", name: "Truffles", kn: "ಟ್ರಫಲ್" },
    { id: "special", name: "Special Editions", kn: "ವಿಶೇಷ" },
    { id: "gifts", name: "Gifts & Combos", kn: "ಉಡುಗೊರೆ" }
  ],

  /* price = selling price, mrp = struck-through price, from = "from ₹" pricing */
  products: [
    // ---- Premium bars --------------------------------------------------------
    { id: "special-dark", cat: "bars", name: "Special Dark", line: "Rich cocoa flavour · 100g",
      desc: "Our purest bar. Deep, smooth dark chocolate with a clean cocoa finish, handcrafted in small batches.",
      price: 119, mrp: 219, img: "special-dark", hero: true, tone: "#2a1b17",
      url: "/product/huco-special-dark-chocolate-100g-2/" },
    { id: "special-almond", cat: "bars", name: "Special Roasted Almond", line: "Crunchy almonds · 100g",
      desc: "Dark chocolate packed with slow-roasted almonds for a crunch in every single bite.",
      price: 139, mrp: 239, img: "special-almond", hero: true, tone: "#5a2c1a",
      url: "/product/huco-roasted-almond-dark-chocolate-100g/" },
    { id: "special-peanut", cat: "bars", name: "Special Roasted Peanut", line: "Crunchy peanuts · 100g",
      desc: "Roasted peanuts folded into rich dark chocolate. Nutty, toasty and properly satisfying.",
      price: 129, mrp: 229, img: "special-peanut", hero: true, tone: "#4a2616",
      url: "/product/huco-roasted-peanut-dark-chocolate-100g/" },
    { id: "special-fruitnut", cat: "bars", name: "Special Fruit & Nut", line: "Almonds, cashews & raisins · 100g",
      desc: "Almonds, cashews and plump raisins in dark chocolate. The bar everyone reaches for first.",
      price: 149, mrp: 249, img: "special-fruitnut", hero: true, tone: "#3d2013",
      url: "/product/huco-fruit-nut-dark-chocolate-100g/" },
    { id: "dark-60", cat: "bars", name: "60% Dark Chocolate", line: "Handcrafted natural cocoa · 90g",
      desc: "The original Huco bar: 60% premium cocoa, natural and handcrafted. No artificial flavours.",
      price: 249, mrp: 399, img: "dark-60", hero: true, tone: "#2b1710",
      url: "/product/hucochocolates-60-dark-chocolate-handcrafted-natural-cocoa-bar-90g/" },
    { id: "roasted-almond", cat: "bars", name: "Roasted Almond Dark", line: "60% premium cocoa",
      desc: "60% cocoa dark chocolate and whole roasted almonds. A healthy indulgence, made by hand.",
      price: 299, mrp: 499, img: "roasted-almond", hero: true, tone: "#3b1f14",
      url: "/product/huco-roasted-almond-dark-chocolate-60-premium-cocoa-handcrafted-natural-healthy-indulgence/" },
    { id: "roasted-peanut", cat: "bars", name: "Roasted Peanut Dark", line: "60% cocoa · 90g",
      desc: "Handcrafted 60% cocoa dark chocolate with roasted peanuts. Natural and wholesome.",
      price: 279, mrp: 399, img: "roasted-peanut", hero: true, tone: "#3b1f14",
      url: "/product/huco-roasted-peanut-dark-chocolate-handcrafted-60-cocoa-natural-healthy-indulgence-90g/" },
    { id: "dark-new", cat: "bars", name: "Huco Dark", line: "The elegant side of sweet",
      desc: "Our everyday dark chocolate. Cocoa, natural, handcrafted.",
      price: 170, mrp: 249, img: "dark-new", url: "/product/huco-dark-chocolate/" },
    { id: "almond-new", cat: "bars", name: "Huco Roasted Almond", line: "Everyday almond bar",
      desc: "Roasted almonds in dark chocolate. Simple and honest.",
      price: 190, mrp: 290, img: "almond-new", url: "/product/huco-roasted-almond/" },
    { id: "fruit-nut-new", cat: "bars", name: "Huco Fruit & Nut", line: "Everyday fruit & nut bar",
      desc: "Fruit and nuts in dark chocolate, for everyday snacking.",
      price: 200, mrp: 300, img: "fruit-nut-new", url: "/product/huco-fruit-and-nut/" },

    // ---- Truffles ------------------------------------------------------------
    { id: "almond-truffle", cat: "truffles", name: "Almond Truffle", line: "Crunchy roasted almonds",
      desc: "Handcrafted dark chocolate truffles with crunchy roasted almonds. Premium cocoa, 100% natural.",
      price: 149, from: true, img: "almond-truffle", soldOut: true, url: "/product/almond-truffle/" },
    { id: "caramel-truffle", cat: "truffles", name: "Caramel Truffle", line: "Creamy caramel centre",
      desc: "Dark chocolate shells around a creamy caramel centre. Our softest, sweetest truffle.",
      price: 149, from: true, img: "caramel-truffle", soldOut: true, url: "/product/caramel-truffle/" },
    { id: "peanut-truffle", cat: "truffles", name: "Peanut Truffle", line: "Roasted peanuts",
      desc: "Handcrafted dark chocolate truffles with roasted peanuts. Premium cocoa delight.",
      price: 149, from: true, img: "peanut-truffle", soldOut: true, url: "/product/peanut-truffle/" },

    // ---- Special editions ----------------------------------------------------
    { id: "devil-199", cat: "special", name: "Devil Edition", line: "Limited release",
      desc: "Dark cocoa bar inspired by the Kannada movie \"DEVIL\". A limited release for fans.",
      price: 199, mrp: 299, img: "devil-199", tag: "Movie special", url: "/product/huco-devil-edition-chocolate/" },
    { id: "devil-collector", cat: "special", name: "Devil Collector's", line: "Collector's dark cocoa bar",
      desc: "Limited collector's edition dark cocoa bar, inspired by the Kannada movie \"DEVIL\".",
      price: 249, mrp: 299, img: "devil-collector", tag: "Collector's",
      url: "/product/huco-chocolates-devil-edition-limited-collectors-dark-cocoa-bar-inspired-by-kannada-movie-devil-premium-special-edition-%f0%9f%8d%ab%f0%9f%94%a5%f0%9f%98%88/" },
    { id: "toxic", cat: "special", name: "Toxic Edition", line: "Fan favourite · 5★",
      desc: "A fan-favourite special edition bar with bold packaging and the same pure Huco cocoa.",
      price: 199, mrp: 299, img: "toxic", tag: "Fan favourite", url: "/product/toxic-edition%f0%9f%94%a5/" },
    { id: "rajyotsava", cat: "special", name: "Rajyotsava Edition", line: "ಕನ್ನಡ ರಾಜ್ಯೋತ್ಸವ ಸ್ಪೆಷಲ್",
      desc: "Our tribute to Karnataka: a special edition bar celebrating Kannada Rajyotsava.",
      price: 150, mrp: 399, img: "rajyotsava", tag: "Karnataka pride", url: "/product/kannada-rajyotsava-special-edition/" },
    { id: "rakhi", cat: "special", name: "Rakshabandhan Edition", line: "With a letter inside",
      desc: "A limited Rakhi edition that comes with a letter inside. Say it with chocolate.",
      price: 250, mrp: 300, img: "rakhi", tag: "Festive", url: "/product/rakshabandhan-limited-edition-with-letter-inside/" },

    // ---- Gifts & combos ------------------------------------------------------
    { id: "combo-3in1", cat: "gifts", name: "3-in-1 Combo", line: "Buy 2 Get 1 Free · free shipping",
      desc: "Almond, Peanut and Dark chocolate together. Buy 2, get 1 free, with free shipping.",
      price: 498, from: true, img: "combo-3in1", hero: true, tone: "#2b1710", tag: "Buy 2 Get 1",
      url: "/product/huco-3-in-1-chocolate-combo-buy-2-get-1-free-almond-peanut-dark-chocolate-mix-handcrafted-100-natural/" },
    { id: "christmas", cat: "gifts", name: "Christmas Buy 1 Get 1", line: "Seasonal offer",
      desc: "Our Christmas special: buy one bar and get one free.",
      price: 299, from: true, img: "christmas", soldOut: true, tag: "Seasonal",
      url: "/product/christmas-special-offer-buy-1-get-1-free-huco-chocolates/" },
    { id: "brownie", cat: "gifts", name: "Huco Brownie", line: "Rich · fudgy · 350g",
      desc: "Handmade chocolate brownies with premium ingredients. Rich, fudgy, chocolaty.",
      price: 250, mrp: 300, img: "brownie", soldOut: true, url: "/product/huco-brownie/" }
  ],

  /* Small-batch section cards */
  combos: [
    { id: "combo-3in1", tag: "Best value", note: "Almond + Peanut + Dark. Free shipping." },
    { id: "special-fruitnut", tag: "New · Special", note: "Almonds, cashews and raisins." },
    { id: "devil-collector", tag: "Collector's", note: "Limited, inspired by Kannada cinema." },
    { id: "dark-60", tag: "The original", note: "60% cocoa. Rated 4.9 by customers." }
  ],

  /* "Inside Huco" strips (specialities from the About page) */
  strips: [
    { title: "Handcrafted with Love", kn: "ಪ್ರೀತಿ", img: "banner-1", text: "Every bar is made by hand in small batches." },
    { title: "60% Premium Cocoa", kn: "ಕೋಕೋ", img: "dark-60", text: "Real cocoa, never compound chocolate." },
    { title: "Natural & Wholesome", kn: "ಶುದ್ಧ", img: "special-almond", text: "No artificial flavours. No preservatives." },
    { title: "Roasted Nuts", kn: "ಬಾದಾಮಿ", img: "roasted-almond", text: "Almonds and peanuts, roasted for a real crunch." },
    { title: "Namma Karnataka", kn: "ನಮ್ಮ", img: "banner-2", text: "A proudly Indian brand from Bengaluru." },
    { title: "Customer First", kn: "ನಿಮಗಾಗಿ", img: "almond-truffle", text: "Made for the people who love it most." },
    { title: "All India Delivery", kn: "ಭಾರತ", img: "combo-3in1", text: "Delivered fresh to your doorstep." }
  ],

  /* Special editions reel */
  editions: ["devil-199", "devil-collector", "toxic", "rajyotsava", "rakhi", "christmas"],

  offers: [
    { kicker: "Combo offer", title: "Buy 2, get 1 free", text: "The 3-in-1 combo: Almond, Peanut and Dark chocolate, with free shipping.", save: "1 bar free", img: "combo-3in1", id: "combo-3in1" },
    { kicker: "New launch", title: "Special bars from ₹119", text: "Dark, Roasted Almond, Roasted Peanut and Fruit & Nut. 100g each.", save: "Up to 46% off", img: "special-fruitnut", id: "special-fruitnut" },
    { kicker: "Karnataka special", title: "Rajyotsava edition", text: "Celebrate Kannada pride with our special edition bar.", save: "₹150 only", img: "rajyotsava", id: "rajyotsava" },
    { kicker: "Movie special", title: "Devil & Toxic editions", text: "Limited bars inspired by Kannada cinema. Collect them all.", save: "From ₹199", img: "toxic", id: "toxic" }
  ],

  /* Catalogue book chapters (cover + one spread per category + promise) */
  book: [
    { cat: "bars", kn: "ಬಾರ್", photo: "special-almond", lead: "Small batches, 60% cocoa, roasted nuts." },
    { cat: "truffles", kn: "ಟ್ರಫಲ್", photo: "almond-truffle", lead: "Hand-rolled, boxed with a gold ribbon." },
    { cat: "special", kn: "ವಿಶೇಷ", photo: "devil-collector", lead: "Limited runs for the moments that matter." },
    { cat: "gifts", kn: "ಉಡುಗೊರೆ", photo: "combo-3in1", lead: "Combos and treats made for sharing." }
  ],

  /* Occasions strip */
  moments: [
    { day: "Everyday", title: "Snack break", img: "special-dark", when: "Any time", text: "One square of Special Dark at 4 pm. That's the rule." },
    { day: "Festive", title: "Raksha Bandhan", img: "rakhi", when: "August", text: "The Rakhi edition, with a letter inside for your sibling." },
    { day: "Karnataka", title: "Rajyotsava", img: "rajyotsava", when: "November 1", text: "A bar that celebrates Kannada pride." },
    { day: "Movie night", title: "First day, first show", img: "devil-199", when: "Release week", text: "Devil and Toxic editions for the fans." },
    { day: "Gifting", title: "Truffle box", img: "caramel-truffle", when: "Birthdays", text: "Caramel, almond and peanut truffles in a gift box." },
    { day: "Sharing", title: "Family pack", img: "combo-3in1", when: "Weekends", text: "Three bars, one free. Enough for everyone (almost)." },
    { day: "Seasonal", title: "Christmas", img: "christmas", when: "December", text: "Buy one, get one free, all season long." },
    { day: "Dessert", title: "Brownie night", img: "brownie", when: "After dinner", text: "Fudgy Huco brownies, handmade with real chocolate." }
  ],

  founder: {
    name: "Venkatesh K",
    role: "Founder & Visionary",
    quote: "Every chocolate we make at Huco carries a part of my dream.",
    vision: "To make Huco Chocolates a proudly Indian brand loved for its purity, taste and innovation.",
    url: "/founder-venkatesh-k/"
  },

  links: {
    shop: "/shop/",
    track: "/track-order/",
    blog: "/blog/",
    about: "/about-us/",
    privacy: "/privacy-policy/",
    shipping: "/shipping-policy/",
    refund: "/refund_returns/",
    terms: "/terms-conditions/"
  }
};
