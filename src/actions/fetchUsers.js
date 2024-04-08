"use server";

import { MongoClient, ObjectId } from "mongodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
export const fetchUsers = async () => {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    throw new Error("Vous devez être connecté");
  }

  const client = await MongoClient.connect(process.env.MONGODB_CLIENT);
  const db = client.db(process.env.MONGODB_DATABASE);

  try {
    const users = await db.collection("users").find().toArray();

    await client.close();

    const formattedUsers = users.map((user) => ({
      _id: user._id.toString(),
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      birthday: user.birthday,
      city: user.city,
      gender: user.gender,
      picture: user.picture,
      creation: user.creation,
    }));

    return formattedUsers;
  } catch (error) {
    await client.close();
    throw new Error(error.message);
  }
};
