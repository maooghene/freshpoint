# FreshPoint landing redesign: handoff

This is the full FreshPoint repo with the `landing-redesign` work already applied
(branched from main at dc8edc0). Nothing is merged or pushed yet.

## What was changed (4 commits)
1. public/landing/*.webp: small optimized images (hero 49 KB vs 3.4 MB original)
2. Banner is now in normal flow (it was hidden under the fixed navbar); navbar is sticky; mobile bar slimmer
3. components/navbar/MobileDrawer.tsx: new sliding side panel (shadcn Sheet) replacing the full-screen menu;
   components/ui/sheet.tsx gets an overlayClassName prop; app/globals.css gets drawer/reveal CSS
4. New landing page: app/(public)/page.tsx + components/landing/*; old Hero/HowItWorks/CTA etc. removed

## To check before merging
- Barbershop link uses /explore?category=BARBER (a guess): confirm the real key in the admin categories
- Confirm the hero image loads on the Cloudflare deployment
- Test the menu signed in, and featured providers/reviews with real data
- Run: npm install && npm run lint && npx tsc --noEmit && npm run build

## Git steps (needs the person's own GitHub login)
git checkout -b landing-redesign   (if not already on it)
git add -A && git commit
git push origin landing-redesign   then open a pull request into main
