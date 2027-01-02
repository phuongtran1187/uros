import * as React from 'react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Text } from '@/components/ui/text';

import { ScreenShell, type ScreenShellProps } from './screen-shell';

export type ScreenTab = { value: string; label: string };

type TabbedScreenProps = Omit<ScreenShellProps, 'children'> & {
  tabs: ScreenTab[];
  /** The open tab; the parent owns it (e.g. from the route). */
  value: string;
  onValueChange: (value: string) => void;
  /** Content of the open tab. Only the open tab is rendered. */
  renderTab: (value: string) => React.ReactNode;
};

/** A main screen whose content switches between a few tabs (Finance: Overview, Transactions…). */
function TabbedScreen({ tabs, value, onValueChange, renderTab, ...shell }: TabbedScreenProps) {
  return (
    <ScreenShell {...shell}>
      <Tabs value={value} onValueChange={onValueChange}>
        <TabsList>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              <Text>{tab.label}</Text>
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={value}>{renderTab(value)}</TabsContent>
      </Tabs>
    </ScreenShell>
  );
}

export { TabbedScreen };
