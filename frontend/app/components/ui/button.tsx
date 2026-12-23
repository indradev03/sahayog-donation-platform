import React from "react";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "green" | "orange" | "secondary" | "violet" | "red" | "secondary_outline";
};

export default function Button({
  variant = "green",
  className = "",
  ...props
}: ButtonProps) {
  const base =
    "w-full py-3 rounded-xl font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98]";

  const variants = {
    green:
      "bg-gradient-to-r from-emerald-700 to-green-700 text-white hover:scale-[1.02]",

    orange:
      "bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:scale-[1.02]",

    red: "bg-gradient-to-r from-red-700 to-rose-500 text-white hover:scale-[1.02]",

    secondary: "bg-gray-100 text-gray-800 hover:bg-gray-200",

    secondary_outline: "bg-white border-2 border-emerald-500 text-emerald-700 hover:bg-emerald-50",


    violet:
      "bg-gradient-to-r from-violet-600 to-purple-600 text-white hover:scale-[1.02]",
  };

  return (
    <button
      {...props}
      className={`${base} ${variants[variant]} ${className}`}
    />
  );
}
