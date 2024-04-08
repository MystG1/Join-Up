"use server";

import { MongoClient, ObjectId } from "mongodb";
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
      _id: activity._id.toHexString(), // Convert ObjectId to string
      activityName: activity.activityName,
      description: activity.description,
      peopleMaxNumber: activity.peopleMaxNumber,
      city: activity.city,
      meetingTime: activity.meetingTime,
      typeOfActivity: activity.typeOfActivity,
      userCreatorId: activity.userCreatorId.toHexString(), // Convert ObjectId to string
      idOfPeopleInTheActivity: activity.idOfPeopleInTheActivity.map((id) =>
        id.toString()
      ),
      numberOfIds: activity.idOfPeopleInTheActivity.length,

      creation: activity.creation,
    }));

    return formattedActivities;
  } catch (error) {
    // Handle errors
    await client.close();
    throw new Error(error.message);
  }
};
