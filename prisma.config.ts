import { existsSync } from "fs"
import "dotenv/config"
import { defineConfig } from "prisma/config"

const schema = existsSync("prisma/schema.generated.prisma")
  ? "prisma/schema.generated.prisma"
  : "prisma/schema.prisma"

export default defineConfig({
  schema,
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"] || "file:./prisma/dev.db",
  },
})
