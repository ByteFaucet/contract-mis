// components
import { ImageViewer } from './ImageViewer';

// assets
import NepalEmblem from '~/assets/Emblem-Nepal.png';

export function Emblem() {
  return (
    <div className='bg-white p-2 rounded-xl'>
      <ImageViewer
        width='100%'
        height='100%'
        alt='Nepal Government Emblem'
        src={NepalEmblem}
      />
    </div>
  );
}
