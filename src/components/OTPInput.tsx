import { ComponentRef, useRef, useState } from "react";
import { Pressable, TextInput, View } from "react-native";

import { cn } from "@/lib/cn";

type RNTextInput = ComponentRef<typeof TextInput>;

export interface OTPInputProps {
  length?: number;
  value: string;
  onChange: (code: string) => void;
  onComplete?: (code: string) => void;
  error?: boolean;
  disabled?: boolean;
  className?: string;
}

export function OTPInput({
  length = 6,
  value,
  onChange,
  onComplete,
  error = false,
  disabled = false,
  className,
}: OTPInputProps) {
  const inputsRef = useRef<(RNTextInput | null)[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  const handleChangeText = (rawText: string, index: number) => {
    const cleaned = rawText.replace(/\D/g, "");

    // 1. Handle paste (more than 1 digit entered at once)
    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, length);
      onChange(pasted);

      const nextFocusIndex = Math.min(pasted.length, length - 1);
      inputsRef.current[nextFocusIndex]?.focus();

      if (pasted.length === length) {
        onComplete?.(pasted);
      }
      return;
    }

    // 2. Handle single digit entry or clearing the current box
    const nextDigits = [...digits];
    nextDigits[index] = cleaned;
    const nextCode = nextDigits.join("");
    onChange(nextCode);

    if (cleaned && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }

    if (nextCode.length === length && !nextDigits.includes("")) {
      onComplete?.(nextCode);
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === "Backspace" && !digits[index] && index > 0) {
      const nextDigits = [...digits];
      nextDigits[index - 1] = "";
      onChange(nextDigits.join(""));
      inputsRef.current[index - 1]?.focus();
    }
  };

  return (
    <View className={cn("flex-row justify-between gap-2", className)}>
      {digits.map((digit, index) => {
        const isFocused = focusedIndex === index;

        return (
          <Pressable
            key={index}
            onPress={() => inputsRef.current[index]?.focus()}
            className="flex-1"
          >
            <TextInput
              ref={(el) => {
                inputsRef.current[index] = el;
              }}
              value={digit}
              onChangeText={(text) => handleChangeText(text, index)}
              onKeyPress={({ nativeEvent }) =>
                handleKeyPress(nativeEvent.key, index)
              }
              onFocus={() => setFocusedIndex(index)}
              onBlur={() => setFocusedIndex(null)}
              editable={!disabled}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="one-time-code"
              maxLength={length}
              selectTextOnFocus
              accessibilityLabel={`OTP digit ${index + 1} of ${length}`}
              className={cn(
                "h-14 rounded-lg border bg-surface text-center font-bold text-lg text-text",
                isFocused ? "border-primary" : "border-border",
                error && "border-danger",
                disabled && "opacity-50"
              )}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
