
export default function AccessibilityWrapper({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.ReactElement {
  return <div id="accessibilityWrapper" style={{ display: 'contents' }}>{children}</div>;
}
