"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { signOut, useSession } from "next-auth/react";
import DisconnectIcon from "../icons/disconnectIcon";
import { motion } from "framer-motion";

export default function Navbar() {
  // Variables
  const { data: session } = useSession();
  const pathname = usePathname();
  const closeContactModalOutOfClick = useRef(null);

  // State

  const [contactModal, setContactModal] = useState(false);

  // Effects
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        closeContactModalOutOfClick.current &&
        !closeContactModalOutOfClick.current.contains(event.target)
      ) {
        setContactModal(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="container">
      <div className="flex justify-between mt-3 items-center">
        <div className="flex">
          <p className=" robotoMedium text-customGray  text-3xl">Join</p>
          <p className="robotoRegular text-customGray  text-3xl ml-1">Up !</p>
          <p className=" robotoMedium text-customGreen text-3xl ml-1">|</p>
          <ul className="flex gap-10 items-center ml-5 robotoBold text-customLightGray ">
            <Link href="/create">
              <li>
                <p
                  className={` hover:text-lg duration-150  ${
                    pathname == "/create"
                      ? "text-customGreen"
                      : "text-customLightGray"
                  }`}
                >
                  Créer une activité
                </p>
              </li>
            </Link>
            <Link href="/search">
              <li>
                <p
                  className={` hover:text-lg duration-150  ${
                    pathname == "/search"
                      ? "text-customGreen"
                      : "text-customLightGray"
                  }`}
                >
                  Rechercher une activité
                </p>
              </li>
            </Link>
          </ul>
        </div>
        <div className="flex flex-col items-end">
          <ul className="flex gap-10 items-center robotoBold text-customLightGray ">
            <Link href="/home">
              <li>
                <p
                  className={` hover:text-lg duration-200  ${
                    pathname == "/home"
                      ? "text-customGreen"
                      : "text-customLightGray"
                  }`}
                >
                  Accueil
                </p>
              </li>
            </Link>
            <Link href="/profil">
              <li>
                <p
                  className={` hover:text-lg duration-150  ${
                    pathname == "/profil"
                      ? "text-customGreen"
                      : "text-customLightGray"
                  }`}
                >
                  Profil
                </p>
              </li>
            </Link>

            <li>
              <div
                onClick={() => {
                  setContactModal(true);
                }}
                className=" duration-150 flex flex-col items-center  "
              >
                <p
                  className={` hover:text-lg duration-150  ${
                    contactModal ? "text-customGreen" : "text-customLightGray"
                  }`}
                >
                  Contactez-nous
                </p>
                {contactModal && (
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
                      y: 20,
                    }}
                    ref={closeContactModalOutOfClick}
                    className="flex flex-col items-center border-2 border-customGray p-2 rounded-xl"
                  >
                    <p className="text-sm">Contactez-nous par mail :</p>
                    <p className="text-sm border-2 border-customGreen p-1 rounded-xl">
                      contact@gaetan-ferron.com
                    </p>
                    <p>OU</p>

                    <a
                      href="mailto:contact@gaetan-ferron.com"
                      className="text-sm border-2 text-customGray border-gray-200 bg-gray-200 hover:text-white hover:bg-customGreen hover:border-customGreen duration-150 p-1 px-2 rounded-xl"
                    >
                      Ouvrir l'application Mail
                    </a>
                  </motion.div>
                )}
              </div>
            </li>

            <li className="flex items-center gap-2">
              <>
                {session && (
                  <Link href="/profil">
                    <img
                      src={session.user.picture}
                      alt="user"
                      className=" w-10 h-10 rounded-full hover:cursor-pointer"
                    />
                  </Link>
                )}
                <div
                  onClick={() => {
                    signOut();
                  }}
                >
                  <DisconnectIcon />
                </div>
              </>
            </li>
          </ul>
          <> </>
        </div>
      </div>
    </div>
  );
}
