import { MongoClient } from "mongodb";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import NextAuth from "next-auth/next";

export const authOptions = {
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {},

      async authorize(credentials) {
        const { email, password } = credentials;

        try {
          const client = await MongoClient.connect(process.env.MONGODB_CLIENT);

          const db = client.db(process.env.MONGODB_DATABASE);

          let user = await db
            .collection("users")
            .find({ email })
            .limit(1)
            .toArray();

          if (user.length === 0) {
            await client.close();

            throw new Error("Cet utilisateur n'existe pas");
          }

          const isPasswordValid = await bcrypt.compare(
            password,
            user[0].password
          );

          if (!isPasswordValid) {
            await client.close();

            throw new Error("Le mot de passe est incorrect");
          }

          user = user.map((user) => ({
            _id: user._id.toString(),
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            birthday: user.birthday,
            city: user.city,
            gender: user.gender,
            picture: user.picture,
            creation: user.creation,
          }))[0];

          await client.close();

          return user;
        } catch (e) {
          throw new Error(e.message);
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/",
  },
  callbacks: {
    async jwt({ token, user }) {
      user && (token.user = user);
      return token;
    },
    async session({ session, user, token }) {
      session.user = token.user;

      const { email } = session.user;

      const client = await MongoClient.connect(process.env.MONGODB_CLIENT);

      const db = client.db(process.env.MONGODB_DATABASE);

      let userDB = await db
        .collection("users")
        .find({ email })
        .limit(1)
        .toArray();

      userDB = userDB.map((user) => ({
        _id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        birthday: user.birthday,
        city: user.city,
        gender: user.gender,
        picture: user.picture,
        creation: user.creation,
      }))[0];

      await client.close();

      return {
        ...session,
        user: {
          ...userDB,
        },
      };
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
