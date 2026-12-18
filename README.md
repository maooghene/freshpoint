This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Deploy on Cloudflare Workers

This project includes an experimental vinext toolchain alongside the existing Next.js scripts:

```bash
npm run dev:vinext
npm run build:vinext
npm run start:vinext
npm run deploy:vinext
```

The Cloudflare Worker name is configured as `freshpoint` in `cloudflare.config.ts`. Set sensitive values as Worker secrets rather than committing them. Before deploying, verify that the Worker has every required variable and binding, and configure a Worker-compatible PostgreSQL connection (typically through Hyperdrive). Runtime services that rely on Node.js networking, such as SMTP email, also need to be verified in the Workers runtime.

Use a Node.js version supported by the installed Cloudflare `cf` CLI.

The vinext setup currently disables response/data caching and image optimization. `next/image` therefore does not resize images in this configuration. The vinext compatibility scan and production build are useful checks, but test authentication, database access, webhooks, email, and other server routes in a Cloudflare preview before promoting a deployment.
