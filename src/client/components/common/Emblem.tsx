// design-system
import { Image } from '@mantine/core';

// assets
import NepalEmblem from '../../../../public/assets/Emblem-Nepal.png';

export function Emblem() {
  return (
    <div className='bg-white p-2 rounded-xl'>
      <Image alt='Nepal Government Emblem' src={NepalEmblem} />
    </div>
  );
}
