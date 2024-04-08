"use server";

import { MongoClient } from "mongodb";
import bcrypt from "bcrypt";
import { checkEmail } from "../../utils/check-inscription";
import { toast } from "react-toastify";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const createUser = async (
  email,
  password,
  firstName,
  lastName,
  birthday,
  city,
  gender
) => {
  // Variable
  const session = await getServerSession(authOptions);

  if (
    !email ||
    !password ||
    !firstName ||
    !lastName ||
    !birthday ||
    !city ||
    !gender
  ) {
    await client.close();
    throw new Error("Aucun champ ne doit être vide !");
  }

  if (!checkEmail(email)) {
    await client.close();
    throw new Error("Veuillez entrer un email valide !");
  }

  // Connect to MongoDB
  const client = await MongoClient.connect(process.env.MONGODB_CLIENT);

  const db = client.db(process.env.MONGODB_DATABASE);

  try {
    const existingUser = await db.collection("users").findOne({ email: email });

    if (existingUser) {
      await client.close();
      throw new Error("Cette email est déjà utilisé");
    }
    const encryptedPassword = await bcrypt.hash(password, 10);

    await db.collection("users").insertOne({
      email,
      password: encryptedPassword,
      firstName,
      lastName,
      birthday,
      city,
      gender,
      picture:
        "https://img.myloview.fr/images/user-profile-icon-vector-avatar-portrait-symbol-flat-shape-person-sign-logo-black-silhouette-isolated-on-white-background-700-215744553.jpg",
      creation: new Date(),
    });
  } catch (error) {
    await client.close();
    return error.message;
  }
  await client.close();
};
