"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Loading from "../loading";

export default function Layout({ children }) {
  const router = useRouter();

  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);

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
    <div>
      <div className="bg-white mb-14">{children}</div>
      <div className="bg-gradient-to-r from-white to-customGreen w-full h-full text-center">
        <p className=" text-4xl gelasioSemiBold text-customGray pt-10 mb-7">
          N’hésitez plus, partagez votre passion.
        </p>
        <p className="robotoLightItalic text-customLightGray">
          "Pour moi, il n'y a rien de plus beau que les étoiles dans le ciel
          nocturne et les tournesols sauvages <br /> que l'on trouve en marchant
          dans le pays. Mais ce que je trouve encore plus beau, c'est la <br />
          <b className="robotoBold">connexion</b> et la
          <b className="robotoBold"> conversation spontanées </b>
          avec des <b className="robotoBold">inconnus</b> qui peuvent se
          produire{" "}
          <b className="robotoBold">
            n'importe <br /> où,
          </b>{" "}
          à tout moment, si on leur{" "}
          <b className="robotoBold">laisse la chance.</b>"
        </p>
        <p className="robotoBold text-customGray mt-2 pb-32 ">
          Vincent Van Gogh
        </p>
      </div>
    </div>
  );
}
