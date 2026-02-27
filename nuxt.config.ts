export default defineNuxtConfig({
  modules: ["@nuxtjs/tailwindcss", "@pinia/nuxt"],
  css: ["~/styles/tailwind.css"],
  runtimeConfig: {
    sessionSecret: process.env.SESSION_SECRET || "dev-secret-change-me",
    scheduleView: process.env.SCHEDULE_VIEW || "daily",
    public: {
      scheduleView: process.env.SCHEDULE_VIEW || "daily"
    }
  },
  nitro: {
    storage: {
      db: { driver: "fs", base: "./data" }
    }
  }
});
