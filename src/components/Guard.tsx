import React from "react";
import { View } from "react-native";
import { Button, Txt } from "./ui";
export class Guard extends React.Component<
  { children: React.ReactNode },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <View style={{ flex: 1, padding: 30, justifyContent: "center", gap: 20 }}>
        <Txt serif size={28}>
          Let’s try that again.
        </Txt>
        <Txt>Your saved wardrobe stays on this device.</Txt>
        <Button
          title="Reload this screen"
          onPress={() => this.setState({ error: false })}
        />
      </View>
    ) : (
      this.props.children
    );
  }
}
