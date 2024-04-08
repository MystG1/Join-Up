import ClipLoader from "react-spinners/ClipLoader";

export default function Loading() {
  return (
    <div className=" position-absolute items-center h-screen w-screen flex flex-col justify-center">
      {" "}
      <ClipLoader size={30} aria-label="Loading Spinner" className="" />{" "}
      <p className="robotoBold text-black">Chargement...</p>
    </div>
  );
}
