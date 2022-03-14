type MarqueeTitleProps = {
  title: string;
};

export function MarqueeTitle({ title }: MarqueeTitleProps) {
  return (
    <p className='text-center text-4xl bg-indigo-200 text-indigo-900 font-noto font-bold p-4 rounded'>
      {title}
    </p>
  );
}
