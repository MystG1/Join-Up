"use client";

import { useSession } from "next-auth/react";
import { useNavigation, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Loading from "../../loading";
import { useRouter } from "next/navigation";
import WrongUrl from "@/components/wrongUrl/WrongUrl";
import Navbar from "@/components/Navbar/Navbar";
import TextareaAutosize from "react-textarea-autosize";
import { additionalInformations } from "@/actions/addAdditionalInformations";
import { sendChat } from "@/actions/sendChat";
import TrashIcon from "@/components/icons/TrashIcon";
import EditIcon from "@/components/icons/EditIcon";
import SendIcon from "@/components/icons/SendIcon";
import { deleteChat } from "@/actions/deleteChat";
import OwnerIcon from "@/components/icons/OwnerIcon";
import { joinActivity } from "@/actions/joinActivity";
import { leaveActivity } from "@/actions/leaveActivity";
import { deleteActivity } from "@/actions/deleteActivity";
import { motion } from "framer-motion";
import { fetchUsers } from "@/actions/fetchUsers";
import LoadingGreenIcon from "@/components/icons/LoadingGreenIcon";

export default function Activity() {
  // Variables
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const activityName = params.activity;

  // States
  const [chatContent, setChatContent] = useState("");

  const [activityData, setActivityData] = useState([]);
  const [usersData, setUsersData] = useState([]);
  const [modifyAdditional, setModifyAdditional] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [loadingAdditional, setLoadingAdditional] = useState(false);
  const [wrongUrl, setWrongUrl] = useState(false);
  const [fetchStatus, setFetchStatus] = useState("idle");
  const [activityNameWithSpaces, setActivityNameWithSpaces] = useState("");

  // useEffect

  // Script for the "error logo"
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdn.lordicon.com/lordicon.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Auto-check of activity that have a meeting time expired
  useEffect(() => {
    const checkAndDeleteActivity = () => {
      const currentTime = new Date();
      const meetingTime = new Date(activityData.meetingTime);
      meetingTime.setHours(meetingTime.getHours() + 1);
      const activityId = activityData._id;

      if (currentTime.getTime() > meetingTime.getTime()) {
        deleteActivity(activityId);
      }
    };

    checkAndDeleteActivity();

    const interval = setInterval(checkAndDeleteActivity, 60000);

    return () => clearInterval(interval);
  }, [activityData]);

  // Functions

  // Get the activity from URL
  const fetchActivity = async () => {
    const response = await fetch("/api/activity", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ activityName }),
    });

    const data = await response.json();

    if (!response.ok) {
      toast.error("Une erreur est intervenue");
    }

    if (!data.activity) {
      setWrongUrl(true);
      return;
    }

    setActivityData(data.activity);
    const formattedName = data.activity.activityName.replace(/-/g, " ");

    setActivityNameWithSpaces(formattedName);
  };

  // Get users
  // Get all activities
  const prepareFetchUsers = async () => {
    try {
      const activities = await fetchUsers();

      setUsersData(activities);
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    }
  };

  // Verify and launch the fetchActivity if there is a session
  useEffect(() => {
    const performFetch = async () => {
      setFetchStatus("loading");
      try {
        const data = await fetchActivity();
        setFetchStatus("success");
        await prepareFetchUsers();
        setLoading(false);
      } catch (error) {
        console.error("Erreur lors du fetch de l'activité:", error);
        setFetchStatus("error");
      }
    };

    if (status === "authenticated") {
      performFetch();
    } else if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);

  // Fetch the activity and users all 0.5 s for having the chat up-to-date in the activity
  useEffect(() => {
    if (modifyAdditional) {
      return;
    }

    const interval = setInterval(() => {
      fetchActivity();
      prepareFetchUsers();
    }, 1500);

    return () => clearInterval(interval);
  }, [fetchActivity, prepareFetchUsers, modifyAdditional]);

  if (status === "loading") {
    return <Loading />;
  }

  // Date formating to YYYY-MM-DD to DD/MM/YYYY

  const formatDate = (dateString) => {
    const [year, month, day] = dateString.split("-");

    return `${day}/${month}/${year}`;
  };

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

  // Modify section on the left of the page
  const prepareModifyAdditional = async (formData) => {
    setLoadingAdditional(true);
    const additionalOne = formData.get("additionalOne");
    const additionalTwo = formData.get("additionalTwo");
    const additionalThree = formData.get("additionalThree");
    const activityId = activityData._id;

    const verifyAdditionalOne = validateFormat(additionalOne);
    const verifyAdditionalTwo = validateFormat(additionalTwo);
    const verifyAdditionalThree = validateFormat(additionalThree);

    if (
      !verifyAdditionalOne.isValid ||
      !verifyAdditionalTwo.isValid ||
      !verifyAdditionalThree.isValid
    ) {
      return toast.error(
        "Un ou plusieurs champs contiennent un caractère interdit."
      );
    }

    try {
      const errorMessage = await additionalInformations(
        additionalOne,
        additionalTwo,
        additionalThree,
        activityId
      );
      if (errorMessage) {
        toast.error(errorMessage);
        setLoading(false);
        setLoadingAdditional(false);
        return;
      }
      setActivityData((prevData) => ({
        ...prevData,
        additionalOne,
        additionalTwo,
        additionalThree,
      }));
      setModifyAdditional(false);
      setLoadingAdditional(false);
    } catch (error) {
      console.error(error);
      toast.error("Une erreur s'est produite lors de la mise à jour.");
      setLoading(false);
      setLoadingAdditional(false);
    }

    toast.success("Vos informations on bien été mis à jour !");
    setLoadingAdditional(false);
  };

  // Prepare, send or delete a chat
  const prepareSendChat = async (formData) => {
    setLoadingChat(true);
    const chatContent = formData.get("chat");
    const activityId = activityData._id;

    const verifyChat = validateFormat(chatContent);
    if (!verifyChat.isValid) {
      return toast.error("le formulaire contient un caractère interdit.");
    }

    try {
      const errorMessage = await sendChat(chatContent, activityId);
      if (errorMessage) {
        toast.error(errorMessage);
        setLoading(false);
        setLoadingChat(false);
        return;
      }
      setChatContent("");
    } catch (error) {
      console.error(error);
      toast.error("Une erreur s'est produite lors de l'envoi du message.");
      setLoading(false);
      setLoadingChat(false);
      return;
    }

    toast.success("Votre message à été envoyé avec succès !");
    setLoadingChat(false);
  };

  const prepareDeleteChat = async (chatId) => {
    setLoadingDelete(true);
    const activityId = activityData._id;

    try {
      const errorMessage = await deleteChat(chatId, activityId);

      if (errorMessage) {
        toast.error(errorMessage);
        setLoading(false);
        setLoadingDelete(false);
        return;
      }
    } catch (error) {
      console.error(error);
      toast.error(
        "Une erreur s'est produite lors de la suppression du message."
      );
      setLoading(false);
      setLoadingDelete(false);
      return;
    }

    toast.success("Votre message à été supprimé avec succès !");
    setLoadingDelete(false);
  };

  // join, leave or delete an activity
  const prepareJoinActivity = async () => {
    const activityId = activityData._id;
    try {
      const errorMessage = await joinActivity(activityId);

      if (errorMessage) {
        toast.error(errorMessage);
        setLoading(false);
        return;
      }
    } catch (error) {
      console.error(error);
      toast.error("Une erreur s'est produite.");
      setLoading(false);
      return;
    }

    toast.success("Vous avez rejoint l'activité !");
  };

  const prepareLeaveActivity = async () => {
    const activityId = activityData._id;
    try {
      const errorMessage = await leaveActivity(activityId);
      if (errorMessage) {
        toast.error(errorMessage);
        setLoading(false);
        return;
      }
    } catch (error) {
      console.error(error);
      toast.error("Une erreur s'est produite.");
      setLoading(false);
      return;
    }

    toast.success("Vous avez quitté l'activité !");
  };
  const prepareDeleteActivity = async () => {
    const activityId = activityData._id;
    try {
      const errorMessage = await deleteActivity(activityId);
      if (errorMessage) {
        toast.error(errorMessage);
        setLoading(false);
        return;
      }
    } catch (error) {
      console.error(error);
      toast.error("Une erreur s'est produite.");
      setLoading(false);
      return;
    }

    toast.success("Activité supprimée !");
    router.push("/home");
  };

  // JSX
  // Loader
  if (loading) {
    return <Loading />;
  }
  if (!session) return null;

  if (!activityName) {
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
      className=""
    >
      {wrongUrl ? (
        <WrongUrl />
      ) : (
        <>
          <Navbar />

          <div className="flex justify-between px-[138px] items-center border-b-2 border-customGreen pb-5 mt-14">
            <div className="flex flex-col items-center">
              <img
                src={`/activities/${activityData.typeOfActivity}.jpg`}
                className="w-10 mb-1"
                alt={`${activityData.typeOfActivity}`}
              />
              <p className="robotoBold text-customLightGray">
                {activityData.typeOfActivity}
              </p>
            </div>
            <div className="flex flex-col items-center mt-[-60px] ml-32">
              <p className="gelasioSemiBold text-customGray text-4xl">
                {activityNameWithSpaces}
              </p>
              <p className="robotoMedium text-customLightGray text-lg mt-2 ">
                {activityData.description}
              </p>
            </div>
            <div className="flex items-center gap-5 border-2 border-customLightGray rounded-xl h-14 px-5">
              <p className="robotoBold text-customLightGray">
                {" "}
                {activityData.city}
              </p>
              <img
                src="/activities/localisation.jpg"
                alt="localisation"
                className="h-8"
              />
            </div>
          </div>

          <div
            className={`flex justify-around  pb-5 mt-6 ${
              modifyAdditional && "ml-[-5px]"
            }`}
          >
            <div className="">
              <div className="flex items-center justify-between gap-5 border-2 ml-8 border-customLightGray rounded-xl w-48 h-14 px-5">
                <p className="robotoBold text-customLightGray">
                  {activityData.meetingTime &&
                    formatDate(activityData.meetingTime.substring(0, 10))}
                </p>

                <img
                  src="/activities/calendrier.jpg"
                  alt="calendrier"
                  className="w-7"
                />
              </div>

              <div className="flex items-center justify-between ml-8 gap-5 border-2 border-customLightGray rounded-xl w-48 h-14 px-5 mt-3">
                <p className="robotoBold text-customLightGray">
                  {activityData.meetingTime &&
                    activityData.meetingTime.substring(11, 16)}
                </p>

                <img
                  src="/activities/réveil.jpg"
                  alt="réveil"
                  className="w-7"
                />
              </div>

              {activityData.idOfPeopleInTheActivity
                .map((id) => id.toString())
                .includes(session.user._id.toString()) &&
                (modifyAdditional ? (
                  <form
                    action={prepareModifyAdditional}
                    className="flex flex-col gap-3 items-left ml-8 mt-5"
                  >
                    <TextareaAutosize
                      name="additionalOne"
                      placeholder="Saisir..."
                      maxLength="100"
                      minRows="1.63"
                      value={activityData.additionalOne || ""}
                      onChange={(e) => {
                        const updatedValue = e.target.value;
                        setActivityData((prevData) => ({
                          ...prevData,
                          additionalOne: updatedValue,
                        }));
                      }}
                      className="pt-[13px] border-2 border-customLightGray rounded-xl w-72 px-5 robotoBold text-customLightGray"
                    />
                    <TextareaAutosize
                      name="additionalTwo"
                      placeholder="Saisir..."
                      maxLength="100"
                      minRows="1.63"
                      value={activityData.additionalTwo || ""}
                      onChange={(e) => {
                        const updatedValue = e.target.value;
                        setActivityData((prevData) => ({
                          ...prevData,
                          additionalTwo: updatedValue,
                        }));
                      }}
                      className="pt-[13px] border-2 border-customLightGray rounded-xl w-72 h-14 px-5 robotoBold text-customLightGray"
                    />
                    <TextareaAutosize
                      name="additionalThree"
                      placeholder="Saisir..."
                      maxLength="100"
                      minRows="1.63"
                      value={activityData.additionalThree || ""}
                      onChange={(e) => {
                        const updatedValue = e.target.value;
                        setActivityData((prevData) => ({
                          ...prevData,
                          additionalThree: updatedValue,
                        }));
                      }}
                      className="pt-[13px] border-2 border-customLightGray rounded-xl w-72 h-14 px-5 robotoBold text-customLightGray"
                    />
                    {loadingAdditional ? (
                      <p className="gelasioSemiBold text-customGray w-72 bg-customBoldWhite hover:text-white hover:bg-customGreen duration-150 py-4 rounded-xl">
                        Chargement...
                      </p>
                    ) : (
                      <button
                        type="submit"
                        className="gelasioSemiBold text-customGray w-72 bg-customBoldWhite hover:text-white hover:bg-customGreen duration-150 py-4 rounded-xl"
                      >
                        Valider les modifications
                      </button>
                    )}
                  </form>
                ) : (
                  <div className="flex flex-col gap-3 items-left ml-8 mt-5">
                    <div className="flex items-center gap-2">
                      <p className="flex items-center border-2 border-customLightGray rounded-xl w-72 h-14 px-5 robotoBold text-customLightGray">
                        {activityData.additionalOne}
                      </p>
                      {session.user._id === activityData.userCreatorId && (
                        <div onClick={() => setModifyAdditional(true)}>
                          <EditIcon />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="flex items-center border-2 border-customLightGray rounded-xl w-72 h-14 px-5 robotoBold text-customLightGray">
                        {activityData.additionalTwo}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="flex items-center border-2 border-customLightGray rounded-xl w-72 h-14 px-5 robotoBold text-customLightGray">
                        {activityData.additionalThree}
                      </p>
                    </div>
                  </div>
                ))}
            </div>

            <div className="flex flex-col justify-center items-center mt-[-15px] w-full">
              <p className="gelasioSemiBold text-customGray text-2xl">
                Discussion
              </p>
              <motion.div
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.15,
                    },
                  },
                }}
                className="border-2 rounded-xl w-3/5 h-[600px] border-customGray  overflow-y-auto "
              >
                {activityData.idOfPeopleInTheActivity
                  .map((id) => id.toString())
                  .includes(session.user._id.toString()) ? (
                  <div className="p-3 rounded-xl">
                    {activityData.chats && activityData.chats.length > 0 ? (
                      activityData.chats.map((chat, index) => (
                        <motion.div
                          key={index}
                          variants={{
                            hidden: { opacity: 0, scale: 0.9 },
                            visible: { opacity: 1, scale: [0.8, 1.04, 0.9, 1] },
                          }}
                          transition={{
                            type: "spring",
                          }}
                          className="flex items-center space-x-3 mb-2 mt-4"
                        >
                          <img
                            src={chat.picture}
                            alt={`${chat.firstName} ${chat.lastName}`}
                            className="w-10 h-10 rounded-full"
                          />
                          <div className="flex flex-col">
                            <p
                              className={`robotoBold ${
                                session.user._id === chat.userId.toString()
                                  ? "text-customGreen"
                                  : "text-customGray"
                              }`}
                            >
                              {`${chat.firstName}.${chat.lastName[0]}`}
                            </p>

                            <p
                              className="text-sm text-gray-600 robotoMedium border rounded-xl border-customLightGray p-2"
                              style={{
                                maxWidth: "800px",
                                whiteSpace: "pre-wrap",
                                overflowWrap: "break-word",
                              }}
                            >
                              {chat.content}
                            </p>
                            <p className="text-xs text-gray-400">
                              {new Date(chat.creationDate).toLocaleString()}
                            </p>
                          </div>
                          {session.user._id === chat.userId.toString() &&
                            (loadingDelete ? (
                              <div>
                                <LoadingGreenIcon />
                              </div>
                            ) : (
                              <div
                                onClick={() => prepareDeleteChat(chat.chatId)}
                              >
                                <TrashIcon />
                              </div>
                            ))}
                        </motion.div>
                      ))
                    ) : (
                      <p>Aucun chat pour le moment.</p>
                    )}
                  </div>
                ) : (
                  <div className="w-full h-full items-center flex flex-col justify-center">
                    <lord-icon
                      src="https://cdn.lordicon.com/yxczfiyc.json"
                      trigger="in"
                      delay="200"
                      state="in-info"
                      colors="primary:#5BF161"
                      style={{ width: "250px", height: "250px" }}
                    ></lord-icon>
                    <p className="gelasioSemiBold text-customGray text-4xl text-center mb-10">
                      Vous devez rejoindre l'activité pour voir la discussion
                    </p>
                  </div>
                )}
              </motion.div>
              {activityData.idOfPeopleInTheActivity
                .map((id) => id.toString())
                .includes(session.user._id.toString()) && (
                <div className="flex items-center justify-center w-full px-3">
                  <img
                    src={session.user.picture}
                    alt="user"
                    className="w-10 h-10 mr-2 rounded-full"
                  />
                  <form
                    action={prepareSendChat}
                    className="w-3/5 flex items-center gap-2"
                  >
                    <TextareaAutosize
                      name="chat"
                      placeholder="Saisir un message..."
                      minRows="3"
                      required
                      value={chatContent}
                      onChange={(e) => setChatContent(e.target.value)}
                      className="border-2 mt-4 pt-4 border-customLightGray rounded-xl w-full h-14 px-5 robotoBold text-customLightGray"
                    />
                    {loadingChat ? (
                      <div>
                        <LoadingGreenIcon />
                      </div>
                    ) : (
                      <button type="submit">
                        <SendIcon />
                      </button>
                    )}
                  </form>
                </div>
              )}
            </div>
            <div className="flex flex-col items-center gap-5 pr-28">
              <div className="flex items-center justify-center gap-2 border-2 border-customGray rounded-xl w-32 px-3">
                <p className="robotoBold text-customLightGray">
                  {`${activityData.idOfPeopleInTheActivity.length} / ${activityData.peopleMaxNumber}`}
                </p>
                <img
                  src="/activities/peopleNumber.jpg"
                  alt="avatars"
                  className="w-10 mb-1"
                />
              </div>
              <div className="flex flex-col items-center gap-4">
                <p className="robotoBold text-customGray">les participants</p>
                <motion.div
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.15,
                      },
                    },
                  }}
                  className="border-2 border-customGray rounded-xl px-2 w-52"
                >
                  {activityData.idOfPeopleInTheActivity.map((userId) => {
                    const user = usersData.find(
                      (user) => user._id.toString() === userId.toString()
                    );
                    return user ? (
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
                          y: -10,
                        }}
                        key={userId}
                        className="flex items-center border-b py-1 border-customGray mb-[1px]"
                      >
                        <img
                          src={user.picture}
                          alt="user"
                          className="w-10 h-10 rounded-full mr-2  "
                        />
                        <div className="flex flex-col items-left">
                          <p className="robotoBold text-customGreen">{`${user.firstName}.${user.lastName[0]}`}</p>
                          <p className="robotoBold text-customGray text-sm">
                            {`${calculateAge(user.birthday)} ans`}
                          </p>
                        </div>
                        {user._id === activityData.userCreatorId && (
                          <div className="flex flex-col items-center ml-5">
                            <OwnerIcon />
                            <p className="robotoBold text-customGray">admin</p>
                          </div>
                        )}
                      </motion.div>
                    ) : null;
                  })}
                </motion.div>
              </div>
              {session.user._id === activityData.userCreatorId ? (
                <button
                  onClick={() => {
                    prepareDeleteActivity();
                  }}
                  className="gelasioSemiBold text-customGray bg-customBoldWhite hover:text-white hover:bg-red-500 duration-150 w-auto p-3 rounded-xl"
                >
                  Supprimer l'activité
                </button>
              ) : activityData.idOfPeopleInTheActivity
                  .map((id) => id.toString())
                  .includes(session.user._id) ? (
                <button
                  onClick={() => {
                    prepareLeaveActivity();
                  }}
                  className="gelasioSemiBold text-customGray bg-customBoldWhite hover:text-white hover:bg-red-500 duration-150 w-auto p-3 rounded-xl"
                >
                  Quitter l'activité
                </button>
              ) : activityData.peopleMaxNumber <=
                activityData.idOfPeopleInTheActivity.length ? (
                <button
                  disabled={true}
                  className="gelasioSemiBold text-customGray bg-customBoldWhite opacity-50 cursor-not-allowed w-auto p-3 rounded-xl"
                >
                  Rejoindre l'activité (Complet)
                </button>
              ) : (
                <button
                  onClick={() => {
                    prepareJoinActivity();
                  }}
                  className="gelasioSemiBold text-customGray bg-customBoldWhite hover:text-white hover:bg-customGreen duration-150 w-auto p-3 rounded-xl"
                >
                  Rejoindre l'activité
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}
