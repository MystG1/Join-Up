"use server";

import { MongoClient, ObjectId } from "mongodb";
import { toast } from "react-toastify";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const modifyProfil = async (picture, birthday, city) => {
  // Variable
  const session = await getServerSession(authOptions);

  // If the user isn't connected
  if (!session.user) {
    throw new Error("Vous devez être connecté");
  }
  // Connect to MongoDB
  const client = await MongoClient.connect(process.env.MONGODB_CLIENT);

  const db = client.db(process.env.MONGODB_DATABASE);
  const userId = new ObjectId(session.user._id);

  try {
    const updateResult = await db.collection("users").updateOne(
      { _id: new ObjectId(userId) },
      {
        $set: {
          picture,
          birthday,
          city,
        },
      }
    );

    if (updateResult.matchedCount === 0) {
      throw new Error("profil non trouvée");
    }
    await db.collection("activities").updateMany(
      { "chats.userId": new ObjectId(userId), chats: { $exists: true } },
      {
        $set: {
          "chats.$[elem].picture": picture,
        },
      },
      {
        arrayFilters: [{ "elem.userId": new ObjectId(userId) }],
      }
    );

    await db.collection("activities").updateMany(
      { userId: userId },
      {
        $set: { picture: picture },
      }
    );
  } catch (error) {
    await client.close();
    return error.message;
  }
  await client.close();
};
