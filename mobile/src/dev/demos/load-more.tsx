import { useState } from 'react';

import { LoadMore } from '@/components/patterns/load-more';

import { Demo } from '../preview-screen';

export function LoadMoreDemo() {
  const [loading, setLoading] = useState(false);
  const [pages, setPages] = useState(1);
  const hasMore = pages < 3;
  return (
    <>
      <Demo label={`Live (page ${pages} of 3)`} className="flex-col">
        <LoadMore
          hasMore={hasMore}
          loading={loading}
          label="Tải thêm"
          doneLabel="Đã hiện tất cả giao dịch"
          onPress={() => {
            setLoading(true);
            setTimeout(() => {
              setPages((p) => p + 1);
              setLoading(false);
            }, 800);
          }}
        />
      </Demo>
      <Demo label="Loading · done · done without label" className="flex-col">
        <LoadMore hasMore loading label="Đang tải" onPress={() => {}} />
        <LoadMore hasMore={false} label="Tải thêm" doneLabel="Hết rồi" onPress={() => {}} />
        <LoadMore hasMore={false} label="Tải thêm" onPress={() => {}} />
      </Demo>
    </>
  );
}
