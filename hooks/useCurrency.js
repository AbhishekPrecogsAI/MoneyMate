import { useCallback } from 'react';
import { useSettingsStore } from '../store/useSettingsStore';
import { getCurrencySymbol } from '../constants/currencies';

const NO_DECIMAL = new Set(['JPY']);

export const useCurrency = () => {
  const code = useSettingsStore((s) => s.settings.currency) || 'INR';
  const symbol = getCurrencySymbol(code);

  const format = useCallback(
    (amount, { showSign = false, compact = false } = {}) => {
      const value = Number(amount) || 0;
      const decimals = NO_DECIMAL.has(code) ? 0 : 2;
      const abs = Math.abs(value);
      let str;
      if (compact && abs >= 1000) {
        const units = ['', 'K', 'M', 'B'];
        let n = abs;
        let i = 0;
        while (n >= 1000 && i < units.length - 1) {
          n /= 1000;
          i++;
        }
        str = `${n.toFixed(n >= 100 ? 0 : 1)}${units[i]}`;
      } else {
        str = abs.toLocaleString(undefined, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        });
      }
      const sign = value < 0 ? '-' : showSign && value > 0 ? '+' : '';
      return `${sign}${symbol}${str}`;
    },
    [code, symbol]
  );

  return { format, symbol, code };
};
