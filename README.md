# 🛍️ Shop Hub

Search once, and see that search run across every store you've linked — like Google
Shopping or Pinterest, but only your favorite stores.

Type "white sneakers," hit **Search all**, and you get a dashboard with one card per
store. Click through them one at a time or open them all at once, tick off the ones
you've looked at, and save anything you love to a single wishlist.

Everything lives in your own browser. No account, no signup, nothing sent anywhere.

---

## How to start using it

### The fastest way — just open it

Download `shop-hub-standalone.html` and double-click it. That's the whole app in one
file. It works offline and needs nothing installed.

### The better way — put it online (free, ~2 minutes)

Hosting it means you can use it on your phone, and your list follows you to any
device you open it on.

1. Go to this repo on GitHub → **Settings** → **Pages** (left sidebar)
2. Under **Source**, choose **Deploy from a branch**
3. Pick the branch this code is on — `claude/cute-shopping-app-t0dovj`, or `main`
   once it's merged — and folder `/ (root)`, then **Save**
4. Wait about a minute, refresh, and GitHub shows you your link — something like
   `https://methell.github.io/Miranda-s-Test-Repository/`

Open that link on your phone and **Add to Home Screen** — it'll sit there like a
real app with its own icon.

> One thing worth knowing: your stores and saved items are stored per-browser, so
> your phone and your laptop keep separate lists. Use **Back up my data** at the
> bottom of the page to move them between devices.

---

## Using it

**Add your stores.** Click **+ Add store** and start typing a name. About 55 popular
stores are already known — Target, Sephora, Nordstrom, Etsy, Anthropologie, Poshmark,
Lululemon and more — and picking one fills in everything for you. For anything else,
type the name and website and you're done.

**Search.** Type what you want in the big box at the top and hit **Search all**.

**Work through the results.** Each store gets a card. **See results ↗** opens that
store's own search page in a new tab, and the card turns green so you know you've
been there. **Open all ↗** launches every store at once (your browser may ask you to
allow pop-ups the first time).

**Narrow it down.** Use the chips to search only your favorites, or only one category —
handy when you want shoes and don't need your home-goods stores in the mix.

**Save what you find.** Tap 💖 on any store card to save an item with its price, link,
and a note. It all collects in the **Saved** tab.

---

## Adding a store we don't know yet

Two options, and the easy one is fine most of the time.

**Easy:** just leave the search link blank. Shop Hub falls back to searching that
site through Google, which works for every store. Slightly less precise, and the card
shows a small "no direct search" tag so you know.

**Exact:** give it the store's own search link. Go to the store, search for anything,
and copy the URL from your address bar. Replace what you searched for with `{q}`:

```
you searched:   https://www.shopname.com/search?q=white+sneakers
paste this:     https://www.shopname.com/search?q={q}
```

Hit **Test this link ↗** in the form to confirm it works before saving.

The ~55 built-in stores use each retailer's known search format, but retailers do
change these from time to time. If one starts landing on the wrong page, click ✏️ on
that store and fix its link — no code changes needed.

---

## Why it opens tabs instead of showing products inline

Worth being upfront about, because it's the one thing that isn't like Google Shopping.

A real unified product grid — photos, prices, and titles from Target and Sephora
side by side in one page — isn't something a browser-only app can do:

- **Browsers block cross-site data.** A page on your domain can't read target.com's
  search results. That's a core security rule, not a limitation to code around.
- **Retailers block embedding.** Almost every major store sends a header that
  forbids their pages from loading inside another site's frame, so an iframe grid
  renders blank.
- **Product data needs permission.** Real product feeds come from retailer or
  affiliate APIs (Amazon PA-API, Rakuten, CJ, Impact, ShareASale), which require a
  separate approved account per merchant.

So Shop Hub does the honest version: it drives every store's own search for you and
keeps track of where you are. One search term, one click per store, one wishlist.

### If you ever want the real product grid

It's genuinely possible, it just needs more than a static page:

1. Sign up for an affiliate network (Rakuten, CJ, and Impact each cover many
   retailers under one login) and get approved for the stores you want.
2. Stand up a small server to hold your API keys and query those product feeds.
   Keys can't live in the browser — anyone could read them.
3. The results view here already renders per-store cards, so it would swap in
   product tiles without a redesign.

Realistically that's a paid host and per-store approvals. The version in this repo
is what works today with zero setup — and there's a bonus: affiliate feeds only cover
stores in those networks, whereas this works with literally any store that has a
search box.

---

## Files

| File | What it is |
|---|---|
| `index.html` | Page structure |
| `styles.css` | All the styling |
| `app.js` | App logic — search, stores, saved items |
| `stores-catalog.js` | The ~55 built-in stores and their search patterns |
| `build-standalone.js` | `node build-standalone.js` bundles it all into one file |
| `shop-hub-standalone.html` | The single-file version, ready to open |

After editing any source file, re-run `node build-standalone.js` to refresh the
standalone copy.
