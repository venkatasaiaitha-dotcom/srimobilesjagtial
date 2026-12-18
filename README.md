# Sri Mobiles Jagtial (`@srimobilesjgl`) — Storefront & Admin

A modern, animated mobile retail e-commerce website built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Supabase**.

## Store Details Integrated
- **Store**: Sri Mobiles Jagtial (`@srimobilesjgl`)
- **Address**: Yawar Road, Near Noor Masjid, Beside Balaji Medical (Opp. Durga Theatre Galli), Jagtial, Telangana 505327
- **Mobile & WhatsApp**: `+91 83400 08000`
- **WhatsApp Channel**: `https://whatsapp.com/channel/0029VbDcqG5HVvTgYoDqJ81q`

## Features
- **Dynamic Special Offer Banners**: Controlled directly from `/admin`, rotating at the top of the homepage with Cobalt, Amber, Emerald, and Slate themes.
- **Protected Admin Dashboard (`/admin`)**:
  - Role/session-protected login gate (supports `.env.local` `ADMIN_EMAIL` + `ADMIN_PASSWORD` and/or Supabase Auth `admin_profiles`).
  - Add, edit, and delete products (pricing, stock, flags, RAM/storage variants, color swatches, and image upload to Supabase Storage or local `/public/uploads`).
  - Create, edit, toggle visibility, and delete Special Offer Banners.
  - View store reservations and footer owner inquiries, plus one-click catalog sync to Supabase.
- **Full Catalogue (`/shop`) & Product Details (`/products/[slug]`)**: Search, multi-attribute filters, sorting, interactive colour + variant selectors, and WhatsApp enquiry buttons.
- **Reservation Bag & Checkout (`/cart`, `/checkout`)**: Persistent local bag, variant editing, sample promo codes (`SRI500`, `JAGTIAL1000`), Pay-at-Store / WhatsApp confirmation.
- **Direct Footer Owner Contact Form**: Submits inquiries to `/api/inquiries` (Supabase `contact_inquiries`).

## Setup
1. Copy `.env.local.example` to `.env.local` and configure Supabase keys plus `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET`.
2. Run `supabase/schema.sql` in your Supabase SQL Editor.
3. Run `npm install && npm run dev`.
