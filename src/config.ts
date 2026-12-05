import "dotenv/config";
import { z } from "zod";
export const env = z.object({
 NODE_ENV:z.enum(["development","test","production"]).default("development"),
 PORT:z.coerce.number().default(4000),
 DATABASE_URL:z.string().url(),
 JWT_ACCESS_SECRET:z.string().min(32),
 JWT_REFRESH_SECRET:z.string().min(32),
 CORS_ORIGIN:z.string().default("*")
}).parse(process.env);
