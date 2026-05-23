import { View, Text, TextInput, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const TYPES = [
  { key: 'all', label: 'All' },
  { key: 'income', label: 'Income' },
  { key: 'expense', label: 'Expense' },
  { key: 'transfer', label: 'Transfer' },
];

export default function FilterBar({ search, onSearch, type, onType, sort, onSort }) {
  return (
    <View>
      <View className="flex-row items-center rounded-2xl bg-card px-4">
        <Ionicons name="search" size={18} color="#B2BEC3" />
        <TextInput
          value={search}
          onChangeText={onSearch}
          placeholder="Search notes or categories"
          placeholderTextColor="#B2BEC3"
          className="ml-2 flex-1 py-3 text-sm text-ink"
        />
        {search ? (
          <Pressable onPress={() => onSearch('')} className="active:opacity-50 p-1">
            <Ionicons name="close-circle" size={18} color="#B2BEC3" />
          </Pressable>
        ) : null}
      </View>
      <View className="mt-3 flex-row flex-wrap items-center gap-2">
        {TYPES.map((t) => {
          const active = t.key === type;
          return (
            <Pressable
              key={t.key}
              onPress={() => onType(t.key)}
              className={`rounded-full px-4 py-2 ${active ? 'bg-primary' : 'bg-card'} active:opacity-80`}
            >
              <Text className={`text-xs font-semibold ${active ? 'text-white' : 'text-inkLight'}`}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          onPress={onSort}
          className="ml-auto flex-row items-center rounded-full bg-card px-3 py-2 active:opacity-80"
        >
          <Ionicons name="swap-vertical" size={14} color="#6C5CE7" />
          <Text className="ml-1 text-xs font-semibold text-primary">{sort}</Text>
        </Pressable>
      </View>
    </View>
  );
}
