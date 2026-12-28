import { Plus, Settings, Trash2 } from 'lucide-react-native';

import { IconButton } from '@/components/ui/icon-button';

import { Demo } from '../preview-screen';

export function IconButtonDemo() {
  return (
    <>
      <Demo label="Variants">
        <IconButton icon={Plus} variant="primary" accessibilityLabel="Add transaction" />
        <IconButton icon={Plus} variant="secondary" accessibilityLabel="Add transaction" />
        <IconButton icon={Settings} variant="outline" accessibilityLabel="Open settings" />
        <IconButton icon={Settings} accessibilityLabel="Open settings" />
        <IconButton icon={Trash2} variant="destructive" accessibilityLabel="Delete" />
      </Demo>
      <Demo label="Disabled">
        <IconButton icon={Plus} variant="secondary" disabled accessibilityLabel="Add transaction" />
      </Demo>
    </>
  );
}
