type MarqueeTitleProps = {
  title: string;
};

export function MarqueeTitle({ title }: MarqueeTitleProps) {
  return (
    <p className='my-4 text-center text-lg md:text-3xl bg-indigo-200 text-indigo-900 font-noto font-bold p-4 rounded'>
      {title}
    </p>
  );
}
