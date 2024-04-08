"use client";

import { useFormStatus } from "react-dom";

export default function Button({ children, onClick, formButton, disabled }) {
  const { pending } = useFormStatus();

  return (
    <button
      disabled={disabled || (formButton && pending)}
      className={`gelasioSemiBold text-customGray bg-customBoldWhite hover:text-white hover:bg-customGreen  duration-150  py-5 w-[480px] rounded-xl text-2xl`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
