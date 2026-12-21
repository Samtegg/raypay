import { Text as RNText, type TextProps as RNTextProps } from "react-native";
import { cn } from "@/lib/cn";

type TextVariant = "heading" | "body" | "caption" | "muted";

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
}

const variantClasses: Record<TextVariant, string> = {
  heading: "font-bold text-h2 text-text",
  body: "font-sans text-base text-text",
  caption: "font-medium text-xs text-text-muted",
  muted: "font-sans text-sm text-text-muted",
};

export function Text({ variant = "body", className, ...props }: TextProps) {
  return (
    <RNText className={cn(variantClasses[variant], className)} {...props} />
  );
}
