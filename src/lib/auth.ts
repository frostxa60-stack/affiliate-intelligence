import NextAuth, { type AuthOptions } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const authOptions: AuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt' as const,
    maxAge: 60 * 60 * 24 * 30,
  },
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        isSignUp: { label: 'isSignUp', type: 'hidden' },
        niche: { label: 'niche', type: 'text' },
      },
      authorize: async (credentials) => {
        if (!credentials) return null;

        const { email, password } = signInSchema.parse(credentials);
        const isSignUp = credentials.isSignUp === 'true';
        const niche = (credentials.niche as string) || null;

        const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

        if (isSignUp) {
          if (user) throw new Error('Email sudah terdaftar');

          const passwordHash = await bcrypt.hash(password, 10);
          const [newUser] = await db.insert(users).values({
            email,
            passwordHash,
            niche,
            resetAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          }).returning();

          return { id: newUser.id, email: newUser.email, plan: newUser.plan };
        }

        if (!user) throw new Error('Email tidak ditemukan');

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) throw new Error('Password salah');

        return { id: user.id, email: user.email, plan: user.plan };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.plan = user.plan ?? 'free';
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.plan = token.plan as string;
      }
      return session;
    },
  },
};

export default authOptions;