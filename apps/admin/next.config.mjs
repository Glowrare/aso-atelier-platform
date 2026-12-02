function remotePatterns() {
  const patterns = [
    {
      protocol: 'https',
      hostname: 'firebasestorage.googleapis.com',
      port: '',
      pathname: '/v0/b/**',
    },
    {
      protocol: 'http',
      hostname: '127.0.0.1',
      port: '9200',
      pathname: '/**',
    },
    {
      protocol: 'http',
      hostname: 'localhost',
      port: '9200',
      pathname: '/**',
    },
    {
      protocol: 'http',
      hostname: 'localhost',
      port: '3000',
      pathname: '/**',
    },
    {
      protocol: 'http',
      hostname: '127.0.0.1',
      port: '3000',
      pathname: '/**',
    },
  ];

  const publicBase = process.env.R2_PUBLIC_BASE_URL;
  if (publicBase) {
    try {
      const url = new URL(publicBase);
      const alreadyListed = patterns.some(
        (pattern) =>
          pattern.hostname === url.hostname && pattern.port === url.port,
      );
      if (!alreadyListed) {
        patterns.push({
          protocol: url.protocol.replace(':', ''),
          hostname: url.hostname,
          port: url.port,
          pathname: '/**',
        });
      }
    } catch {
      // An invalid public base URL should not stop the app from building.
    }
  }

  return patterns;
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@aso-atelier/ui'],
  images: {
    remotePatterns: remotePatterns(),
  },
};

export default nextConfig;
