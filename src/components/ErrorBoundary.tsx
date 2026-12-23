import { Component, ErrorInfo, ReactNode } from "react";
import { View } from "react-native";

import { Button } from "@/components/Button";
import { Screen } from "@/components/Screen";
import { Text } from "@/components/Text";

export interface ErrorBoundaryProps {
  children: ReactNode;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Later, when Sentry is wired up, report error + info.componentStack here.
    if (__DEV__) {
      console.error("ErrorBoundary caught an error:", error, info);
    }
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <Screen padded>
          <View className="flex-1 items-center justify-center gap-4">
            <View className="items-center gap-2">
              <Text
                variant="heading"
                className="text-center font-bold text-h2 text-text"
              >
                Something went wrong
              </Text>
              <Text
                variant="muted"
                className="text-center text-sm text-text-muted"
              >
                An unexpected error interrupted this screen. Try again to reload
                it.
              </Text>
            </View>

            <Button label="Try again" onPress={this.handleRetry} />
          </View>
        </Screen>
      );
    }

    return this.props.children;
  }
}
