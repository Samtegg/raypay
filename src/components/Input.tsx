import { useState } from "react";
import { Pressable, TextInput, type TextInputProps, View } from "react-native";
import { Text } from "@/components/Text";
import { cn } from "@/lib/cn";

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerClassName?: string;
}

export function Input({
  label,
  error,
  secureTextEntry,
  containerClassName,
  className,
  onFocus,
  onBlur,
  ...props
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const isSecure = Boolean(secureTextEntry);
  const hasError = Boolean(error);

  return (
    <View className={cn("w-full", containerClassName)}>
      {label && (
        <Text variant="caption" className="mb-1.5 text-text">
          {label}
        </Text>
      )}

      <View
        className={cn(
          "flex-row items-center rounded-lg border bg-surface px-4",
          hasError
            ? "border-danger"
            : isFocused
              ? "border-primary"
              : "border-border"
        )}
      >
        <TextInput
          secureTextEntry={isSecure && !isPasswordVisible}
          placeholderTextColor="#9E9EA8"
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          className={cn("flex-1 py-3 font-sans text-base text-text", className)}
          {...props}
        />

        {isSecure && (
          <Pressable
            onPress={() => setIsPasswordVisible((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={
              isPasswordVisible ? "Hide password" : "Show password"
            }
            className="ml-2 py-1"
          >
            <Text variant="caption" className="font-bold text-primary">
              {isPasswordVisible ? "Hide" : "Show"}
            </Text>
          </Pressable>
        )}
      </View>

      {error && (
        <Text variant="caption" className="mt-1.5 text-danger">
          {error}
        </Text>
      )}
    </View>
  );
}
