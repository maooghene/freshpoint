import ImageKit from "imagekit"; // FIXED: Uses the verified package name

let client: ImageKit | undefined;

// The ImageKit SDK throws if its keys are missing, so the client is created on
// first use instead of at import time. That keeps `next build` working when the
// build environment has no server-side ImageKit keys (e.g. Cloudflare Workers
// Builds); the keys are only needed when a request actually uses ImageKit.
function getClient(): ImageKit {
  if (!client) {
    client = new ImageKit({
      publicKey: process.env.IMAGEKIT_PUBLIC_KEY!,
      privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
      urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT!,
    });
  }
  return client;
}

const imagekit = new Proxy({} as ImageKit, {
  get(_target, prop) {
    const instance = getClient();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export default imagekit;
