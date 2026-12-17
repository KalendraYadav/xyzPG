# Maa Jagdamba PG

Website and owner dashboard for PG accommodation: Next.js, TypeScript, Tailwind, Supabase, Google Sheets.

## Preview the design (no accounts needed)
Needs Node.js 20.9 or newer.

    npm install
    cp .env.example .env.local     # set NEXT_PUBLIC_DEMO=1
    npm run dev                    # http://localhost:3000

Demo mode shows labelled sample listings and placeholder pictures. **Turn it off before going live.**

## Go live

### 1. Supabase (properties, photos, enquiries, owner login)
1. Create a project at supabase.com (choose a region in India).
2. SQL Editor: run all of `supabase/schema.sql`.
3. Authentication: **turn off new user sign-ups**. Then add one user (the owner) with a strong password.
4. SQL Editor, with the owner's email:

       insert into public.admins (user_id) select id from auth.users where email = 'owner@example.com';

5. Copy the Project URL and the anon / publishable key (never the service_role key).

### 2. Hosting
Push this folder to a private GitHub repository and import it into Netlify (or Vercel).
Add the variables from `.env.example`, leaving `NEXT_PUBLIC_DEMO` empty. Redeploy after changing any variable.

Vercel's free Hobby plan is for non-commercial use, so a business site there needs the paid Pro plan.
Netlify's free plan is reported to allow commercial use; check its current terms and monthly limits.

### 3. Fill in the business, at `/admin`
1. **Business details**: WhatsApp number, phone, address, hours, About text, and optionally a homepage photo or a transparent cut-out of a resident
   (with their permission). Without one, the built-in moving-in artwork is shown.
2. **Properties > Add PG**: rooms, rent, deposit, facilities, location, nearby places, photos. Tick *Show on website*.

Use real photos of your own rooms (landscape, daylight, 1600 px or wider). Only list facilities and landmarks you have checked.

### 4. Student rent and reminders
Follow `google-apps-script/SETUP.md`.

## Without Supabase
Leave the Supabase variables empty and edit `content/site.json` and `content/properties.json`
(shape: `Property` in `src/lib/types.ts`; put photos in `public/`). The enquiry form then opens WhatsApp. There is no dashboard.

## Where things are
| Data | Stored in | Who can read it |
|---|---|---|
| Properties, business details | Supabase | Public (published properties only) |
| Photos and videos | Supabase Storage | Public by link |
| Enquiries | Supabase | Owner only; anyone can submit |
| Students, rent, payments, reminder logs | Your private Google Sheet | Owner only, through the sheet or `/admin` |

**Search filters:** location, gender, rent range, seater and AC / non-AC. Set AC or Non-AC for each room type in the dashboard.

**Reviews:** visitors submit them at the bottom of every public page; they appear only after you approve them under `/admin/reviews`.
The average and count come from approved reviews only. Never add made-up reviews.

**Blog:** edit under `/admin/blog` (or `content/blog.json` without Supabase). For local search, write about your real area,
nearby colleges and properties, add the business to Google Business Profile and submit `/sitemap.xml` in Google Search Console.

**Upgrading an earlier copy:** run `supabase/schema.sql` again, then re-save each property so its rooms get AC or Non-AC.

Pages: `/`, `/blog`, `/blog/[slug]`, `/explore`, `/pg/[slug]`, `/saved`, `/compare`, `/about`, `/facilities`, `/contact`, `/admin/*`.
"Saved" is kept in the visitor's own browser. There are no visitor accounts, so there is no Profile tab.

## Free-tier limits to watch (Supabase, checked December 2026)
500 MB database, 1 GB file storage, 5 GB egress (plus 5 GB cached), 50 MB per file.
**Free projects are paused after a week of inactivity**; restore from the Supabase dashboard if that happens.
Put videos on YouTube and paste the link.

## Tests
    npm test            # database access rules, and rent/reminder logic
    npm run typecheck
    npm run build

Not yet tested against live services: a real Supabase project, a real Google deployment, Meta's WhatsApp API,
hosting, and physical phones. Do one end-to-end check after setup, with your own number as the first "student".

## Before launch
- [ ] `NEXT_PUBLIC_DEMO` is empty and `NEXT_PUBLIC_SITE_URL` is your real address
- [ ] Sign-ups disabled in Supabase
- [ ] Every property's *Get Directions* opens the correct building
- [ ] WhatsApp buttons open the owner's number
- [ ] A short privacy notice is added if your adviser says you need one (you collect names and numbers)
