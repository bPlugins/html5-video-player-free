/**
 * Shown when the Video Source says YouTube or Vimeo but the link is not one. The embed would stay an empty black box,
 * so say why. Site editors (the admin bar is showing) get the cause and the fix; visitors get a neutral line.
 */
interface SourceMismatchNoticeProps {
  expected: 'youtube' | 'vimeo';
}

const SourceMismatchNotice = ({ expected }: SourceMismatchNoticeProps) => {
  const name = expected === 'youtube' ? 'YouTube' : 'Vimeo';
  const isEditor = typeof document !== 'undefined' && (document.body.classList.contains('admin-bar') || document.body.classList.contains('block-editor-page'));

  return (
    <div
      className="h5vp-source-notice"
      role="status"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 5,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        padding: 16,
        boxSizing: 'border-box',
        textAlign: 'center',
        color: '#fff',
        background: 'rgba(0,0,0,.92)',
        font: "14px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",
      }}
    >
      <strong style={{ fontSize: 15, fontWeight: 600 }}>{isEditor ? `The video source is set to ${name}` : "This video can't be played right now."}</strong>
      {isEditor && (
        <span style={{ maxWidth: 520, opacity: 0.85 }}>
          {`The link is not a ${name} URL or ID, so nothing can play. Change the Video Source to match the link, or paste a ${name} link.`}
        </span>
      )}
    </div>
  );
};

export default SourceMismatchNotice;
