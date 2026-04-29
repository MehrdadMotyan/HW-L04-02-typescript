import { HTMLAttributes } from "react";

export type BadgeColor = "blue" | "red" | "green";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  text: string;
  color?: BadgeColor;
}

const Badge = ({ text, color = "blue", className = "", ...props }: BadgeProps) => {
  const colors: Record<BadgeColor, string> = {
    blue: "bg-blue-500 text-white",
    red: "bg-red-500 text-white",
    green: "bg-green-500 text-white",
  };
  return (
    <span
      className={`px-2 py-1 rounded text-sm ${colors[color]} ${className}`}
      {...props}
    >
      {text}
    </span>
  );
};

export default Badge;
