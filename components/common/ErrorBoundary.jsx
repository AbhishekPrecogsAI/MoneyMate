import { Component } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.warn('App error:', error, info?.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <View className="flex-1 items-center justify-center bg-bg px-6">
        <View className="h-16 w-16 items-center justify-center rounded-3xl bg-danger/10">
          <Ionicons name="warning-outline" size={32} color="#FF6B6B" />
        </View>
        <Text className="mt-5 text-lg font-bold text-ink">Something went wrong</Text>
        <Text className="mt-2 px-4 text-center text-sm text-inkLight">
          {this.state.error?.message ?? 'Unexpected error'}
        </Text>
        <Pressable
          onPress={this.reset}
          className="mt-6 rounded-2xl bg-primary px-6 py-3 active:opacity-80"
        >
          <Text className="text-sm font-semibold text-white">Try again</Text>
        </Pressable>
      </View>
    );
  }
}
