export default {
  serverExternalPackages: ["better-auth", "pg", "sharp"],
  async rewrites() {
    return [
      {
        source: "/cms-preview",
        has: [{ type: "query", key: "locale", value: "(?<previewLocale>[A-Za-z0-9-]+)" }],
        destination: "/cms-preview/:previewLocale",
      },
    ];
  },
};
