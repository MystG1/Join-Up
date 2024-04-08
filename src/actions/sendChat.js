"use server";

import { MongoClient, ObjectId } from "mongodb";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const sendChat = async (
  chatContent,

  activityId
) => {
  // Variable
  const session = await getServerSession(authOptions);
  const userId = new ObjectId(session.user._id);
  const creationDate = new Date();
  const chatData = {
    userId,
    chatId: new ObjectId(),
    picture: session.user.picture,
    firstName: session.user.firstName,
    lastName: session.user.lastName,
    content: chatContent,
    creationDate,
  };

  // If the user isn't connected
  if (!session.user) {
    throw new Error("Vous devez être connecté");
  }
  // Connect to MongoDB
  const client = await MongoClient.connect(process.env.MONGODB_CLIENT);

  const db = client.db(process.env.MONGODB_DATABASE);

  try {
    const updateResult = await db.collection("activities").updateOne(
      { _id: new ObjectId(activityId) },
      {
        $push: {
          chats: chatData,
        },
      }
    );

    if (updateResult.matchedCount === 0) {
      throw new Error("Activité non trouvée");
    }
  } catch (error) {
    await client.close();
    return error.message;
  }
  await client.close();
};
