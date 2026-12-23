import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

import { Text } from "@/components/Text";
import { cn } from "@/lib/cn";

interface KeypadButtonProps {
  label: string;
  onPress: () => void;
  disabled: boolean;
  variant?: "pill" | "ghost";
}

export default function KeypadButton({
  label,
  onPress,
  disabled,
  variant = "pill",
}: KeypadButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      className={cn(
        "h-14 flex-1 items-center justify-center rounded-full",
        variant === "pill" && "bg-surface-muted active:opacity-70",
        variant === "ghost" && "active:bg-surface-muted",
        disabled && "opacity-40"
      )}
    >
      <Text
        variant="heading"
        className="font-bold text-xl text-text"
        style={{ fontVariant: ["tabular-nums"] }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
