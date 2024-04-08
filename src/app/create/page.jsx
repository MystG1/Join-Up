"use client";

import Navbar from "@/components/Navbar/Navbar";
import TextareaAutosize from "react-textarea-autosize";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Loading from "../loading";
import { createActivity } from "@/actions/createActivity";
import { toast } from "react-toastify";
import { motion } from "framer-motion";

export default function Create() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);

  // Get the today Date
  function getDate() {
    const today = new Date();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();
    const date = today.getDate();
    const hour = today.getHours();
    const min = today.getMinutes();
    return `${year}-${month.toString().padStart(2, "0")}-${date
      .toString()
      .padStart(2, "0")}T${hour.toString().padStart(2, "0")}:${min
      .toString()
      .padStart(2, "0")}`;
  }

  const [currentDate, setCurrentDate] = useState(getDate());

  // All activities available
  const sport = [
    "tennis",
    "football",
    "basket",
    "footing",
    "pétanque",
    "palet",
    "vélo",
  ];

  const sortie = [
    "bowling",
    "cinéma",
    "patinoire",
    "E.V.A",
    "concert",
    "bar",
    "restaurant",
    "soirée",
  ];
  const divertissement = ["J.D.R", "lan", "netflix"];

  // Verify against injection
  function validateFormat(content) {
    const regex = /^[a-zA-ZÀ-ÿ0-9:' -]*$/;

    if (regex.test(content)) {
      return { isValid: true, message: "Le format est valide." };
    } else {
      return {
        isValid: false,
        message:
          "l'un des champs du formulaire contient un caractère interdit.",
      };
    }
  }

  // Create an activity
  const prepareCreateActivity = async (formData) => {
    let activityName = formData.get("activityName");
    const description = formData.get("description");
    const peopleMaxNumber = formData.get("peopleMaxNumber");
    let cityFromForm = formData.get("city");
    const city = cityFromForm.charAt(0).toUpperCase() + cityFromForm.slice(1);
    const meetingTime = formData.get("meeting-time");
    const typeOfActivity = formData.get("typeOfActivity");

    activityName = activityName
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z0-9-_]/g, "-");

    const verifyDescription = validateFormat(description);
    const verifyCity = validateFormat(city);

    if (!verifyDescription.isValid) {
      toast.error("Un ou plusieurs champs contiennent un caractère interdit.");
      return;
    }
    if (!verifyCity.isValid) {
      toast.error("Un ou plusieurs champs contiennent un caractère interdit.");
      return;
    }

    if (
      !activityName ||
      !description ||
      !peopleMaxNumber ||
      !city ||
      !meetingTime ||
      !typeOfActivity
    ) {
      toast.error("Aucun champ ne doit être vide !");
      return;
    }

    try {
      const errorMessage = await createActivity(
        activityName,
        description,
        peopleMaxNumber,
        city,
        meetingTime,
        typeOfActivity
      );

      if (errorMessage) {
        toast.error(errorMessage);
        setLoading(false);
        return;
      }
    } catch (error) {
      console.error(error);
      toast.error(
        "Une erreur s'est produite lors de la création de l'activité."
      );
      return;
    }
    toast.success("Votre activité a bien été créée !");
    router.push(`/activities/${activityName}`);
  };

  // Verify session
  useEffect(() => {
    if (status === "authenticated") {
      setLoading(false);
    } else if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);

  if (loading) {
    return <Loading />;
  }
  return (
    <motion.div
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 1,
      }}
      initial={{
        opacity: 0,
        y: 20,
      }}
    >
      <Navbar />
      <form
        action={prepareCreateActivity}
        className="flex justify-around container"
      >
        <div className=" w-1/3 flex flex-col mt-10">
          <p className="gelasioSemiBold text-customGray text-4xl text-center mb-10">
            Créer votre activité
          </p>
          <input
            className="border border-customLightGray text-customGray rounded-xl w-full p-3 mb-4 robotoBold"
            type="text"
            name="activityName"
            maxLength={60}
            placeholder="Nom de l’activité (Ce sera le nom affiché )"
            required
          />
          <TextareaAutosize
            label="Description"
            placeholder="Description ..."
            name="description"
            maxLength={118}
            required
            className="border border-customLightGray text-customGray rounded-xl w-full p-3 mb-4 robotoBold"
          />
          <input
            className="border border-customLightGray text-customGray rounded-xl w-full p-3 mb-4 robotoBold"
            type="number"
            pattern="[0-9]+"
            title="Veuillez entrer uniquement des chiffres"
            name="peopleMaxNumber"
            placeholder="Nombre de personnes (max)"
            min={"2"}
            required
          />

          <input
            className="border border-customLightGray text-customGray rounded-xl w-full p-3 mb-4 robotoBold"
            type="text"
            title="Veuillez entrer uniquement des lettres"
            name="city"
            placeholder="Ville"
            required
          />

          <div className="flex items-center">
            <p className=" text-customGray  robotoBold mr-2">
              Date et heure :{" "}
            </p>
            <input
              className="border border-customLightGray text-customGray rounded-xl w-full p-3 mb-4 robotoBold"
              type="datetime-local"
              id="meeting-time"
              name="meeting-time"
              placeholder="Date et heure"
              min={currentDate}
              max="2100-06-30T16:30"
              required
            />
          </div>
        </div>

        <div className="w-2/4 flex flex-col gap-3 mt-10 border-l-2 pl-10">
          <p className="gelasioSemiBold text-customGray text-4xl text-center mb-2">
            Peaufinons les détails
          </p>
          <p className="robotoBold text-customGray">
            Selectionner l’activité concerner{" "}
          </p>
          <div className="robotoBold text-customLightGray ml-10">
            <p className="flex gap-4">
              Sport{" "}
              <b className="-tracking-widest text-customGreen">
                ――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――
              </b>{" "}
            </p>
            <div className="flex items-center gap-10">
              {sport.map((sportItem) => (
                <div
                  className="flex flex-col items-center mt-5"
                  key={sportItem}
                >
                  <img
                    src={`/activities/${sportItem}.jpg`}
                    alt={sportItem}
                    className=" h-10"
                  />
                  <p className="text-center">
                    {sportItem.charAt(0).toUpperCase() + sportItem.slice(1)}
                  </p>
                  <input
                    type="radio"
                    id={sportItem}
                    name="typeOfActivity"
                    value={sportItem}
                    required
                  />
                </div>
              ))}
            </div>
            <p className="flex gap-4 mt-5">
              Sortie{" "}
              <b className="-tracking-widest text-customGreen">
                ――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――
              </b>{" "}
            </p>

            <div className="flex items-center gap-10">
              {sortie.map((sportItem) => (
                <div
                  className="flex flex-col items-center mt-5"
                  key={sportItem}
                >
                  <img
                    src={`/activities/${sportItem}.jpg`}
                    alt={sportItem}
                    className=" h-10"
                  />
                  <p className="text-center">
                    {sportItem.charAt(0).toUpperCase() + sportItem.slice(1)}
                  </p>
                  <input
                    type="radio"
                    id={sportItem}
                    name="typeOfActivity"
                    value={sportItem}
                    required
                  />
                </div>
              ))}
            </div>
            <p className="flex gap-4 mt-5">
              Divertissement{" "}
              <b className="-tracking-widest text-customGreen">
                ―――――――――――――――――――――――――――――――――――――――――――――――――――――――
              </b>{" "}
            </p>
            <div className="flex items-center gap-10">
              {divertissement.map((sportItem) => (
                <div
                  className="flex flex-col items-center mt-5"
                  key={sportItem}
                >
                  <img
                    src={`/activities/${sportItem}.jpg`}
                    alt={sportItem}
                    className=" h-10"
                  />
                  <p className="text-center">
                    {sportItem.charAt(0).toUpperCase() + sportItem.slice(1)}
                  </p>
                  <input
                    type="radio"
                    id={sportItem}
                    name="typeOfActivity"
                    value={sportItem}
                    className="text-customGreen"
                    required
                  />
                </div>
              ))}
            </div>
            <p className="flex gap-4">
              <b className="-tracking-widest text-customGreen">
                ―――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――
              </b>{" "}
            </p>
          </div>
          <input
            value="Créer mon activité"
            type="submit"
            required
            className="gelasioSemiBold ml-auto text-customGray bg-customBoldWhite hover:text-white hover:bg-customGreen  duration-150  py-5 w-[480px] rounded-xl text-2xl"
          ></input>
        </div>
      </form>
    </motion.div>
  );
}
