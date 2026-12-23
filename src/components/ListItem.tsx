import { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { Text } from "@/components/Text";
import { cn } from "@/lib/cn";

export type AmountTone = "default" | "success" | "danger";

export interface ListItemProps {
  title: string;
  subtitle?: string;
  left?: ReactNode;
  amount?: string;
  amountTone?: AmountTone;
  right?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  className?: string;
}

const AMOUNT_TONE_CLASSES: Record<AmountTone, string> = {
  default: "text-text",
  success: "text-success",
  danger: "text-danger",
};

export function ListItem({
  title,
  subtitle,
  left,
  amount,
  amountTone = "default",
  right,
  onPress,
  disabled = false,
  className,
}: ListItemProps) {
  const isInteractive = Boolean(onPress) && !disabled;

  return (
    <Pressable
      onPress={onPress}
      disabled={!isInteractive}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityState={onPress ? { disabled } : undefined}
      className={cn(
        "flex-row items-center gap-3 py-3",
        isInteractive && "active:opacity-70",
        disabled && "opacity-50",
        className
      )}
    >
      {left ? (
        <View className="shrink-0 items-center justify-center">{left}</View>
      ) : null}

      <View className="min-w-0 flex-1 gap-0.5">
        <Text
          variant="body"
          numberOfLines={1}
          className="font-medium text-base text-text"
        >
          {title}
        </Text>

        {subtitle ? (
          <Text
            variant="muted"
            numberOfLines={1}
            className="text-xs text-text-muted"
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      {amount ? (
        <Text
          variant="body"
          className={cn(
            "shrink-0 font-bold text-sm",
            AMOUNT_TONE_CLASSES[amountTone]
          )}
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {amount}
        </Text>
      ) : null}

      {right ? <View className="shrink-0">{right}</View> : null}
    </Pressable>
  );
}
