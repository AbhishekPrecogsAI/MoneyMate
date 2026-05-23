import { ScrollView, View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function CategoryPicker({ categories, value, onChange }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingVertical: 4, paddingHorizontal: 4, gap: 12 }}
    >
      {categories.map((c) => {
        const active = c.id === value;
        return (
          <Pressable
            key={c.id}
            onPress={() => onChange(c.id)}
            className="items-center active:opacity-70"
            style={{ width: 76 }}
          >
            <View
              className="h-16 w-16 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: c.color + '20',
                borderWidth: active ? 2 : 0,
                borderColor: c.color,
              }}
            >
              <Ionicons name={c.icon} size={26} color={c.color} />
            </View>
            <Text
              className={`mt-2 text-center text-[11px] ${active ? 'font-bold text-ink' : 'text-inkLight'}`}
              numberOfLines={1}
            >
              {c.name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
