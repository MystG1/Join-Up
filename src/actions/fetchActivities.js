"use server";

import { MongoClient } from "mongodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const fetchActivities = async () => {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    throw new Error("Vous devez être connecté");
  }

  const client = await MongoClient.connect(process.env.MONGODB_CLIENT);
  const db = client.db(process.env.MONGODB_DATABASE);

  try {
    const activities = await db.collection("activities").find().toArray();

    await client.close();

    const formattedActivities = activities.map((activity) => ({
      activityName: activity.activityName,
      description: activity.description,
      peopleMaxNumber: activity.peopleMaxNumber,
      city: activity.city,
      meetingTime: activity.meetingTime,
      typeOfActivity: activity.typeOfActivity,
      userCreatorId: activity.userCreatorId,
      idOfPeopleInTheActivity: activity.idOfPeopleInTheActivity,
      creation: activity.creation,
    }));

    return formattedActivities;
  } catch (error) {
    // Gérer les erreurs
    await client.close();
    throw new Error(error.message);
  }
};
