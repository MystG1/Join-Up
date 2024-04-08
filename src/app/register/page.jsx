"use client";

import Image from "next/image";
import { createUser } from "@/actions/createUser";
import { checkBirthday } from "../../../utils/check-inscription";
import Link from "next/link";
import { toast } from "react-toastify";
import { checkEmail } from "../../../utils/check-inscription";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Button from "@/components/Button/Button";
import { useSession } from "next-auth/react";

import { useEffect, useState } from "react";
import Loading from "../loading";

export default function Register() {
  // Variables
  const router = useRouter();
  const { data: session, status } = useSession();

  // States
  const [loading, setLoading] = useState(true);

  // Functions

  function validateFormat(content) {
    const regex = /^[a-zA-ZÀ-ÿ0-9:' -]*$/;

    if (regex.test(content)) {
      return { isValid: true, message: "Le format est valide." };
    } else {
      return {
        isValid: false,
        message:
          "Prénom, Nom ou Ville actuelle contient un caractère interdit.",
      };
    }
  }

  // Create a user
  const prepareCreateUser = async (formData) => {
    setLoading(true);

    // Récupération des données du formulaire
    const email = formData.get("email");
    const password = formData.get("password");
    const firstName = formData.get("firstName");
    const lastName = formData.get("lastName");
    const birthday = formData.get("birthday");
    const cityFromForm = formData.get("city");
    const gender = formData.get("gender");
    const city = cityFromForm.charAt(0).toUpperCase() + cityFromForm.slice(1);

    const firstNameVerify = validateFormat(firstName);
    const lastNameVerify = validateFormat(lastName);
    const cityVerify = validateFormat(city);

    if (
      !firstNameVerify.isValid ||
      !lastNameVerify.isValid ||
      !cityVerify.isValid
    ) {
      toast.error("Un ou plusieurs champs contiennent un caractère interdit.");
      setLoading(false);
      return;
    }

    if (!checkBirthday(birthday)) {
      toast.error("Vous devez être majeur ou renseignez une date valide !");
      setLoading(false);
      return;
    }

    try {
      const errorMessage = await createUser(
        email,
        password,
        firstName,
        lastName,
        birthday,
        city,
        gender
      );
      if (errorMessage) {
        toast.error(errorMessage);
        setLoading(false);
        return;
      }
    } catch (error) {
      console.error(error);
      toast.error("Une erreur s'est produite lors de l'inscription'.");
      setLoading(false);
      return;
    }

    toast.success("Votre compte a bien été créé !");
    setLoading(false);
    router.push("/");
  };
  // Verify session
  useEffect(() => {
    if (status === "authenticated") {
      router.push("/home");
    } else if (status === "unauthenticated") {
      setLoading(false);
    }
  }, [status, router]);

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-white from-90% to-customGreen bg-no-repeat">
      <div className="container">
        <Link href="/">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="40"
            height="40"
            fill="currentColor"
            className="text-customGreen absolute left-10 top-5 border-2 rounded-full hover:border-customGreen duration-150 p-1"
            viewBox="0 0 16 16"
          >
            <path
              fillRule="evenodd"
              d="M14.5 1.5a.5.5 0 0 1 .5.5v4.8a2.5 2.5 0 0 1-2.5 2.5H2.707l3.347 3.346a.5.5 0 0 1-.708.708l-4.2-4.2a.5.5 0 0 1 0-.708l4-4a.5.5 0 1 1 .708.708L2.707 8.3H12.5A1.5 1.5 0 0 0 14 6.8V2a.5.5 0 0 1 .5-.5"
            />
          </svg>
        </Link>
        <div className="flex mt-2">
          <p className=" robotoMedium text-customGray  text-3xl">Join</p>
          <p className="robotoRegular text-customGray  text-3xl ml-1">Up !</p>
          <p className=" robotoMedium text-customGreen text-3xl ml-1">|</p>
        </div>
        <div className="flex justify-between w-full mt-10">
          <motion.div
            className=""
            animate={{
              opacity: 1,
              x: 0,
            }}
            transition={{
              duration: 1.2,
            }}
            initial={{
              opacity: 0,
              x: -200,
            }}
          >
            <p className="gelasioSemiBold text-customGray text-4xl text-center">
              Inscrivez-vous et rejoignez <br /> l’aventure.
            </p>
            <form
              action={prepareCreateUser}
              className="border-2 border-customGray rounded-2xl py-3 px-5"
            >
              <input
                className="border border-customLightGray text-customGray rounded-xl w-full p-3 mb-4 robotoBold"
                type="email"
                name="email"
                placeholder="Adresse mail"
                required
              />
              <input
                className="border border-customLightGray text-customGray rounded-xl w-full p-3 mb-4  robotoBold"
                type="password"
                name="password"
                placeholder="Mot de passe"
                required
              />
              <p className="text-customGray robotoBold text-center mb-4">
                <b className="-tracking-widest text-customGreen ">――――――――――</b>{" "}
                Dite nous en plus sur vous !{" "}
                <b className="-tracking-widest text-customGreen">――――――――――</b>
              </p>
              <input
                className="border border-customLightGray text-customGray rounded-xl w-full p-3 mb-4 robotoBold"
                type="text"
                name="firstName"
                placeholder="Prénom"
                required
              />
              <input
                className="border border-customLightGray text-customGray rounded-xl w-full p-3 mb-4 robotoBold"
                type="text"
                name="lastName"
                placeholder="Nom"
                required
              />
              <div className="flex items-center">
                <p className=" text-customGray  robotoBold mr-2">
                  Date ne naissance :{" "}
                </p>
                <input
                  className="border mt-3 border-customLightGray text-customGray rounded-xl w-auto p-3 mb-4 robotoBold"
                  type="date"
                  name="birthday"
                  required
                />
              </div>
              <input
                className="border border-customLightGray text-customGray rounded-xl w-full p-3 mb-4 robotoBold"
                type="text"
                name="city"
                placeholder="Ville actuelle"
                required
              />
              <div className="flex items-center">
                <p className=" text-customGray  robotoBold mr-2">Genre : </p>
                <input
                  className="border mt-3 border-customLightGray text-customGray rounded-xl w-auto p-3 mb-3 robotoBold"
                  type="radio"
                  id="man"
                  name="gender"
                  value="Homme"
                  required
                />
                <label
                  className=" text-customGray  robotoBold mr-2 ml-1"
                  htmlFor="man"
                >
                  Homme
                </label>
                <input
                  className="border mt-3 border-customLightGray text-customGray rounded-xl w-auto p-3 mb-3 robotoBold"
                  type="radio"
                  id="women"
                  name="gender"
                  value="Femme"
                  required
                />
                <label
                  className=" text-customGray  robotoBold mr-2 ml-1"
                  htmlFor="women"
                  required
                >
                  Femme
                </label>
              </div>
              <Button formButton>S'inscrire </Button>
            </form>
          </motion.div>
          <motion.div
            animate={{
              opacity: 1,
              x: 0,
            }}
            transition={{
              delay: 1.3,
              duration: 1.2,
            }}
            initial={{
              opacity: 0,
              x: 150,
            }}
            className=" border-l-2 pl-44 border-customGray"
          >
            <Image
              src="/peopleInRoom.jpg"
              alt="peopleInRoom"
              width={"600"}
              height={"609"}
              priority
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
