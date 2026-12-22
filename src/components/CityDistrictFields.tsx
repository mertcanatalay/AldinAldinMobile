import { View } from 'react-native';
import { useCities, useDistricts } from '@/api/queries';
import { SelectSheet } from '@/components/ui';
import { spacing } from '@/theme';

interface Props {
  city: string;
  district: string;
  onChange: (v: { city: string; district: string }) => void;
  errors?: { city?: string; district?: string };
}

/** Veritabanındaki 81 il / 973 ilçeden seçim (API: /locations) */
export function CityDistrictFields({ city, district, onChange, errors }: Props) {
  const cities = useCities();
  const plate = cities.data?.find((c) => c.name === city)?.plateCode;
  const districts = useDistricts(plate);

  return (
    <View style={{ flexDirection: 'row', gap: spacing.md }}>
      <SelectSheet
        label="İl"
        placeholder="İl seçin"
        value={city}
        options={cities.data ?? []}
        loading={cities.isLoading}
        getLabel={(c) => c.name}
        onSelect={(c) => onChange({ city: c.name, district: '' })}
        error={errors?.city}
      />
      <SelectSheet
        label="İlçe"
        placeholder={plate ? 'İlçe seçin' : 'Önce il'}
        value={district}
        options={districts.data ?? []}
        loading={districts.isLoading && !!plate}
        disabled={!plate}
        getLabel={(d) => d.name}
        onSelect={(d) => onChange({ city, district: d.name })}
        error={errors?.district}
      />
    </View>
  );
}
