import { MongoClient } from "mongodb";
import { NextResponse } from "next/server";

export async function GET(req, res) {
  let client;

  try {
    client = await MongoClient.connect(process.env.MONGODB_CLIENT);
    const db = client.db(process.env.MONGODB_DATABASE);

    const activities = await db.collection("activities").find().toArray();

    return NextResponse.json(
      {
        activities,
      },
      { status: 200 }
    );
  } catch (e) {
    console.error(e);
    return new NextResponse(
      "Une erreur est survenue lors du traitement de votre requête",
      { status: 500 }
    );
  } finally {
    if (client) {
      await client.close();
    }
  }
}
