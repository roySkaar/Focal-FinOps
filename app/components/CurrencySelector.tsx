'use client';

import { Select, SelectItem } from '@tremor/react';
import { useCurrency } from '../lib/CurrencyContext';

export default function CurrencySelector() {
  const { currency, setCurrency } = useCurrency();

  return (
    <div className="flex items-center gap-2">
      <span className="text-gray-400 text-sm">Currency:</span>
      <Select
        value={currency}
        onValueChange={(value) => setCurrency(value as any)}
        className="w-28"
      >
        <SelectItem value="NOK">NOK (kr)</SelectItem>
        <SelectItem value="USD">USD ($)</SelectItem>
        <SelectItem value="EUR">EUR (€)</SelectItem>
        <SelectItem value="GBP">GBP (£)</SelectItem>
      </Select>
    </div>
  );
}
