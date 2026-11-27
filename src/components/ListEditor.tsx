import { X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';

type Props = {
  values: string[];
  onChange: (values: string[]) => void;
  /** Leave out to show the list without an input (values added elsewhere). */
  placeholder?: string;
  empty?: string;
  url?: boolean;
};

/** A list of removable chips, with an input to add one. Used for sites, apps and extra words. */
export function ListEditor({ values, onChange, placeholder, empty, url }: Props) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const value = draft.trim();
    if (!value) return;
    onChange([...values, value]);
    setDraft('');
  };

  return (
    <View className="gap-3">
      {values.length > 0 ? (
        <View className="flex-row flex-wrap gap-2">
          {values.map((value) => (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${value}`}
              onPress={() => onChange(values.filter((v) => v !== value))}>
              <Badge variant="secondary" className="flex-row items-center gap-1 px-2.5 py-1">
                <Text className="text-sm">{value}</Text>
                <Icon as={X} size={12} />
              </Badge>
            </Pressable>
          ))}
        </View>
      ) : empty ? (
        <Text variant="muted">{empty}</Text>
      ) : null}

      {placeholder ? (
        <View className="flex-row gap-2">
          <Input
            className="flex-1"
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={add}
            placeholder={placeholder}
            autoCapitalize="none"
            keyboardType={url ? 'url' : 'default'}
          />
          <Button variant="secondary" onPress={add}>
            <Text>Add</Text>
          </Button>
        </View>
      ) : null}
    </View>
  );
}
