import { Avatar } from '@/components/ui/avatar';

import { Demo } from '../preview-screen';

const SIZES = ['sm', 'md', 'lg'] as const;
const IMAGE = 'https://i.pravatar.cc/120?img=12';

export function AvatarDemo() {
  return (
    <>
      <Demo label="Initials fallback">
        {SIZES.map((s) => (
          <Avatar key={s} size={s} name="Nguyễn Văn An" />
        ))}
      </Demo>
      <Demo label="Image">
        {SIZES.map((s) => (
          <Avatar key={s} size={s} name="Trần Anh Phương" src={IMAGE} />
        ))}
      </Demo>
      <Demo label="Single name, empty name, broken image">
        <Avatar name="Phương" size="lg" />
        <Avatar name="" size="lg" />
        <Avatar name="Lê Minh" size="lg" src="https://invalid.example/none.png" />
      </Demo>
    </>
  );
}
