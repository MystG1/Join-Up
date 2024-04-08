"use server";

import { MongoClient, ObjectId } from "mongodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const deleteActivity = async (activityId) => {
  const client = await MongoClient.connect(process.env.MONGODB_CLIENT);
  const db = client.db(process.env.MONGODB_DATABASE);

  try {
    const deletionResult = await db.collection("activities").deleteOne({
      _id: new ObjectId(activityId),
    });
  } catch (error) {
    await client.close();
    return error.message;
  }
  await client.close();
};
