"use server";

import { MongoClient, ObjectId } from "mongodb";
import { toast } from "react-toastify";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const createActivity = async (
  activityName,
  description,
  peopleMaxNumber,
  city,
  meetingTime,
  typeOfActivity
) => {
  // Variable
  const session = await getServerSession(authOptions);

  // If the user isn't connected
  if (!session.user) {
    throw new Error("Vous devez être connecté");
  }
  if (
    !activityName ||
    !description ||
    !peopleMaxNumber ||
    !city ||
    !meetingTime ||
    !typeOfActivity
  ) {
    throw new Error("Aucun champ ne doit être vide !");
  }

  // Connect to MongoDB
  const client = await MongoClient.connect(process.env.MONGODB_CLIENT);

  const db = client.db(process.env.MONGODB_DATABASE);

  try {
    let activity = await db
      .collection("activities")
      .find({ activityName: { $eq: activityName } })
      .limit(1)
      .toArray();

    // If the activityName is already used
    if (activity.length !== 0) {
      await client.close();
      throw new Error("Ce nom d'activité est déjà utilisé");
    }

    await db.collection("activities").insertOne({
      activityName,
      description,
      peopleMaxNumber,
      city,
      meetingTime,
      typeOfActivity,
      userCreatorId: new ObjectId(session.user._id),
      idOfPeopleInTheActivity: [new ObjectId(session.user._id)],
      creation: new Date(),
    });
  } catch (error) {
    await client.close();
    return error.message;
  }

  await client.close();
};
