import { View } from 'react-native';

import { Image } from '@/components/ui/image';

import { Demo } from '../preview-screen';

const SRC = { uri: 'https://picsum.photos/400/300' };

export function ImageDemo() {
  return (
    <>
      <Demo label="Aspect 16 / 9, rounded" className="flex-col items-stretch">
        <Image source={SRC} alt="Ảnh phong cảnh" aspect={16 / 9} className="rounded-lg" />
      </Demo>
      <Demo label="Aspect 1 / 1, fixed width">
        <View className="w-24">
          <Image source={SRC} alt="Ảnh vuông" aspect={1} className="rounded-full" />
        </View>
      </Demo>
      <Demo label="Failed to load (placeholder fill)" className="flex-col items-stretch">
        <Image
          source={{ uri: 'https://invalid.example/none.png' }}
          alt="Ảnh lỗi"
          aspect={3}
          className="rounded-md"
        />
      </Demo>
    </>
  );
}
