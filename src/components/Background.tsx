// Page background: a still, faint dot grid behind everything.
// Reuses the `.dotted` style from index.css (dot color follows the theme),
// with wider spacing and no tint so the page keeps its own background color.

export function Background() {
  return (
    <div
      aria-hidden="true"
      className="dotted pointer-events-none fixed inset-0 -z-10"
      style={{ backgroundColor: 'transparent', backgroundSize: '28px 28px' }}
    />
  );
}
