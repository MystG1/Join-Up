"use server";

import { MongoClient, ObjectId } from "mongodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const leaveActivity = async (activityId) => {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    throw new Error("Vous devez être connecté");
  }

  const client = await MongoClient.connect(process.env.MONGODB_CLIENT);
  const db = client.db(process.env.MONGODB_DATABASE);

  const userId = new ObjectId(session.user._id);

  try {
    const updateResult = await db
      .collection("activities")
      .updateOne(
        { _id: new ObjectId(activityId) },
        { $pull: { idOfPeopleInTheActivity: userId } }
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
