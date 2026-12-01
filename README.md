# Summit Trails — Travel Agency Web App

A modern travel agency website with an admin portal, built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Motion**, **MySQL + Drizzle ORM**, **Auth.js** and **Nodemailer**.

There is no online booking or payment. Visitors send an **inquiry**, which is emailed to the agency (with a confirmation copy to the guest) and saved in the database so the team can follow up in the admin portal.

## Features

**Public website**

- Full-screen hero with a destination / activity / duration trip finder
- Mega menu for destinations, activities and trekking regions, with a slide-out menu on mobile
- Homepage tour sections chosen in the admin, plus destinations, trekking regions, activities, a reviews carousel, the blog and a call-to-action
- Trip listing with search, filters (destination, activity, region, duration) and sorting
- Tour page: photo gallery with lightbox, quick-facts grid, highlights, day-by-day itinerary, inclusions and exclusions, travel guide sections, FAQs, reviews, similar trips, a sticky price and inquiry box, and Schema.org data for search engines
- Inquiry and contact forms with validation, a hidden spam trap and rate limiting
- Blog with categories, reviews page with a review form (reviews are held for approval), FAQs, and editable content pages
- Dark mode, smooth scrolling, scroll-in animations and support for the reduce-motion setting; layouts work from 320px phones up to large desktops

**Admin portal (`/admin`)**

- Dashboard with stats, a 14-day inquiry chart, the most-requested trips and the latest inquiries
- Tours: create, edit, duplicate, publish or feature, using a tabbed editor for details, trip facts, pricing, gallery, itinerary, inclusions, guide sections, FAQs and SEO
- Destinations, activities and trekking regions
- Homepage sections: pick tours, set their order and show or hide each section
- Inquiries: filter by status, search, page through results, change status, add internal notes, and reply by email or WhatsApp
- Reviews (approve, hide, edit, add), blog posts and categories, content pages, FAQs
- Site settings: contact details, hero, social links and the email address that receives inquiries
- Users with admin and editor roles, plus password changes
- Image uploads, stored in `./uploads` and served from `/uploads/...`

## Getting started

Requirements: Node.js 20+ and Docker (or your own MySQL 8 server).

```bash
cp .env.example .env          # then set AUTH_SECRET (npx auth secret) and the other values
docker compose up -d          # starts MySQL 8.4 on port 3306
npm install
npm run db:migrate            # creates the tables
npm run db:seed               # sample tours, content and the admin user
npm run dev
```

- Website: http://localhost:3000
- Admin: http://localhost:3000/admin. Sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`, and change the password under **Users** after the first login.

> `npm run db:seed` replaces all website content (tours, pages, blog and so on) with the sample data. It keeps inquiries and user accounts.

## Email

Set the `SMTP_*` variables in `.env` to send real email (Gmail, Zoho, Amazon SES, Brevo, and so on). If `SMTP_HOST` is empty, emails are **printed to the server console** instead, which is handy in development. Inquiries go to the **Inquiry email** set in _Admin → Site settings_, or to `ENQUIRY_TO` if that is empty.

## Database

- Schema: `src/db/schema.ts`
- After changing the schema: `npm run db:generate` then `npm run db:migrate`
- Browse the data: `npm run db:studio`

## Project structure

```
src/
  app/(site)/        public pages
  app/admin/         login + admin portal (protected by middleware)
  components/site/   public UI (header, cards, forms, animations)
  components/admin/  admin UI (tables, editors, managers)
  db/                Drizzle schema, client, seed
  lib/               queries, server actions, mail, utils
```

## Deploying

Run `npm run build && npm start` on any Node host (or a Docker/VPS setup) with a MySQL database. Keep the `uploads/` folder on persistent storage. On serverless hosts such as Vercel, move image uploads to S3, Cloudinary or similar.

Sample photos are from [Unsplash](https://unsplash.com). Replace them with your own photos before going live.
