export function Html({ children, lang }) {
  return (
    <html lang={lang}>
      <body>{children}</body>
    </html>
  );
}
