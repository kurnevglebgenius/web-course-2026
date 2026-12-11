export default {
  serverExternalPackages: ['better-sqlite3'],
  async rewrites() {
    // На Vercel все операции с временной SQLite идут через один обработчик.
    return {
      beforeFiles: [{ source: '/api/:path*', destination: '/backend/:path*' }]
    };
  }
};
