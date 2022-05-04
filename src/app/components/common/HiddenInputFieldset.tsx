export function HiddenInputFieldset({
  values,
}: {
  values: PartialRecord<string, string>;
}) {
  return (
    <>
      {Object.entries(values)
        .filter(([key, value]) => value !== null || value !== undefined)
        .map(([key, value]) => (
          <input key={key} name={key} value={value} type='hidden' />
        ))}
    </>
  );
}
