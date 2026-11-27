import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import clientPromise from "@/lib/mongodb";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
    Credentials({
      name: "Email and Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials.email as string;

        if (!email) {
          return null;
        }

        const client = await clientPromise;
        const db = client.db("clientflow");

        const user = await db.collection("users").findOne({
          email: email.trim().toLowerCase(),
        });

        if (!user) {
          return null;
        }

        const password = credentials.password as string;

        if (!password) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({ token, user, account }) {
      if (account?.provider === "google" && user) {
        const email = user.email?.trim().toLowerCase();

        if (!email) {
          throw new Error("Google email missing");
        }

        const client = await clientPromise;

        const dbUser = await client
          .db("clientflow")
          .collection("users")
          .findOne({
            email,
            googleId: account.providerAccountId,
          });

        if (!dbUser) {
          throw new Error("Google account not found");
        }

        token.uid = dbUser._id.toString();
      } else if (user) {
        token.uid = user.id;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.uid as string;
      }

      return session;
    },

    async signIn({ account, profile, user }) {
      if (account?.provider !== "google") {
        return true;
      }

      const email = profile?.email?.trim().toLowerCase();

      if (!email || profile?.email_verified !== true) {
        return false;
      }

      const client = await clientPromise;
      const db = client.db("clientflow");
      const usersCollection = db.collection("users");

      const existingUser = await usersCollection.findOne({ email });

      if (existingUser) {
        if (existingUser.googleId && existingUser.googleId !== profile?.sub) {
          return false;
        }

        if (existingUser.password && !existingUser.googleId) {
          return false;
        }

        await usersCollection.updateOne(
          { _id: existingUser._id },
          {
            $set: {
              googleId: profile.sub,
            },
          },
        );

        user.id = existingUser._id.toString();
        return true;
      }

      const result = await usersCollection.insertOne({
        name: profile?.name ?? user.name ?? "Google User",
        email,
        googleId: profile.sub,
        createdAt: new Date(),
      });

      user.id = result.insertedId.toString();

      return true;
    },
  },
});
