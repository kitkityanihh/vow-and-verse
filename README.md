# Vow & Verse

Business page for a wedding website studio, with twelve sample couple websites: four for each package, one per design direction.

Live: https://kitkityanihh.github.io/vow-and-verse/

| | Classic Elegance | Modern Minimalist | Romantic Floral | Luxury Editorial |
|---|---|---|---|---|
| Essential | paolo-and-regina | kai-and-bea | luis-and-althea | marco-and-celine |
| Signature | andres-and-sofia | jace-and-mika | gabriel-and-hana | rafael-and-ines |
| Luxury | miguel-and-amara | theo-and-lia | enzo-and-camille | sebastian-and-noelle |

The couples are fictional and their photographs are AI-generated.

## How it works

Every couple is one file in `src/couples/`. One shared template turns it into a website. The package decides which sections appear, and the style and theme decide how they look.

```
node build.mjs
```

writes the whole site to `docs/`, which GitHub Pages serves. Building needs Node and nothing else.

### Add a couple

1. Copy a file in `src/couples/` that has the package and style you want, and name it after the couple, such as `john-and-jane.json`.
2. Change the slug, names, date, venues, story and colors.
3. Put the photographs in `docs/assets/photos/<slug>/` as `<name>.webp`, with an 800px copy named `<name>-sm.webp`, and add their sizes to `src/photos.json`.
4. Run the build. It stops if a slug is badly formed or already taken.

### Edit the business page

Prices are in `src/couple.mjs`. The rest of the copy, the comparison table, the extras and the FAQ are at the top of `src/home.mjs`. Set `ORDER_EMAIL` there to turn the order button into an email.

## What is a demo

- RSVP forms check what guests type but do not send or store it. Real replies need a server and a database.
- Sample guest codes are inside the page. Real codes must be checked on a server.
- The order form adds up the price and copies the details. It takes no payment and sends nothing.
- There is no admin dashboard yet.
