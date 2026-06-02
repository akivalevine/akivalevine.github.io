import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Report'>;

// Mock cosmetic metrics for the MVP. These are static placeholders only.
const METRICS = [
  { label: 'Surface Redness', value: 42 },
  { label: 'Texture Evenness', value: 68 },
  { label: 'Hydration Appearance', value: 74 },
];

const SUMMARY =
  'Your skin appears generally balanced today, with mild visible redness and a ' +
  'smoother-looking texture compared with a typical baseline. Keep your routine ' +
  'consistent and track changes over time.';

const DISCLAIMER =
  'SkinLoop provides cosmetic observations only and does not diagnose or treat ' +
  'medical conditions.';

export default function ReportScreen({ route, navigation }: Props) {
  const { imageUri } = route.params;

  function scanAgain() {
    // Reset back to the start of the flow.
    navigation.popToTop();
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Your Cosmetic Report</Text>

        <Image source={{ uri: imageUri }} style={styles.preview} />

        <View style={styles.card}>
          {METRICS.map((metric) => (
            <View key={metric.label} style={styles.metricRow}>
              <View style={styles.metricHeader}>
                <Text style={styles.metricLabel}>{metric.label}</Text>
                <Text style={styles.metricValue}>{metric.value}%</Text>
              </View>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${metric.value}%` }]} />
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Summary</Text>
        <Text style={styles.summary}>{SUMMARY}</Text>

        <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
      </ScrollView>

      <TouchableOpacity style={styles.button} onPress={scanAgain} activeOpacity={0.85}>
        <Text style={styles.buttonText}>Scan Again</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  preview: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    backgroundColor: '#EEE',
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#F7FAF9',
    borderRadius: 16,
    padding: 18,
    marginBottom: 8,
  },
  metricRow: {
    marginBottom: 18,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  metricValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#2E8B7E',
  },
  barTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E3ECEA',
    overflow: 'hidden',
  },
  barFill: {
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2E8B7E',
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  summary: {
    fontSize: 15,
    color: '#444',
    lineHeight: 23,
    marginBottom: 20,
  },
  disclaimer: {
    fontSize: 13,
    color: '#999',
    lineHeight: 19,
    fontStyle: 'italic',
  },
  button: {
    backgroundColor: '#2E8B7E',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginHorizontal: 24,
    marginBottom: 24,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
});
