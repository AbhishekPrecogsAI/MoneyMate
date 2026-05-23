import { useEffect, useState } from 'react';
import { View, Text, Pressable, Alert, ScrollView, Switch, TextInput, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Button from '../../components/common/Button';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useTransactionStore } from '../../store/useTransactionStore';
import { useBudgetStore } from '../../store/useBudgetStore';
import { useCategoryStore } from '../../store/useCategoryStore';
import { clearAllData } from '../../lib/db';
import { exportTransactionsCSV } from '../../lib/exportCSV';
import { exportTransactionsPDF } from '../../lib/exportPDF';
import { pickCSVFile, parseCSVFile, importTransactions } from '../../lib/importCSV';
import { useBiometricSupport, hasPin, clearPin, savePin } from '../../hooks/useBiometric';
import { CONFIG } from '../../constants/config';
import { CURRENCIES } from '../../constants/currencies';
import PinPad from '../../components/common/PinPad';

export default function Settings() {
  const settings = useSettingsStore((s) => s.settings);
  const setSetting = useSettingsStore((s) => s.setSetting);
  const transactions = useTransactionStore((s) => s.transactions);
  const loadTransactions = useTransactionStore((s) => s.loadTransactions);
  const loadBudgets = useBudgetStore((s) => s.loadBudgets);
  const loadCategories = useCategoryStore((s) => s.loadCategories);
  const bio = useBiometricSupport();
  const [editName, setEditName] = useState(false);
  const [name, setName] = useState(settings.user_name ?? '');
  const [showCurrencies, setShowCurrencies] = useState(false);
  const [showPinSetup, setShowPinSetup] = useState(false);

  const updateName = async () => {
    await setSetting('user_name', name.trim());
    setEditName(false);
  };

  const updateCurrency = async (code) => {
    await setSetting('currency', code);
    setShowCurrencies(false);
  };

  const toggleBiometric = async (v) => {
    if (v && !bio.ready) {
      Alert.alert('Not available', 'Your device does not have biometric set up.');
      return;
    }
    await setSetting('biometric_enabled', v ? 'true' : 'false');
  };

  const exportCSV = async () => {
    try {
      await exportTransactionsCSV(transactions);
    } catch (e) {
      Alert.alert('Export failed', e?.message ?? 'Could not export.');
    }
  };

  const exportPDF = async () => {
    try {
      let income = 0;
      let expense = 0;
      for (const t of transactions) {
        if (t.type === 'income') income += t.amount;
        else if (t.type === 'expense') expense += t.amount;
      }
      await exportTransactionsPDF(transactions, {
        from: transactions[transactions.length - 1]?.date?.slice(0, 10) ?? '',
        to: transactions[0]?.date?.slice(0, 10) ?? '',
        totals: { income, expense, savings: income - expense },
      });
    } catch (e) {
      Alert.alert('Export failed', e?.message ?? 'Could not export.');
    }
  };

  const importCSV = async () => {
    try {
      const file = await pickCSVFile();
      if (!file) return;
      const { valid, errors, total } = await parseCSVFile(file);
      if (valid.length === 0) {
        Alert.alert('Import failed', `No valid rows.\n${errors.slice(0, 3).join('\n')}`);
        return;
      }
      Alert.alert(
        'Import preview',
        `${valid.length} of ${total} rows look good${errors.length ? `\n${errors.length} skipped` : ''}.\nImport now?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Import',
            onPress: async () => {
              const n = await importTransactions(valid);
              await loadTransactions();
              await loadBudgets();
              Alert.alert('Done', `${n} transactions imported.`);
            },
          },
        ]
      );
    } catch (e) {
      Alert.alert('Import failed', e?.message ?? 'Could not import.');
    }
  };

  const performWipe = async () => {
    await clearAllData();
    await Promise.all([
      loadTransactions(),
      loadBudgets(),
      loadCategories(),
      useSettingsStore.getState().loadSettings(),
    ]);
    router.replace('/');
  };

  const finalWipeConfirm = () => {
    Alert.alert(
      'Really wipe everything?',
      'This cannot be undone. All transactions, budgets and settings will be erased.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Yes, wipe', style: 'destructive', onPress: performWipe },
      ]
    );
  };

  const exportThenWipe = async () => {
    try {
      await exportTransactionsCSV(transactions);
      Alert.alert(
        'Backup saved',
        'CSV exported. You can re-import it later from Settings → Import from CSV.\n\nProceed to wipe data?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Wipe now', style: 'destructive', onPress: finalWipeConfirm },
        ]
      );
    } catch (e) {
      Alert.alert('Export failed', e?.message ?? 'Could not export. Wipe cancelled.');
    }
  };

  const wipeData = () => {
    const count = transactions.length;
    if (count === 0) {
      finalWipeConfirm();
      return;
    }
    Alert.alert(
      'Export before wiping?',
      `You have ${count} transaction${count === 1 ? '' : 's'}. Export them to CSV first — you can re-import any time.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Wipe without export', style: 'destructive', onPress: finalWipeConfirm },
        { text: 'Export then wipe', onPress: exportThenWipe },
      ]
    );
  };

  const togglePin = async (v) => {
    if (v) setShowPinSetup(true);
    else {
      await clearPin();
      Alert.alert('PIN removed');
    }
  };

  const selectedCurrency = CURRENCIES.find((c) => c.code === settings.currency);

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        <Text className="text-2xl font-bold text-ink">Settings</Text>

        {/* Profile */}
        <SectionTitle>Profile</SectionTitle>
        <View className="rounded-3xl bg-card p-1">
          <Row
            icon="person-outline"
            label="Name"
            value={settings.user_name || 'Set your name'}
            onPress={() => {
              setName(settings.user_name ?? '');
              setEditName(true);
            }}
          />
          <Row
            icon="cash-outline"
            label="Currency"
            value={selectedCurrency ? `${selectedCurrency.symbol} ${selectedCurrency.code}` : 'INR'}
            onPress={() => setShowCurrencies(true)}
          />
        </View>

        {/* Data */}
        <SectionTitle>Data</SectionTitle>
        <View className="gap-2">
          <ActionRow icon="document-text-outline" label="Export as CSV" onPress={exportCSV} />
          <ActionRow icon="document-outline" label="Export as PDF" onPress={exportPDF} />
          <ActionRow icon="download-outline" label="Import from CSV" onPress={importCSV} />
          <ActionRow icon="trash-outline" label="Clear all data" destructive onPress={wipeData} />
        </View>

        {/* Security */}
        <SectionTitle>Security</SectionTitle>
        <View className="gap-2">
          <ToggleRow
            icon="finger-print-outline"
            label="Biometric unlock"
            value={settings.biometric_enabled === 'true'}
            onChange={toggleBiometric}
            disabled={!bio.ready}
            subtitle={!bio.ready ? 'Not available on this device' : null}
          />
          <PinToggleRow onToggle={togglePin} />
        </View>

        {/* Help */}
        <SectionTitle>Help</SectionTitle>
        <ActionRow
          icon="sparkles-outline"
          label="Replay intro tour"
          onPress={() => router.push('/onboarding/tour')}
        />

        {/* About */}
        <SectionTitle>About</SectionTitle>
        <View className="rounded-3xl bg-card p-5">
          <Text className="text-sm font-semibold text-ink">MoneyMate</Text>
          <Text className="mt-1 text-xs text-inkLight">Version {CONFIG.APP_VERSION}</Text>
          <Text className="mt-3 text-xs text-muted">
            Made with care · 100% offline · Your data, your control.
          </Text>
        </View>
      </ScrollView>

      <EditNameModal
        visible={editName}
        value={name}
        onChange={setName}
        onClose={() => setEditName(false)}
        onSave={updateName}
      />

      <CurrencyModal
        visible={showCurrencies}
        selected={settings.currency}
        onSelect={updateCurrency}
        onClose={() => setShowCurrencies(false)}
      />

      <PinSetupModal
        visible={showPinSetup}
        onClose={() => setShowPinSetup(false)}
        onSaved={() => setShowPinSetup(false)}
      />
    </SafeAreaView>
  );
}

function SectionTitle({ children }) {
  return (
    <Text className="mb-3 mt-6 text-xs font-semibold uppercase tracking-wider text-muted">
      {children}
    </Text>
  );
}

function Row({ icon, label, value, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center px-4 py-3 active:opacity-70"
    >
      <View className="mr-3 h-10 w-10 items-center justify-center rounded-2xl bg-primary/10">
        <Ionicons name={icon} size={18} color="#6C5CE7" />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-semibold text-ink">{label}</Text>
        <Text className="text-xs text-inkLight">{value}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#B2BEC3" />
    </Pressable>
  );
}

function ActionRow({ icon, label, onPress, destructive }) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center rounded-2xl bg-card p-4 active:opacity-80"
    >
      <View
        className={`mr-3 h-10 w-10 items-center justify-center rounded-2xl ${destructive ? 'bg-danger/10' : 'bg-primary/10'}`}
      >
        <Ionicons name={icon} size={18} color={destructive ? '#FF6B6B' : '#6C5CE7'} />
      </View>
      <Text className={`flex-1 text-sm font-semibold ${destructive ? 'text-danger' : 'text-ink'}`}>
        {label}
      </Text>
      <Ionicons name="chevron-forward" size={18} color="#B2BEC3" />
    </Pressable>
  );
}

function ToggleRow({ icon, label, subtitle, value, onChange, disabled }) {
  return (
    <View className="flex-row items-center rounded-2xl bg-card p-4">
      <View className="mr-3 h-10 w-10 items-center justify-center rounded-2xl bg-primary/10">
        <Ionicons name={icon} size={18} color="#6C5CE7" />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-semibold text-ink">{label}</Text>
        {subtitle ? (
          <Text className="mt-0.5 text-xs text-inkLight">{subtitle}</Text>
        ) : null}
      </View>
      <Switch
        value={value}
        disabled={disabled}
        onValueChange={onChange}
        trackColor={{ true: '#6C5CE7', false: '#E5E7EB' }}
      />
    </View>
  );
}

function PinToggleRow({ onToggle }) {
  const [hasPinSet, setHasPinSet] = useState(false);
  useEffect(() => {
    hasPin().then(setHasPinSet);
  }, []);
  return (
    <ToggleRow
      icon="keypad-outline"
      label="PIN lock"
      subtitle={hasPinSet ? 'PIN is set' : 'Off'}
      value={hasPinSet}
      onChange={async (v) => {
        await onToggle(v);
        setHasPinSet(await hasPin());
      }}
    />
  );
}

function EditNameModal({ visible, value, onChange, onClose, onSave }) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable onPress={onClose} className="flex-1 items-center justify-center bg-black/40 px-6">
        <Pressable onPress={() => {}} className="w-full rounded-3xl bg-card p-5">
          <Text className="text-lg font-bold text-ink">Your name</Text>
          <TextInput
            value={value}
            onChangeText={onChange}
            placeholder="Abhishek"
            placeholderTextColor="#B2BEC3"
            className="mt-4 rounded-2xl bg-bg px-4 py-3 text-base text-ink"
            autoFocus
          />
          <View className="mt-4 flex-row gap-2">
            <View className="flex-1">
              <Button label="Cancel" variant="secondary" onPress={onClose} />
            </View>
            <View className="flex-1">
              <Button label="Save" onPress={onSave} />
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function CurrencyModal({ visible, selected, onSelect, onClose }) {
  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <Pressable onPress={onClose} className="flex-1 justify-end bg-black/40">
        <Pressable onPress={() => {}} className="rounded-t-3xl bg-card pb-6 pt-4" style={{ maxHeight: '70%' }}>
          <View className="mb-2 items-center">
            <View className="h-1 w-10 rounded-full bg-border" />
          </View>
          <Text className="px-5 text-lg font-bold text-ink">Choose currency</Text>
          <ScrollView className="mt-2">
            {CURRENCIES.map((c) => (
              <Pressable
                key={c.code}
                onPress={() => onSelect(c.code)}
                className={`flex-row items-center justify-between px-5 py-3 ${c.code === selected ? 'bg-primary/10' : 'active:bg-bg'}`}
              >
                <View className="flex-row items-center">
                  <Text className="mr-3 w-8 text-base text-primary">{c.symbol}</Text>
                  <Text className="text-base text-ink">{c.name}</Text>
                </View>
                <Text className="text-xs text-muted">{c.code}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function PinSetupModal({ visible, onClose, onSaved }) {
  const [step, setStep] = useState('enter');
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState(null);

  const reset = () => {
    setStep('enter');
    setPin('');
    setConfirm('');
    setError(null);
  };

  const handleNext = async () => {
    if (step === 'enter') {
      if (pin.length !== 4) return setError('PIN must be 4 digits');
      setStep('confirm');
      setError(null);
      return;
    }
    if (confirm !== pin) {
      setError('PINs do not match');
      setConfirm('');
      return;
    }
    await savePin(pin);
    reset();
    onSaved();
  };

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/40 px-6">
        <View className="w-full rounded-3xl bg-card p-6">
          <Text className="text-lg font-bold text-ink">
            {step === 'enter' ? 'Set 4-digit PIN' : 'Confirm PIN'}
          </Text>
          <View className="mt-6 items-center">
            <PinPad
              value={step === 'enter' ? pin : confirm}
              onChange={(v) => {
                setError(null);
                if (step === 'enter') setPin(v);
                else setConfirm(v);
              }}
              error={error}
            />
          </View>
          <View className="mt-6 flex-row gap-2">
            <View className="flex-1">
              <Button label="Cancel" variant="secondary" onPress={() => { reset(); onClose(); }} />
            </View>
            <View className="flex-1">
              <Button
                label={step === 'enter' ? 'Next' : 'Save'}
                onPress={handleNext}
                disabled={(step === 'enter' ? pin.length : confirm.length) !== 4}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
