"use server";

import { MongoClient, ObjectId } from "mongodb";
import { toast } from "react-toastify";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const additionalInformations = async (
  additionalOne,
  additionalTwo,
  additionalThree,
  activityId
) => {
  // Variable
  const session = await getServerSession(authOptions);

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
        $set: {
          additionalOne,
          additionalTwo,
          additionalThree,
        },
      }
    );

    if (updateResult.matchedCount === 0) {
      throw new Error("Activité non trouvée");
    }
  } catch (e) {
    await client.close();
    throw new Error("Erreur de mise à jour de l'activité : " + e.message);
  }

  await client.close();
};
