"use client";

import { getSession, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import { motion } from "framer-motion";
import EditIcon from "@/components/icons/EditIcon";
import Navbar from "@/components/Navbar/Navbar";
import Loading from "../loading";
import ReactTextareaAutosize from "react-textarea-autosize";
import CrossIcon from "@/components/icons/CrossIcon";
import ValidateIcon from "@/components/icons/ValidateIcon";

import { modifyProfil } from "@/actions/modifyProfil";
import { fetchActivities } from "@/actions/fetchActivities";

export default function Profil() {
  // Variables
  const { data: session, status, refetch } = useSession();

  const router = useRouter();
  //   States
  const [allActivities, setAllActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(false);
  const [modifyContent, setModifyContent] = useState(false);
  const [fetchStatus, setFetchStatus] = useState("idle");
  const [profilePictureUrl, setProfilePictureUrl] = useState("");
  const [birthday, setBirthday] = useState("");
  const [city, setCity] = useState("");

  //   Functions

  // Get all activities
  const prepareFetchActivities = async () => {
    setLoadingActivities(true);
    try {
      const activities = await fetchActivities();

      setAllActivities(activities);
      setLoadingActivities(false);
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    }
    setLoadingActivities(false);
  };
  // Verify and launch the fetchActivities if there is a session
  useEffect(() => {
    const performFetch = async () => {
      setFetchStatus("loading");
      try {
        const data = await prepareFetchActivities();

        setFetchStatus("success");
        setProfilePictureUrl(session.user.picture);
        setBirthday(session.user.birthday);
        setCity(session.user.city);
        setLoading(false);
      } catch (error) {
        console.error("Erreur lors du fetch des activités:", error);
        setFetchStatus("error");
      }
    };

    if (status === "authenticated") {
      performFetch();
      setLoading(false);
    } else if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);

  // change the format of the date
  const formatDate = (dateString) => {
    const [year, month, day] = dateString.split("-");

    return `${day}/${month}/${year}`;
  };

  // Calculate the age of user with his birthday date
  function calculateAge(birthdayString) {
    if (!birthdayString) return "Âge non spécifié";

    const birthday = new Date(birthdayString);
    const today = new Date();
    let age = today.getFullYear() - birthday.getFullYear();
    const m = today.getMonth() - birthday.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < birthday.getDate())) {
      age--;
    }

    return age;
  }

  // Verify against injection
  function validateFormat(content) {
    const regex = /^[a-zA-ZÀ-ÿ0-9-' ]+$/;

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

  // modify the profil
  const prepareModifyProfil = async (formData) => {
    const picture = formData.get("picture");
    const birthday = formData.get("birthday");
    const cityFromForm = formData.get("city");
    const city = cityFromForm.charAt(0).toUpperCase() + cityFromForm.slice(1);

    const cityVerify = validateFormat(city);

    if (!cityVerify.isValid) {
      return toast.error(
        "Un ou plusieurs champs contiennent un caractère interdit."
      );
    }

    try {
      const errorMessage = await modifyProfil(picture, birthday, city);

      if (errorMessage) {
        toast.error(errorMessage);
        setLoading(false);
        return;
      }
    } catch (error) {
      console.error(error);
      toast.error("Une erreur s'est produite lors de la modification.");
      return;
    }

    toast.success("Vos informations on bien été mis à jour !");
    location.reload();
  };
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
        y: -20,
      }}
      className="flex flex-col items-center"
    >
      <Navbar />
      <div className="flex flex-col border-2 border-customGreen rounded-xl w-2/4 ">
        <div className="bg-customGreen flex justify-between text-xl h-full w-full rounded-t-lg px-2 py-3 ">
          <p className="robotoBold text-customGray">{`${session.user.firstName}.${session.user.lastName[0]}`}</p>
          {modifyContent ? (
            <div className="flex gap-2">
              <div
                onClick={() => {
                  setModifyContent(false);
                }}
              >
                <CrossIcon />
              </div>
            </div>
          ) : (
            <div>
              {" "}
              <div onClick={() => setModifyContent(true)}>
                <EditIcon />
              </div>
            </div>
          )}
        </div>

        <div className=" h-64"></div>
        {modifyContent ? (
          <form action={prepareModifyProfil}>
            <div className="flex items-center gap-1 bg-customGreen">
              <img
                src={session.user.picture}
                alt="profil"
                className=" w-48 h-48 rounded-full mt-[-120px] "
              />
              <div className="mr-52">
                <p className="robotoBold text-customGray text-2xl">{`${session.user.firstName} ${session.user.lastName}`}</p>
                <p className="robotoRegular text-customLightGray text-xl">
                  {`${calculateAge(session.user.birthday)} ans`}
                </p>
              </div>
              <div className="flex items-center">
                <p className="robotoBold text-customGray">
                  URL nouvelle photo de profil :{" "}
                </p>
                <input
                  type="text"
                  placeholder="Coller l'URL de l'image ..."
                  value={profilePictureUrl}
                  name="picture"
                  required
                  onChange={(e) => setProfilePictureUrl(e.target.value)}
                  className="w-1/3 outline-none border-2 border-dotted border-customGray rounded-xl text-customGray italic"
                />
              </div>
            </div>
            <div className=" items-center flex flex-col mt-2 ml-3">
              <div className="flex w-full">
                <p className="gelasioSemiBold text-customGray text-xl text-center mb-2 flex-1">
                  informations supplémentaires
                </p>
                <button type="submit">
                  <ValidateIcon />
                </button>
              </div>

              <div className="flex justify-center gap-2 items-center w-full">
                <p className="gelasioSemiBold text-customGray text-center mb-2">
                  Date de naissance :{" "}
                </p>
                <input
                  name="birthday"
                  type="date"
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                  required
                  className="border-2 border-dotted border-customLightGray text-customGray rounded-xl px-3 py-1 mb-4 robotoBold"
                />
              </div>

              <div className="flex justify-center gap-2 items-center">
                <p className="gelasioSemiBold text-customGray text-center mb-2">
                  Ville de résidence :{" "}
                </p>
                <input
                  name="city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  className="border-2 border-dotted border-customLightGray text-customGray rounded-xl px-3 py-1 mb-4 robotoBold"
                />
              </div>

              <div className="flex justify-center gap-2 items-center w-full">
                <p className="gelasioSemiBold text-customGray text-center mb-2">
                  Genre :{" "}
                </p>
                <p className="border border-customLightGray text-customGray rounded-xl px-3 py-1 mb-4 robotoBold">
                  {session.user.gender}
                </p>
              </div>

              <div className="flex justify-center gap-2 items-center  w-full">
                <p className="gelasioSemiBold text-customGray text-center mb-2">
                  compte crée le :{" "}
                </p>
                <p className="border border-customLightGray text-customGray rounded-xl px-3 py-1 mb-4 robotoBold">
                  {formatDate(session.user.creation.substring(0, 10))}
                </p>
              </div>
            </div>
          </form>
        ) : (
          <div>
            <div className="flex items-center gap-1 bg-customGreen">
              <img
                src={session.user.picture}
                alt="profil"
                className=" w-48 h-48 rounded-full mt-[-120px] "
              />
              <div>
                <p className="robotoBold text-customGray text-2xl">{`${session.user.firstName} ${session.user.lastName}`}</p>
                <p className="robotoRegular text-customLightGray text-xl">
                  {`${calculateAge(session.user.birthday)} ans`}
                </p>
              </div>
            </div>
            <div className=" flex flex-col items-center justify-center mt-2 ml-3">
              <p className="gelasioSemiBold text-customGray text-xl text-center mb-2">
                informations supplémentaires
              </p>

              <div className="flex justify-center gap-2 items-center w-full">
                <p className="gelasioSemiBold text-customGray text-center mb-2">
                  Date de naissance :{" "}
                </p>
                <p className="border border-customLightGray text-customGray rounded-xl px-3 py-1 mb-4 robotoBold">
                  {formatDate(session.user.birthday)}
                </p>
              </div>

              <div className="flex justify-center gap-2 items-center w-full">
                <p className="gelasioSemiBold text-customGray text-center mb-2">
                  Ville de résidence :{" "}
                </p>
                <p className="border border-customLightGray text-customGray rounded-xl px-3 py-1 mb-4 robotoBold">
                  {session.user.city}
                </p>
              </div>

              <div className="flex justify-center gap-2 items-center w-full">
                <p className="gelasioSemiBold text-customGray text-center mb-2">
                  Genre :{" "}
                </p>
                <p className="border border-customLightGray text-customGray rounded-xl px-3 py-1 mb-4 robotoBold">
                  {session.user.gender}
                </p>
              </div>

              <div className="flex justify-center gap-2 items-left  w-full">
                <p className="gelasioSemiBold text-customGray text-center mb-2">
                  compte crée le :{" "}
                </p>
                <p className="border border-customLightGray text-customGray rounded-xl px-3 py-1 mb-4 robotoBold">
                  {formatDate(session.user.creation.substring(0, 10))}
                </p>
              </div>
            </div>
          </div>
        )}
        <div>
          <p className="text-center robotoBold text-customGray text-2xl bg-customGreen py-3">
            Mes activités
          </p>
        </div>
        <div className="border-2 border-customGray rounded-b-md p-3">
          {allActivities.filter((activity) =>
            activity.idOfPeopleInTheActivity.includes(session.user._id)
          ).length > 0 ? (
            allActivities
              .filter((activity) =>
                activity.idOfPeopleInTheActivity.includes(session.user._id)
              )
              .map((activity, index) => (
                <motion.div
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    delay: 0.3,
                    duration: 1,
                  }}
                  initial={{
                    opacity: 0,
                    y: -150,
                  }}
                  onClick={() => {
                    router.push(`/activities/${activity.activityName}`);
                  }}
                  key={index}
                  className="activity flex items-center py-5 px-2 mb-3 rounded-lg border-2 border-customGreen hover:cursor-pointer"
                >
                  <div className="flex items-center justify-center gap-2 border-2 border-customGray rounded-xl w-28 h-12 px-3">
                    <p className="robotoBold text-customLightGray">
                      {`${activity.idOfPeopleInTheActivity.length} / ${activity.peopleMaxNumber}`}
                    </p>
                    <img
                      src="/activities/peopleNumber.jpg"
                      alt="avatars"
                      className="w-8 mb-1"
                    />
                  </div>

                  <div className="flex flex-col items-center ml-14">
                    <img
                      src={`/activities/${activity.typeOfActivity}.jpg`}
                      className="w-10 mb-1"
                      alt={`${activity.typeOfActivity}`}
                    />
                    <p className="robotoBold text-customLightGray">
                      {activity.typeOfActivity}
                    </p>
                  </div>

                  <div className="flex flex-col items-center flex-1">
                    <p className="gelasioSemiBold text-customGray text-2xl">
                      {activity.activityName.replace(/%20/g, " ")}
                    </p>
                    <p className="robotoMedium text-customLightGray text-lg mt-1 ">
                      {activity.description}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1 items-center h-14 px-5">
                    <img
                      src="/activities/localisation.jpg"
                      alt="localisation"
                      className="h-8"
                    />
                    <p className="robotoBold text-customLightGray">
                      {activity.city}
                    </p>
                  </div>
                  <div className="flex flex-col items-center justify-between h-14 px-5">
                    <img
                      src="/activities/calendrier.jpg"
                      alt="calendrier"
                      className="w-7"
                    />
                    <p className="robotoBold text-customLightGray">
                      {activity.meetingTime
                        ? formatDate(activity.meetingTime.substring(0, 10))
                        : ""}
                    </p>
                    <p className="robotoBold text-customLightGray">
                      {activity.meetingTime
                        ? activity.meetingTime.substring(11, 16)
                        : ""}
                    </p>
                  </div>
                </motion.div>
              ))
          ) : (
            <p className="text-center">Aucune activité pour le moment.</p>
          )}
          {loadingActivities && (
            <p className="text-center">chargement en cours ...</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
