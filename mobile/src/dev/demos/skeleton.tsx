import { View } from 'react-native';

import { Skeleton } from '@/components/ui/skeleton';

import { Demo } from '../preview-screen';

export function SkeletonDemo() {
  return (
    <>
      <Demo label="Shapes">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="size-10 rounded-full" />
        <Skeleton className="h-10 w-24 rounded-lg" />
      </Demo>
      <Demo label="List row loading" className="flex-col items-stretch">
        {[0, 1, 2].map((i) => (
          <View key={i} className="flex-row items-center gap-3">
            <Skeleton className="size-10 rounded-full" />
            <View className="flex-1 gap-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </View>
          </View>
        ))}
      </Demo>
    </>
  );
}
