import { useState } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList, RoutineItem } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Routine'>;

const ROUTINE_ITEMS: RoutineItem[] = [
  'Morning cleanser',
  'Morning moisturizer',
  'Sunscreen',
  'Evening cleanser',
  'Evening moisturizer',
  'Treatment product',
];

export default function RoutineScreen({ route, navigation }: Props) {
  const { imageUri } = route.params;
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState('');

  function toggle(item: string) {
    setChecked((prev) => ({ ...prev, [item]: !prev[item] }));
  }

  function generateReport() {
    const selected = ROUTINE_ITEMS.filter((item) => checked[item]);
    navigation.navigate('Report', { imageUri, routine: selected, notes });
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Log your routine</Text>

        <Image source={{ uri: imageUri }} style={styles.preview} />

        <Text style={styles.sectionLabel}>Today's routine</Text>
        {ROUTINE_ITEMS.map((item) => {
          const isChecked = !!checked[item];
          return (
            <TouchableOpacity
              key={item}
              style={styles.checkRow}
              onPress={() => toggle(item)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, isChecked && styles.checkboxChecked]}>
                {isChecked ? <Text style={styles.checkmark}>✓</Text> : null}
              </View>
              <Text style={styles.checkLabel}>{item}</Text>
            </TouchableOpacity>
          );
        })}

        <Text style={styles.sectionLabel}>Anything changed in your routine?</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. switched moisturizer, drank more water..."
          placeholderTextColor="#AAA"
          value={notes}
          onChangeText={setNotes}
          multiline
        />
      </ScrollView>

      <TouchableOpacity style={styles.button} onPress={generateReport} activeOpacity={0.85}>
        <Text style={styles.buttonText}>Generate Cosmetic Report</Text>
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
  sectionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
    marginTop: 8,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#2E8B7E',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  checkboxChecked: {
    backgroundColor: '#2E8B7E',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  checkLabel: {
    fontSize: 16,
    color: '#222',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#222',
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 8,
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
