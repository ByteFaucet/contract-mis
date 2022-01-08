type AppHeaderProps = {
  title: string;
};

export function AppHeader({ title }: AppHeaderProps) {
  return (
    <section className='mb-12 border-b border-gray-200 font-semibold uppercase tracking-wide'>
      <h1>{title}</h1>
    </section>
  );
}
