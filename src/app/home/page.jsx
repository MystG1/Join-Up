"use client";

import Navbar from "@/components/Navbar/Navbar";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Loading from "../loading";
import { motion } from "framer-motion";

export default function Home() {
  // Variables
  const router = useRouter();
  const { data: session } = useSession();

  return (
    <motion.div
      animate={{
        opacity: 1,
        x: 0,
      }}
      transition={{
        duration: 1,
      }}
      initial={{
        opacity: 0,
        x: 20,
      }}
    >
      <Navbar />
      <div className="flex gap-28 justify-center mt-10">
        <div className=" border-4  border-customGreen rounded-3xl w-[320px] pb-5 flex flex-col items-center ">
          <p className="robotoBold text-customLightGray text-center pt-3 px-2">
            Créez une activité à partager autour de vous !
          </p>
          <Image
            src="/tennisDuel.jpg"
            alt="create"
            width={"250"}
            height={"250"}
            priority
          />
          <Link href="/create">
            <button className="gelasioSemiBold text-customGray bg-customBoldWhite w-52  hover:text-white hover:bg-customGreen  duration-150 mt-8  py-3 rounded-xl text-xl">
              Créer
            </button>
          </Link>
        </div>

        <div className=" border-4  border-customGreen rounded-3xl w-[320px] pb-5 flex flex-col items-center ">
          <p className="robotoBold text-customLightGray text-center pt-3 px-2">
            Trouvez une activité créer par un autre utilisateur
          </p>
          <Image
            src="/peopleHello.jpg"
            alt="search"
            width={"250"}
            height={"250"}
            priority
          />
          <Link href="/search">
            <button className="gelasioSemiBold text-customGray bg-customBoldWhite w-52  hover:text-white hover:bg-customGreen  duration-150 mt-8  py-3 rounded-xl text-xl">
              Rechercher
            </button>
          </Link>
        </div>
      </div>
      <div className="w-full h-10 bg-gradient-to-r from-customGreen via-customRadientMiddleColor to-customGreen mt-10"></div>
      <div className="flex justify-center gap-36 container mb-52">
        <div>
          <div className=" mb-52 mt-10">
            <p className="gelasioSemiBold text-4xl text-customGray w-56 mb-5">
              L’origine de Join Up !
            </p>
            <p className="robotoMedium text-customLightGray">
              Join Up ! est le fruit du travail d’un étudiant en développement
              web <br />
              qui croit en la puissance des réseaux sociaux pour regrouper les{" "}
              <br />
              gens dans la réalité et leur faire partager un moment unique
              autour <br />
              d’une activité commune.
            </p>
          </div>
          <div className="flex flex-col ">
            <Image
              src="/blackHole.jpg"
              alt="search"
              width={"250"}
              height={"220"}
              priority
              className=" mb-16 "
            />
            <p className="gelasioSemiBold  text-4xl text-customGray">
              Près de chez vous !
            </p>
          </div>
          <p className="robotoMedium  text-customLightGray">
            plus besoin de se déplacer dans les quatre coins de la France pour{" "}
            <br />
            partager une activité, grâce a Join up ! vous aurez accès aux <br />
            activités les plus proches de chez vous.
          </p>
        </div>
        <div className="flex flex-col items-center">
          {" "}
          <Image src="/logo.png" alt="search" width={"180"} height={"255"} />
          <p className="gelasioSemiBold text-center text-4xl text-customGray">
            Les activités{" "}
          </p>
          <p className="robotoMedium text-center text-customLightGray">
            Vous décidez de l’activité à partager. Match de foot ou de tennis,{" "}
            <br />
            après-midi jeu de société ou soirée jeux vidéo. Toute activité{" "}
            <br />
            mérite d’être partagé.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
