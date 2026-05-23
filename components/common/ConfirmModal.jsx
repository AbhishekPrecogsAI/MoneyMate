import { Modal, View, Text, Pressable } from 'react-native';
import Button from './Button';

export default function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onCancel}>
      <Pressable
        onPress={onCancel}
        className="flex-1 items-center justify-center bg-black/40 px-6"
      >
        <Pressable onPress={() => {}} className="w-full max-w-md rounded-3xl bg-card p-6">
          <Text className="text-lg font-bold text-ink">{title}</Text>
          {message ? (
            <Text className="mt-2 text-sm text-inkLight">{message}</Text>
          ) : null}
          <View className="mt-6 flex-row gap-3">
            <View className="flex-1">
              <Button label={cancelLabel} variant="secondary" onPress={onCancel} />
            </View>
            <View className="flex-1">
              <Button
                label={confirmLabel}
                variant={destructive ? 'danger' : 'primary'}
                onPress={onConfirm}
              />
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
