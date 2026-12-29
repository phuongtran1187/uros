import { useState } from 'react';

import { SpecScreen } from '@/catalog/spec-screen';
import examples from '@/catalog/generated/catalog-examples.json';
import { ToastStack, useToasts } from '@/components/patterns/toast';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';
import { ScreenFrame } from './frame';

type Status = 'loading' | 'error' | 'ready';

export function SpecScreenDemo() {
  const [status, setStatus] = useState<Status>('ready');
  const { toasts, show, dismiss } = useToasts();
  return (
    <>
      <Demo label="Status">
        <ToggleGroup
          type="single"
          value={status}
          onValueChange={(v) => v && setStatus(v as Status)}
        >
          {(['loading', 'error', 'ready'] as const).map((s) => (
            <ToggleGroupItem key={s} value={s} aria-label={s}>
              <Text>{s}</Text>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Demo>
      <Demo label="finance-overview in a SpecScreen; actions show a toast" className="flex-col">
        <ScreenFrame tall>
          <SpecScreen
            safeArea={false}
            status={status}
            spec={examples.valid['finance-overview']}
            title="Tài chính"
            dispatch={(action) =>
              show({ title: action.type, description: JSON.stringify(action), tone: 'info' })
            }
            errorTitle="Không tải được màn hình"
            errorBody="Máy chủ ở nhà không phản hồi."
            retryLabel="Thử lại"
            onRetry={() => setStatus('loading')}
            overlay={<ToastStack toasts={toasts} onDismiss={dismiss} dismissLabel="Đóng" />}
          />
        </ScreenFrame>
      </Demo>
    </>
  );
}
