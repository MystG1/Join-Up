import { MongoClient } from "mongodb";
import { NextResponse } from "next/server";

export async function POST(request) {
  // Get the pseudo from the request body
  const data = await request.json();
  const { activityName } = data;
  let client;

  try {
    // Connect to the MongoDB cluster
    client = await MongoClient.connect(process.env.MONGODB_CLIENT);

    // Connect to the MongoDB database
    const db = client.db(process.env.MONGODB_DATABASE);

    // FIRST: Get the activity
    let activity = await db
      .collection("activities")
      .find({ activityName })
      .limit(1)
      .toArray();

    if (!activity) {
      alert("test");
      await client.close();
      throw new Error("Cet activité n'existe pas");
    }

    // Formatting
    activity = activity.map((activity) => ({
      ...activity,
      _id: activity._id.toString(),
    }))[0];

    await client.close();

    return NextResponse.json(
      {
        activity,
      },
      { status: 200 }
    );
  } catch (e) {
    await client.close();
    throw new Error(e.message);
  }
}
