import { View, type ViewProps } from "react-native";
import { cn } from "@/lib/cn";

type CardVariant = "default" | "muted";

export interface CardProps extends ViewProps {
  variant?: CardVariant;
  padded?: boolean;
}

const variantClasses: Record<CardVariant, string> = {
  default: "bg-surface border border-border",
  muted: "bg-surface-muted border border-transparent",
};

export function Card({
  variant = "default",
  padded = true,
  className,
  ...props
}: CardProps) {
  return (
    <View
      className={cn(
        "rounded-xl",
        variantClasses[variant],
        padded && "p-5",
        className
      )}
      {...props}
    />
  );
}
