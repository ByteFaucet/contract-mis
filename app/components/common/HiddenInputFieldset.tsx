export function HiddenInputFieldset({
  values,
}: {
  values: Record<string, string>;
}) {
  return (
    <>
      {Object.entries(values).map(([key, value]) => (
        <input key={key} name={key} value={value} type='hidden' />
      ))}
    </>
  );
}
