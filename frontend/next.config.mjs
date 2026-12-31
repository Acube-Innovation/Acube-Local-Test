const production = process.env.NODE_ENV === "production";
const site = process.env.FRAPPE_URL || "http://acube.localhost:8000";

/** @type {import("next").NextConfig} */
export default {
  devIndicators: false,
  ...(production
    ? {
        output: "export",
        assetPrefix: "/assets/my_custom_app/portal",
      }
    : {
        async rewrites() {
          return ["get_profile", "save_record", "attend"].map((method) => {
            const path = "/api/method/my_custom_app.api." + method;
            return { source: path, destination: site + path };
          });
        },
        async redirects() {
          return ["/login", "/me"].map((path) => ({
            source: path,
            destination: site + path,
            permanent: false,
          }));
        },
      }),
};
