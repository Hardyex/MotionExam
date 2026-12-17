import React, {useState, useEffect} from 'react';
import {
  Platform, Text, Button, StatusBar, StyleSheet, View, NativeModules, NativeEventEmitter,
} from 'react-native';

const TOP_INSET =
  Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 44;

const {MotionModule} = NativeModules;

interface MotionData {
  x: number;
  y: number;
  z: number;
  magnitude: number;
  shakeCount: number;
}

const display_motion: MotionData = {
  x: 0,
  y: 0,
  z: 0,
  magnitude: 0,
  shakeCount: 0,
};

export default function App() {
  const [isTracking, setIsTracking] = useState(false);
  const [motion, setMotion] = useState<MotionData>(display_motion);

  useEffect(() => {

    const eventEmitter = new NativeEventEmitter(NativeModules.ToastExample);

    const subscription = eventEmitter.addListener(
      'MotionUpdate',
      (event: Partial<MotionData>) => {
        setMotion(prev => ({
          x: event.x ?? prev.x,
          y: event.y ?? prev.y,
          z: event.z ?? prev.z,
          magnitude: event.magnitude ?? prev.magnitude,
          shakeCount: event.shakeCount ?? prev.shakeCount,
        }));
      },
    );

    return () => {
      subscription.remove();
    };
  }, []);

  const start = () => {
    setIsTracking(true);
    MotionModule?.startTracking?.();
  };

  const stop = () => {
    setIsTracking(false);
    MotionModule?.stopTracking?.();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Motion Sensor Tracker</Text>
      <View style={styles.motion}>
        <Text>X: {motion.x.toFixed(2)}</Text>
        <Text>Y: {motion.y.toFixed(2)}</Text>
        <Text>Z: {motion.z.toFixed(2)}</Text>
        <Text>Magnitude: {motion.magnitude.toFixed(2)}</Text>
        <Text>Shake Count: {motion.shakeCount}</Text>
      </View>

      <Button title="Start Tracking" onPress={start} disabled={isTracking} />
      <Button title="Stop Tracking" onPress={stop} disabled={!isTracking} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingTop: TOP_INSET + 24,
    padding: 24,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },

  motion: {
    gap: 4,
    marginVertical: 8,
  },
});