import { useState } from "react";
import { Image, View } from "react-native";

import { Text } from "@/components/Text";
import { cn } from "@/lib/cn";

export type AvatarSize = "sm" | "md" | "lg";

export interface AvatarProps {
  name: string;
  uri?: string | null;
  size?: AvatarSize;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, { container: string; text: string }> = {
  sm: { container: "h-8 w-8", text: "text-xs" },
  md: { container: "h-10 w-10", text: "text-sm" },
  lg: { container: "h-16 w-16", text: "text-h3" },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({ name, uri, size = "md", className }: AvatarProps) {
  const [failedUri, setFailedUri] = useState<string | null>(null);

  const trimmedUri = uri?.trim();
  const showImage = Boolean(trimmedUri) && failedUri !== trimmedUri;
  const styles = SIZE_CLASSES[size];

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={name ? `${name} avatar` : "User avatar"}
      className={cn(
        "items-center justify-center overflow-hidden rounded-full border border-border bg-surface-muted",
        styles.container,
        className
      )}
    >
      {showImage ? (
        <Image
          source={{ uri: trimmedUri }}
          onError={() => setFailedUri(trimmedUri ?? null)}
          resizeMode="cover"
          className="h-full w-full"
        />
      ) : (
        <Text variant="body" className={cn("font-bold text-text", styles.text)}>
          {getInitials(name)}
        </Text>
      )}
    </View>
  );
}
