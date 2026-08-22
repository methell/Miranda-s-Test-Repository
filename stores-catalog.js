/* ------------------------------------------------------------------
   Store catalog
   ------------------------------------------------------------------
   Known stores with their real search-URL patterns. When you type a
   store name in the Add Store box, we match against `match` and fill
   everything in for you.

   `search` uses {q} as the placeholder for your search term.
   Every one of these is editable per-store in the app, so if a store
   changes its URL format you can fix it yourself without touching code.
------------------------------------------------------------------- */

const STORE_CATALOG = [
  // ---- General / big box ----
  { name: "Target",            match: ["target"],                     url: "https://www.target.com",           search: "https://www.target.com/s?searchTerm={q}",                          emoji: "🎯", category: "General" },
  { name: "Amazon",            match: ["amazon"],                     url: "https://www.amazon.com",           search: "https://www.amazon.com/s?k={q}",                                   emoji: "📦", category: "General" },
  { name: "Walmart",           match: ["walmart"],                    url: "https://www.walmart.com",          search: "https://www.walmart.com/search?q={q}",                             emoji: "🛒", category: "General" },
  { name: "Costco",            match: ["costco"],                     url: "https://www.costco.com",           search: "https://www.costco.com/CatalogSearch?keyword={q}",                 emoji: "🏬", category: "General" },
  { name: "eBay",              match: ["ebay"],                       url: "https://www.ebay.com",             search: "https://www.ebay.com/sch/i.html?_nkw={q}",                         emoji: "🔖", category: "General" },

  // ---- Clothing ----
  { name: "ASOS",              match: ["asos"],                       url: "https://www.asos.com",             search: "https://www.asos.com/search/?q={q}",                               emoji: "👗", category: "Clothing" },
  { name: "Zara",              match: ["zara"],                       url: "https://www.zara.com/us/",         search: "https://www.zara.com/us/en/search?searchTerm={q}",                 emoji: "🖤", category: "Clothing" },
  { name: "H&M",               match: ["h&m", "hm", "handm"],         url: "https://www2.hm.com/en_us/",       search: "https://www2.hm.com/en_us/search-results.html?q={q}",              emoji: "👚", category: "Clothing" },
  { name: "Anthropologie",     match: ["anthropologie", "anthro"],    url: "https://www.anthropologie.com",    search: "https://www.anthropologie.com/search?q={q}",                       emoji: "🌸", category: "Clothing" },
  { name: "Free People",       match: ["free people", "freepeople"],  url: "https://www.freepeople.com",       search: "https://www.freepeople.com/search?q={q}",                          emoji: "🕊️", category: "Clothing" },
  { name: "Urban Outfitters",  match: ["urban outfitters", "urban"],  url: "https://www.urbanoutfitters.com",  search: "https://www.urbanoutfitters.com/search?q={q}",                     emoji: "🎧", category: "Clothing" },
  { name: "Madewell",          match: ["madewell"],                   url: "https://www.madewell.com",         search: "https://www.madewell.com/search?q={q}",                            emoji: "👖", category: "Clothing" },
  { name: "J.Crew",            match: ["j.crew", "jcrew"],            url: "https://www.jcrew.com",            search: "https://www.jcrew.com/search?N=0&Ntt={q}",                         emoji: "⛵", category: "Clothing" },
  { name: "Gap",               match: ["gap"],                        url: "https://www.gap.com",              search: "https://www.gap.com/browse/search.do?searchText={q}",              emoji: "🧢", category: "Clothing" },
  { name: "Old Navy",          match: ["old navy", "oldnavy"],        url: "https://oldnavy.gap.com",          search: "https://oldnavy.gap.com/browse/search.do?searchText={q}",          emoji: "⚓", category: "Clothing" },
  { name: "Abercrombie",       match: ["abercrombie", "a&f"],         url: "https://www.abercrombie.com",      search: "https://www.abercrombie.com/shop/us/search?searchTerm={q}",        emoji: "🦌", category: "Clothing" },
  { name: "American Eagle",    match: ["american eagle", "ae", "aerie"], url: "https://www.ae.com",            search: "https://www.ae.com/us/en/s/{q}",                                   emoji: "🦅", category: "Clothing" },
  { name: "Aritzia",           match: ["aritzia"],                    url: "https://www.aritzia.com",          search: "https://www.aritzia.com/us/en/search?q={q}",                       emoji: "🤍", category: "Clothing" },
  { name: "Revolve",           match: ["revolve"],                    url: "https://www.revolve.com",          search: "https://www.revolve.com/r/Search.jsp?search={q}",                  emoji: "✨", category: "Clothing" },
  { name: "Lulus",             match: ["lulus"],                      url: "https://www.lulus.com",            search: "https://www.lulus.com/search?q={q}",                               emoji: "💃", category: "Clothing" },
  { name: "Princess Polly",    match: ["princess polly"],             url: "https://us.princesspolly.com",     search: "https://us.princesspolly.com/search?q={q}",                        emoji: "👑", category: "Clothing" },
  { name: "Reformation",       match: ["reformation", "ref"],         url: "https://www.thereformation.com",   search: "https://www.thereformation.com/search?q={q}",                      emoji: "🌿", category: "Clothing" },
  { name: "Everlane",          match: ["everlane"],                   url: "https://www.everlane.com",         search: "https://www.everlane.com/search?q={q}",                            emoji: "🤎", category: "Clothing" },
  { name: "Quince",            match: ["quince"],                     url: "https://www.quince.com",           search: "https://www.quince.com/search?q={q}",                              emoji: "🪶", category: "Clothing" },
  { name: "Skims",             match: ["skims"],                      url: "https://skims.com",                search: "https://skims.com/search?q={q}",                                   emoji: "🩶", category: "Clothing" },
  { name: "Lululemon",         match: ["lululemon", "lulu"],          url: "https://shop.lululemon.com",       search: "https://shop.lululemon.com/search?Ntt={q}",                        emoji: "🧘", category: "Activewear" },
  { name: "Nike",              match: ["nike"],                       url: "https://www.nike.com",             search: "https://www.nike.com/w?q={q}",                                     emoji: "👟", category: "Activewear" },
  { name: "Adidas",            match: ["adidas"],                     url: "https://www.adidas.com/us",        search: "https://www.adidas.com/us/search?q={q}",                           emoji: "⚡", category: "Activewear" },
  { name: "SHEIN",             match: ["shein"],                      url: "https://us.shein.com",             search: "https://us.shein.com/pdsearch/{q}",                                emoji: "🎀", category: "Clothing" },

  // ---- Department / shoes ----
  { name: "Nordstrom",         match: ["nordstrom"],                  url: "https://www.nordstrom.com",        search: "https://www.nordstrom.com/sr?keyword={q}",                         emoji: "🛍️", category: "Department" },
  { name: "Nordstrom Rack",    match: ["nordstrom rack", "rack"],     url: "https://www.nordstromrack.com",    search: "https://www.nordstromrack.com/search?query={q}",                   emoji: "🏷️", category: "Department" },
  { name: "Macy's",            match: ["macy", "macys"],              url: "https://www.macys.com",            search: "https://www.macys.com/shop/search?keyword={q}",                    emoji: "⭐", category: "Department" },
  { name: "DSW",               match: ["dsw"],                        url: "https://www.dsw.com",              search: "https://www.dsw.com/en/us/search?q={q}",                           emoji: "👠", category: "Shoes" },
  { name: "Zappos",            match: ["zappos"],                     url: "https://www.zappos.com",           search: "https://www.zappos.com/search?term={q}",                           emoji: "👞", category: "Shoes" },

  // ---- Beauty ----
  { name: "Sephora",           match: ["sephora"],                    url: "https://www.sephora.com",          search: "https://www.sephora.com/search?keyword={q}",                       emoji: "💄", category: "Beauty" },
  { name: "Ulta",              match: ["ulta"],                       url: "https://www.ulta.com",             search: "https://www.ulta.com/search?Ntt={q}",                              emoji: "💅", category: "Beauty" },
  { name: "Glossier",          match: ["glossier"],                   url: "https://www.glossier.com",         search: "https://www.glossier.com/search?q={q}",                            emoji: "🌷", category: "Beauty" },
  { name: "Bath & Body Works", match: ["bath & body", "bath and body", "bbw"], url: "https://www.bathandbodyworks.com", search: "https://www.bathandbodyworks.com/search?q={q}",      emoji: "🕯️", category: "Beauty" },

  // ---- Home ----
  { name: "Wayfair",           match: ["wayfair"],                    url: "https://www.wayfair.com",          search: "https://www.wayfair.com/keyword.php?keyword={q}",                  emoji: "🛋️", category: "Home" },
  { name: "IKEA",              match: ["ikea"],                       url: "https://www.ikea.com/us/en/",      search: "https://www.ikea.com/us/en/search/?q={q}",                         emoji: "🪑", category: "Home" },
  { name: "West Elm",          match: ["west elm", "westelm"],        url: "https://www.westelm.com",          search: "https://www.westelm.com/search/results.html?words={q}",            emoji: "🏡", category: "Home" },
  { name: "Crate & Barrel",    match: ["crate", "crate & barrel"],    url: "https://www.crateandbarrel.com",   search: "https://www.crateandbarrel.com/search?query={q}",                  emoji: "🍽️", category: "Home" },
  { name: "Pottery Barn",      match: ["pottery barn"],               url: "https://www.potterybarn.com",      search: "https://www.potterybarn.com/search/results.html?words={q}",        emoji: "🛏️", category: "Home" },
  { name: "The Home Depot",    match: ["home depot", "homedepot"],    url: "https://www.homedepot.com",        search: "https://www.homedepot.com/s/{q}",                                  emoji: "🔨", category: "Home" },
  { name: "Lowe's",            match: ["lowe", "lowes"],              url: "https://www.lowes.com",            search: "https://www.lowes.com/search?searchTerm={q}",                      emoji: "🪛", category: "Home" },

  // ---- Resale ----
  { name: "Poshmark",          match: ["poshmark", "posh"],           url: "https://poshmark.com",             search: "https://poshmark.com/search?query={q}",                            emoji: "💗", category: "Resale" },
  { name: "Mercari",           match: ["mercari"],                    url: "https://www.mercari.com",          search: "https://www.mercari.com/search/?keyword={q}",                      emoji: "📮", category: "Resale" },
  { name: "ThredUp",           match: ["thredup", "thred up"],        url: "https://www.thredup.com",          search: "https://www.thredup.com/products?search_tags={q}",                 emoji: "♻️", category: "Resale" },
  { name: "Depop",             match: ["depop"],                      url: "https://www.depop.com",            search: "https://www.depop.com/search/?q={q}",                              emoji: "🧵", category: "Resale" },
  { name: "Etsy",              match: ["etsy"],                       url: "https://www.etsy.com",             search: "https://www.etsy.com/search?q={q}",                                emoji: "🎨", category: "Handmade" },

  // ---- Hobby / other ----
  { name: "Best Buy",          match: ["best buy", "bestbuy"],        url: "https://www.bestbuy.com",          search: "https://www.bestbuy.com/site/searchpage.jsp?st={q}",               emoji: "💻", category: "Tech" },
  { name: "Barnes & Noble",    match: ["barnes", "barnes & noble"],   url: "https://www.barnesandnoble.com",   search: "https://www.barnesandnoble.com/s/{q}",                             emoji: "📚", category: "Books" },
  { name: "Michaels",          match: ["michaels"],                   url: "https://www.michaels.com",         search: "https://www.michaels.com/search?q={q}",                            emoji: "✂️", category: "Crafts" },
  { name: "Hobby Lobby",       match: ["hobby lobby"],                url: "https://www.hobbylobby.com",       search: "https://www.hobbylobby.com/search?text={q}",                       emoji: "🧶", category: "Crafts" },
  { name: "Chewy",             match: ["chewy"],                      url: "https://www.chewy.com",            search: "https://www.chewy.com/s?query={q}",                                emoji: "🐾", category: "Pets" },
  { name: "Petco",             match: ["petco"],                      url: "https://www.petco.com",            search: "https://www.petco.com/shop/en/petcostore/search?Ntt={q}",          emoji: "🐶", category: "Pets" },
];
