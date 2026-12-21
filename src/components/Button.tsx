import {
  ActivityIndicator,
  Pressable,
  type PressableProps,
} from "react-native";
import { Text } from "@/components/Text";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost";

export interface ButtonProps extends Omit<PressableProps, "children"> {
  label: string;
  variant?: ButtonVariant;
  isLoading?: boolean;
  className?: string;
}

const containerVariants: Record<ButtonVariant, string> = {
  primary: "bg-primary active:bg-primary-pressed",
  secondary: "bg-surface border border-border active:bg-surface-muted",
  ghost: "bg-transparent active:bg-surface-muted/50",
};

const labelVariants: Record<ButtonVariant, string> = {
  primary: "text-white",
  secondary: "text-text",
  ghost: "text-primary",
};

export function Button({
  label,
  variant = "primary",
  isLoading = false,
  disabled,
  className,
  ...props
}: ButtonProps) {
  const isDisabled = Boolean(disabled || isLoading);
  return (
    <Pressable
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      className={cn(
        "flex-row items-center justify-center rounded-md px-6 py-3",
        containerVariants[variant],
        isDisabled && "opacity-50",
        className
      )}
      {...props}
    >
      {isLoading && (
        <ActivityIndicator
          size="small"
          color={variant === "primary" ? "#FFFFFF" : "#6434CE"}
          className="mr-2"
        />
      )}
      <Text variant="body" className={cn("font-bold", labelVariants[variant])}>
        {label}
      </Text>
    </Pressable>
  );
}
