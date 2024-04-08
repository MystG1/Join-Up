"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function WrongUrl() {
  // Script for the "Error logo "
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdn.lordicon.com/lordicon.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return (
    <div className="position-absolute items-center h-screen w-screen flex flex-col justify-center">
      <lord-icon
        src="https://cdn.lordicon.com/yxczfiyc.json"
        trigger="in"
        delay="200"
        state="in-info"
        colors="primary:#5BF161"
        style={{ width: "250px", height: "250px" }}
      ></lord-icon>
      <p className="gelasioSemiBold text-customGray text-4xl text-center mb-10">
        Cette activité ou cette page n'existe pas !
      </p>

      <Link href="/home">
        <p className="gelasioSemiBold text-center text-customGray bg-customBoldWhite hover:text-white hover:bg-customGreen  duration-150  py-5 w-[480px] rounded-xl text-2xl">
          Retour à l'accueil
        </p>
      </Link>
    </div>
  );
}
