import { Spinner } from '@/components/ui/spinner';

import { Demo } from '../preview-screen';

export function SpinnerDemo() {
  return (
    <>
      <Demo label="Sizes">
        <Spinner size="sm" />
        <Spinner size="lg" />
      </Demo>
      <Demo label="Colours (accent- prefix)">
        <Spinner colorClassName="accent-brand" />
        <Spinner colorClassName="accent-gain" />
        <Spinner colorClassName="accent-loss" />
        <Spinner colorClassName="accent-warning" />
      </Demo>
    </>
  );
}
