"use client";

import { useSession } from "next-auth/react";
import { toast } from "react-toastify";
import Loading from "../loading";
import Navbar from "@/components/Navbar/Navbar";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import SendIcon from "@/components/icons/SendIcon";
import LoadingIcon from "@/components/icons/LoadingIcon";
import { motion } from "framer-motion";
import { deleteActivity } from "@/actions/deleteActivity";
import { fetchActivities } from "@/actions/fetchActivities";

export default function search() {
  // Variables
  const { data: session, status } = useSession();
  const router = useRouter();

  // useState
  const [chooseActivityModal, SetChooseActivityModal] = useState(false);
  const [fetchStatus, setFetchStatus] = useState("idle");
  const [allActivities, setAllActivities] = useState([]);
  const [selectedActivity, setSelectedAcitivity] = useState(null);
  const [activityNameWithSpaces, setActivityNameWithSpaces] = useState("");
  const [selectedCity, setSelectedCity] = useState(null);
  const [cityLoading, setCityLoading] = useState(false);
  const [cityInput, setCityInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(false);
  const modalRef = useRef();

  // Functions
  function validateInput(input) {
    const forbiddenCharactersRegex = /[<>\/]/;
    return !forbiddenCharactersRegex.test(input);
  }

  // all activities available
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

  // Close the choose activity modal
  const closeModalOnOutsideClick = (event) => {
    if (modalRef.current && !modalRef.current.contains(event.target)) {
      SetChooseActivityModal(false);
    }
  };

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

  const setFilterNull = async () => {
    setSelectedAcitivity(null);
    setSelectedCity(null);
  };

  // Choose an activity as a filter
  const prepareSelectedActivity = async (formData) => {
    const activityFromForm = formData.get("typeOfActivity");

    try {
      setSelectedAcitivity(activityFromForm);
      SetChooseActivityModal(false);
    } catch (error) {
      return toast.error(error.message);
    }
  };
  // Choose a city as a filter
  const prepareSelectedCity = async (formData) => {
    setCityLoading(true);
    const cityFromForm = formData.get("city");
    if (validateInput(cityFromForm)) {
      const city = cityFromForm.charAt(0).toUpperCase() + cityFromForm.slice(1);
      setSelectedCity(city);
    } else {
      toast.error("Caractère non autorisé dans le nom de la ville.");
      setCityLoading(false);
      return;
    }

    setCityLoading(false);
    setCityInput("");
  };

  // Format of the date
  const formatDate = (dateString) => {
    const [year, month, day] = dateString.split("-");

    return `${day}/${month}/${year}`;
  };

  // useEffect

  useEffect(() => {
    document.addEventListener("mousedown", closeModalOnOutsideClick);

    return () => {
      document.removeEventListener("mousedown", closeModalOnOutsideClick);
    };
  }, []);
  useEffect(() => {
    const performFetch = async () => {
      setFetchStatus("loading");
      try {
        const data = await prepareFetchActivities();
        setFetchStatus("success");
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

  // Fetch the activities and auto-check if the meeting-time is up-to-date

  useEffect(() => {
    const checkAndDeleteActivities = async () => {
      const currentTime = new Date();

      for (const activity of allActivities) {
        const meetingTime = new Date(activity.meetingTime);
        meetingTime.setHours(meetingTime.getHours() + 1);

        if (currentTime > meetingTime) {
          try {
            await deleteActivity(activity._id);
            toast.success(`Activité ${activity.activityName} supprimée`);
          } catch (error) {
            console.error("Erreur lors de la suppression de l'activité", error);
            toast.error(
              `Erreur lors de la suppression de l'activité: ${activity.activityName}`
            );
          }
        }
      }
    };

    const interval = setInterval(() => {
      checkAndDeleteActivities();
    }, 60000);

    if (fetchStatus === "success" && allActivities.length > 0) {
      checkAndDeleteActivities();
    }

    return () => clearInterval(interval);
  }, [fetchStatus, allActivities]);

  // Loader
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
        y: -50,
      }}
      className="flex flex-col items-center gap-5"
    >
      <Navbar />
      <div className={`${chooseActivityModal && "blur"}`}>
        <p className="robotoBold text-customGray text-3xl flex flex-col items-center mb-3">
          Rechercher une activité
        </p>
        <div>
          <div className="flex justify-between bg-customGreen rounded-t-xl py-1 px-12 w-screen container">
            <div className="flex items-center">
              <p className="robotoBold text-customGray">Activité </p>
              <div
                onClick={() => SetChooseActivityModal(true)}
                className=" bg-white w-28 text-right flex justify-between
                px-2 ml-2 rounded-xl border-2 border-customGray hover:cursor-pointer"
              >
                <p>{selectedActivity}</p>
                <p
                  className="robotoBold text-customGray 
                "
                >
                  {" "}
                  v
                </p>
              </div>
              <div
                onClick={() => {
                  setFilterNull();
                }}
                className="ml-2"
              >
                <LoadingIcon />
              </div>
            </div>
            <div>
              <img src="/logo.png" alt="logo" className="h-12" />
            </div>
            <div className="flex items-center">
              <p className="robotoBold text-customGray">Ville </p>
              <div
                className="robotoBold flex text-customGray bg-white w-36 text-right
                px-2 ml-2 rounded-xl hover:cursor-pointer"
              >
                <form
                  action={prepareSelectedCity}
                  className="w-auto flex justify-between"
                >
                  <input
                    type="text"
                    name="city"
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    placeholder="saisir..."
                    maxLength={20}
                    className="w-28 outline-none"
                  />
                  <button type="submit">
                    <SendIcon />
                  </button>
                </form>{" "}
              </div>
              {cityLoading && (
                <div className="ml-3">
                  <LoadingIcon />
                </div>
              )}
            </div>
          </div>

          <motion.div
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 1,
              duration: 1,
            }}
            initial={{
              opacity: 0,
              y: -20,
            }}
            className="border-2 flex flex-col border-customGray rounded-b-md p-3"
          >
            {allActivities.filter(
              (activity) =>
                (selectedActivity === null ||
                  activity.typeOfActivity === selectedActivity) &&
                (selectedCity === null || activity.city === selectedCity)
            ).length > 0 ? (
              allActivities
                .filter(
                  (activity) =>
                    (selectedActivity === null ||
                      activity.typeOfActivity === selectedActivity) &&
                    (selectedCity === null || activity.city === selectedCity)
                )
                .map((activity, index) => (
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
                      y: -10,
                    }}
                    onClick={() => {
                      router.push(`/activities/${activity.activityName}`);
                    }}
                    key={index}
                    className="activity flex items-center py-5 px-2 mb-3 rounded-lg border-2 border-customGreen hover:cursor-pointer"
                  >
                    <div className="flex items-center justify-center gap-2 border-2 border-customGray rounded-xl w-28 h-12 px-3">
                      <p className="robotoBold text-customLightGray">
                        {`${activity.numberOfIds} / ${activity.peopleMaxNumber}`}
                        {console.log(activity.idOfPeopleInTheActivity)}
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
                        {activity.activityName.replace(/-/g, " ")}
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
                        {" "}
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
                        {`${
                          activity.meetingTime &&
                          formatDate(activity.meetingTime.substring(0, 10))
                        }`}
                      </p>
                      <p className="robotoBold text-customLightGray">
                        {activity.meetingTime &&
                          activity.meetingTime.substring(11, 16)}
                      </p>
                    </div>
                  </motion.div>
                ))
            ) : loadingActivities ? (
              <p className="text-center">chargement en cours ...</p>
            ) : (
              <p className="text-center">Aucune activité pour le moment.</p>
            )}
          </motion.div>
        </div>
      </div>

      {chooseActivityModal && (
        <motion.div
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.5,
          }}
          initial={{
            opacity: 0,
            y: -50,
          }}
          ref={modalRef}
          className=" absolute bg-white top-24 border-2 border-customGreen rounded-xl p-5 flex flex-col items-center"
        >
          <p className="robotoBold text-customGray">
            Selectionner l’activité concerner{" "}
          </p>
          <form
            action={prepareSelectedActivity}
            className="robotoBold text-customLightGray ml-10 flex flex-col items-center"
          >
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
            <input
              value="Choisir mon activité"
              type="submit"
              required
              className="gelasioSemiBold text-customGray bg-customBoldWhite hover:text-white hover:bg-customGreen  duration-150  py-5 w-[480px] rounded-xl text-2xl"
            ></input>
          </form>
        </motion.div>
      )}
    </motion.div>
  );
}
