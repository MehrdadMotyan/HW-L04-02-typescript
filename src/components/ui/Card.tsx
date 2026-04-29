import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
}

const Card = ({ children, className = "" }: CardProps) => {
  return (
    <div className={`bg-white p-4 rounded shadow-md ${className}`}>
      {children}
    </div>
  );
};

export default Card;
