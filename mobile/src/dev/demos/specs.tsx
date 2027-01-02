import { useState, type ComponentType } from 'react';
import { LogBox, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { CatalogProvider } from '@/catalog/catalog-context';
import examples from '@/catalog/generated/catalog-examples.json';
import type { Action } from '@/catalog/generated/catalog-types';
import { SpecView } from '@/catalog/spec-view';

// Invalid examples report their SpecError on purpose (the release path). Valid
// examples render strictly, so a broken one still throws and shows a red screen.
LogBox.ignoreLogs(['SpecError']);

/**
 * Renders an example spec the way a screen will. The preview's dispatch only
 * shows the action; real screens navigate, call the API or open forms.
 */
function specDemo(spec: unknown, strict: boolean): ComponentType {
  return function SpecDemo() {
    const [last, setLast] = useState<Action | null>(null);
    return (
      <CatalogProvider dispatch={setLast}>
        <View className="gap-4">
          <View className="rounded-md bg-surface-2 p-3">
            <Text variant="caption" tone="secondary">
              {last ? `Last action: ${JSON.stringify(last)}` : 'Press something with an action.'}
            </Text>
          </View>
          <SpecView spec={spec} strict={strict} />
        </View>
      </CatalogProvider>
    );
  };
}

export const SPEC_DEMOS = [
  ...Object.entries(examples.valid).map(([name, spec]) => ({
    name: `spec-${name}`,
    title: name,
    Demo: specDemo(spec, true),
  })),
  // Invalid specs render the way a release build shows them: fallbacks, no crash.
  ...Object.entries(examples.invalid).map(([name, spec]) => ({
    name: `spec-invalid-${name}`,
    title: `invalid: ${name}`,
    Demo: specDemo(spec, false),
  })),
];
