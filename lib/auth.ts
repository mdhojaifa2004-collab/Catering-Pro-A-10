import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { jwt } from "better-auth/plugins/jwt";
import { MongoClient, ObjectId } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import dns from "node:dns";
import dnsPromises from "node:dns/promises";
import { resolveBetterAuthBaseURL, resolveTrustedOrigins } from "./deployment-urls";

// MongoDB SRV lookups use `node:dns/promises`, which has its own resolver list.
const DNS_SERVERS = ["8.8.8.8", "8.8.4.4"];
dns.setServers(DNS_SERVERS);
dnsPromises.setServers(DNS_SERVERS);

const client = new MongoClient(process.env.MONGODB_URI || "mongodb://localhost:27017");
export const authDb = client.db("catering-pro");
const authUsers = authDb.collection("user");

// Better Auth uses baseURL for OAuth callback URLs, cookie handling, and the
// JWT issuer/audience. Never let a deployed build advertise localhost.
const baseURL = resolveBetterAuthBaseURL(process.env);
const trustedOrigins = resolveTrustedOrigins(process.env, baseURL);

function toObjectId(value: unknown): ObjectId | null {
  if (value instanceof ObjectId) return value;
  if (typeof value === "string" && ObjectId.isValid(value)) return new ObjectId(value);
  return null;
}

export const auth = betterAuth({
  baseURL,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
        google: { 
            clientId: process.env.BETTER_AUTH_GOOGLE_CLIENT_ID as string, 
            clientSecret: process.env.BETTER_AUTH_GOOGLE_CLIENT_SECRET as string, 
        }, 
    },

  user: {
    additionalFields: {
      // Public sign-ups always start as customers. Privileged roles are only
      // assigned server-side from the dedicated registration flow.
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false,
      },
      // Manager accounts stay pending until an admin approves them.
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },
      businessName: {
        type: "string",
        required: false,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  databaseHooks: {
    session: {
      create: {
        // Refuse to create sessions for pending or deactivated accounts so they
        // cannot access any protected page or API until an admin approves them.
        before: async (session) => {
          const userId = toObjectId(session.userId);
          if (!userId) return;
          const user = await authUsers.findOne({ _id: userId });
          if (!user) return;
          if (user.status === "inactive") {
            throw new APIError("FORBIDDEN", {
              message: "Your account has been deactivated. Please contact support.",
            });
          }
          if (user.status === "pending") {
            throw new APIError("FORBIDDEN", {
              message: "Your manager account is pending admin approval. You can sign in once an admin approves it.",
            });
          }
        },
      },
    },
  },
  database: mongodbAdapter(authDb),

  plugins: [
    // Issue Better Auth JWTs alongside sessions so the Express backend can
    // verify bearer tokens via JWKS without touching Better Auth cookies.
    jwt(),
  ],
});
