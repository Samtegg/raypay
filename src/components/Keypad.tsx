import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

import { Text } from "@/components/Text";
import { cn } from "@/lib/cn";
import KeypadButton from "./KeypadButton";

export interface KeypadProps {
  onPress: (digit: string) => void;
  onDelete: () => void;
  leftKey?: string;
  disabled?: boolean;
  className?: string;
}

const DIGIT_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
] as const;

export function Keypad({
  onPress,
  onDelete,
  leftKey,
  disabled = false,
  className,
}: KeypadProps) {
  return (
    <View className={cn("w-full gap-3", className)}>
      {DIGIT_ROWS.map((row, rowIndex) => (
        <View key={rowIndex} className="flex-row gap-3">
          {row.map((digit) => (
            <KeypadButton
              key={digit}
              label={digit}
              onPress={() => onPress(digit)}
              disabled={disabled}
            />
          ))}
        </View>
      ))}

      {/* Bottom Row: [Optional Left Key] - [0] - [Delete] */}
      <View className="flex-row gap-3">
        {leftKey ? (
          <KeypadButton
            label={leftKey}
            onPress={() => onPress(leftKey)}
            disabled={disabled}
            variant="ghost"
          />
        ) : (
          <View className="h-14 flex-1" />
        )}

        <KeypadButton
          label="0"
          onPress={() => onPress("0")}
          disabled={disabled}
        />

        <Pressable
          onPress={onDelete}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel="Delete"
          className={cn(
            "h-14 flex-1 items-center justify-center rounded-full active:bg-surface-muted",
            disabled && "opacity-40"
          )}
        >
          <Ionicons name="backspace-outline" size={24} color="#9CA3AF" />
        </Pressable>
      </View>
    </View>
  );
}
