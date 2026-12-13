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

### The invitation

Every sample opens with a formal invitation right after the first screen. Its wording is the `invitation` object in the couple's JSON: `hosts` (one line each), `ask` (the request) and, for the minimal and editorial designs, `pic` (the photograph beside it). Names, date, venues and the reply-by date come from the rest of the file.

The guest accepts or declines there, and the answer is already chosen when the form appears. A Luxury guest who arrives on a personal link sees the invitation addressed to them by name.

### The doors

Luxury websites start at a closed door that the guest slides open. A couple picks one with `"opening"`: `ballroom`, `island`, `garden` or `stone`. Each door is two photographs in `docs/assets/doors/`, one wide and one tall. `src/doors.json` says where the doors sit in each photograph, in percent: left, top, right, bottom and the seam.

### Edit the business page

Prices are in `src/couple.mjs`. The hero and the four opening cards use the photographs in `docs/assets/suites`; `--l --t --cw --ch` in `home.css` say where the blank card sits in each picture, in %. The rest of the copy, the comparison table, the extras and the FAQ are at the top of `src/home.mjs`. Set `ORDER_EMAIL` there to turn the order button into an email.

## What works, and where the limit is

Every sample has a working RSVP. Essential keeps it simple: name, reply and seats, with a plain guest list. Signature adds notes, search and a spreadsheet. A guest replies, comes back later, changes the reply, and the couple sees it at `<slug>/guests/` with totals. Luxury adds invitation codes, personal links and a meal for each seat, and the couple can create new invitations.

GitHub Pages has no database, so replies and invitations stay in the browser that made them. To take real replies from many phones:

- Replace the functions in `src/static/store.js` with calls to a server.
- Put the guest list behind a login and check invitation codes on that server. Today both are visible to anyone.
- Send the couple an email when a reply arrives.

The order form on the business page adds up the price and copies the details. It takes no payment and sends nothing.
