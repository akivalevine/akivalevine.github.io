export type RoutineItem =
  | 'Morning cleanser'
  | 'Morning moisturizer'
  | 'Sunscreen'
  | 'Evening cleanser'
  | 'Evening moisturizer'
  | 'Treatment product';

export type RootStackParamList = {
  Welcome: undefined;
  Camera: undefined;
  Routine: { imageUri: string };
  Report: { imageUri: string; routine: string[]; notes: string };
};
