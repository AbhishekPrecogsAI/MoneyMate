import { useMemo, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, Platform, Alert, Image, KeyboardAvoidingView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import Button from '../common/Button';
import CategoryPicker from './CategoryPicker';
import { useCategoryStore } from '../../store/useCategoryStore';
import { useCurrency } from '../../hooks/useCurrency';

const persistImage = async (sourceUri) => {
  if (!sourceUri) return null;
  try {
    const ext = (sourceUri.split('.').pop() || 'jpg').split('?')[0].toLowerCase();
    const safeExt = ['jpg', 'jpeg', 'png', 'webp', 'heic'].includes(ext) ? ext : 'jpg';
    const dest = `${FileSystem.documentDirectory}receipts/`;
    const dirInfo = await FileSystem.getInfoAsync(dest);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(dest, { intermediates: true });
    }
    const fileUri = `${dest}receipt-${Date.now()}.${safeExt}`;
    await FileSystem.copyAsync({ from: sourceUri, to: fileUri });
    return fileUri;
  } catch (e) {
    return sourceUri;
  }
};

const TYPES = [
  { key: 'expense', label: 'Expense', color: '#FF6B6B' },
  { key: 'income', label: 'Income', color: '#00B894' },
  { key: 'transfer', label: 'Transfer', color: '#45B7D1' },
];

const RECUR = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
];

export default function TransactionForm({ initial, onSubmit, onDelete, submitLabel = 'Save' }) {
  const categories = useCategoryStore((s) => s.categories);
  const { symbol } = useCurrency();

  const [type, setType] = useState(initial?.type ?? 'expense');
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '');
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? null);
  const [date, setDate] = useState(initial?.date ? new Date(initial.date) : new Date());
  const [showDate, setShowDate] = useState(false);
  const [note, setNote] = useState(initial?.note ?? '');
  const [receipt, setReceipt] = useState(initial?.receipt_uri ?? null);
  const [isRecurring, setIsRecurring] = useState(!!initial?.is_recurring);
  const [recurType, setRecurType] = useState(initial?.recur_type ?? 'monthly');
  const [submitting, setSubmitting] = useState(false);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type || c.type === 'both'),
    [categories, type]
  );

  const pickReceipt = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission denied', 'Allow photo library access to attach a receipt.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.5,
        allowsEditing: false,
        base64: false,
        exif: false,
      });
      if (res.canceled || !res.assets?.[0]?.uri) return;
      const stable = await persistImage(res.assets[0].uri);
      setReceipt(stable);
    } catch (e) {
      Alert.alert('Could not open gallery', e?.message ?? 'Unknown error');
    }
  };

  const captureReceipt = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission denied', 'Allow camera access to capture a receipt.');
        return;
      }
      const res = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.5,
        allowsEditing: false,
        base64: false,
        exif: false,
      });
      if (res.canceled || !res.assets?.[0]?.uri) return;
      const stable = await persistImage(res.assets[0].uri);
      setReceipt(stable);
    } catch (e) {
      Alert.alert('Could not open camera', e?.message ?? 'Unknown error');
    }
  };

  const submit = async () => {
    const num = Number(amount);
    if (!num || num <= 0) {
      Alert.alert('Invalid amount', 'Enter an amount greater than zero.');
      return;
    }
    if (!categoryId) {
      Alert.alert('Pick a category', 'Choose a category before saving.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        type,
        amount: num,
        category_id: categoryId,
        note: note.trim() || null,
        date: date.toISOString(),
        receipt_uri: receipt,
        is_recurring: isRecurring,
        recur_type: isRecurring ? recurType : null,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1"
    >
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <View className="flex-row rounded-2xl bg-card p-1">
          {TYPES.map((t) => {
            const active = type === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => setType(t.key)}
                className={`flex-1 items-center rounded-xl py-2.5 ${active ? '' : 'active:opacity-60'}`}
                style={active ? { backgroundColor: t.color } : null}
              >
                <Text className={`text-sm font-semibold ${active ? 'text-white' : 'text-inkLight'}`}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View className="mt-6 items-center">
          <Text className="text-xs font-semibold uppercase tracking-wider text-muted">Amount</Text>
          <View className="mt-2 flex-row items-baseline">
            <Text className="mr-2 text-3xl font-light text-inkLight">{symbol}</Text>
            <TextInput
              value={amount}
              onChangeText={(v) => setAmount(v.replace(/[^0-9.]/g, ''))}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor="#B2BEC3"
              className="min-w-[120px] text-center text-5xl font-bold text-ink"
            />
          </View>
        </View>

        <View className="mt-6">
          <Text className="text-xs font-semibold uppercase tracking-wider text-muted">Category</Text>
          <View className="mt-2">
            <CategoryPicker
              categories={filteredCategories}
              value={categoryId}
              onChange={setCategoryId}
            />
          </View>
        </View>

        <View className="mt-6">
          <Text className="text-xs font-semibold uppercase tracking-wider text-muted">Date</Text>
          <Pressable
            onPress={() => setShowDate(true)}
            className="mt-2 flex-row items-center rounded-2xl bg-card px-4 py-4 active:opacity-80"
          >
            <Ionicons name="calendar-outline" size={20} color="#6C5CE7" />
            <Text className="ml-3 text-base text-ink">
              {date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
            </Text>
          </Pressable>
          {showDate ? (
            <DateTimePicker
              value={date}
              mode="date"
              maximumDate={new Date()}
              onChange={(_, d) => {
                setShowDate(Platform.OS === 'ios');
                if (d) setDate(d);
              }}
            />
          ) : null}
        </View>

        <View className="mt-6">
          <Text className="text-xs font-semibold uppercase tracking-wider text-muted">Note</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="What was this for?"
            placeholderTextColor="#B2BEC3"
            multiline
            className="mt-2 rounded-2xl bg-card p-4 text-base text-ink"
            style={{ minHeight: 60, textAlignVertical: 'top' }}
          />
        </View>

        <View className="mt-6">
          <Text className="text-xs font-semibold uppercase tracking-wider text-muted">Receipt</Text>
          {receipt ? (
            <View className="mt-2">
              <Image
                source={{ uri: receipt }}
                style={{ width: '100%', height: 180, borderRadius: 16, backgroundColor: '#EEE' }}
                resizeMode="cover"
                onError={() => {
                  setReceipt(null);
                  Alert.alert('Could not load image', 'The receipt could not be read. Please pick again.');
                }}
              />
              <Pressable
                onPress={() => setReceipt(null)}
                className="absolute right-2 top-2 h-8 w-8 items-center justify-center rounded-full bg-black/60 active:opacity-80"
              >
                <Ionicons name="close" size={18} color="#fff" />
              </Pressable>
            </View>
          ) : (
            <View className="mt-2 flex-row gap-3">
              <Pressable
                onPress={captureReceipt}
                className="flex-1 flex-row items-center justify-center rounded-2xl bg-card py-3 active:opacity-80"
              >
                <Ionicons name="camera-outline" size={18} color="#6C5CE7" />
                <Text className="ml-2 text-sm font-semibold text-primary">Camera</Text>
              </Pressable>
              <Pressable
                onPress={pickReceipt}
                className="flex-1 flex-row items-center justify-center rounded-2xl bg-card py-3 active:opacity-80"
              >
                <Ionicons name="image-outline" size={18} color="#6C5CE7" />
                <Text className="ml-2 text-sm font-semibold text-primary">Gallery</Text>
              </Pressable>
            </View>
          )}
        </View>

        <Pressable
          onPress={() => setIsRecurring((v) => !v)}
          className="mt-6 flex-row items-center justify-between rounded-2xl bg-card p-4 active:opacity-80"
        >
          <View className="flex-row items-center">
            <Ionicons name="repeat" size={20} color="#6C5CE7" />
            <Text className="ml-3 text-base text-ink">Recurring</Text>
          </View>
          <View
            className={`h-7 w-12 rounded-full p-0.5 ${isRecurring ? 'bg-primary' : 'bg-border'}`}
          >
            <View
              className={`h-6 w-6 rounded-full bg-white ${isRecurring ? 'ml-auto' : ''}`}
            />
          </View>
        </Pressable>

        {isRecurring ? (
          <View className="mt-3 flex-row gap-2">
            {RECUR.map((r) => {
              const active = r.key === recurType;
              return (
                <Pressable
                  key={r.key}
                  onPress={() => setRecurType(r.key)}
                  className={`flex-1 rounded-xl py-3 ${active ? 'bg-primary' : 'bg-card'} active:opacity-80`}
                >
                  <Text className={`text-center text-sm font-semibold ${active ? 'text-white' : 'text-inkLight'}`}>
                    {r.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        <View className="mt-8">
          <Button label={submitLabel} loading={submitting} onPress={submit} />
          {onDelete ? (
            <Pressable
              onPress={onDelete}
              className="mt-3 flex-row items-center justify-center rounded-2xl py-3 active:opacity-60"
            >
              <Ionicons name="trash-outline" size={18} color="#FF6B6B" />
              <Text className="ml-2 text-sm font-semibold text-danger">Delete transaction</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
