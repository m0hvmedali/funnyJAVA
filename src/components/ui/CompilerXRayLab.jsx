import { useState } from 'react';
import { palette } from '../../theme/palette';
import { playKeyHit, playWordComplete } from '../../utils/soundEngine';

export default function CompilerXRayLab({ onComplete }) {
  const [isXRay, setIsXRay] = useState(false);
  const [hasUsedXRay, setHasUsedXRay] = useState(false);

  const handleToggle = () => {
    const next = !isXRay;
    setIsXRay(next);
    if (!hasUsedXRay) {
      setHasUsedXRay(true);
      playWordComplete();
    } else {
      playKeyHit(2);
    }
  };

  const commentStyle = {
    opacity: isXRay ? 0.16 : 1,
    textDecoration: isXRay ? 'line-through' : 'none',
    filter: isXRay ? 'blur(1px)' : 'none',
    color: palette.subtext,
    transition: 'all 350ms ease',
  };

  return (
    <div dir="rtl" className="flex h-full min-h-0 min-w-0 flex-col p-4 sm:p-5">
      {/* Scrollable Content */}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
        {/* Header + X-Ray Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold sm:text-lg" style={{ color: palette.text }}>
              معمل نظارة المترجم (javac X-Ray)
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: palette.subtext }}>
              اضغطي على نظارة المترجم عشان تشوفي إزاي الكمبيوتر بيتجاهل // و /* ... */!
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggle}
            className={`mc-btn cursor-pointer px-4 py-2 text-xs ${
              isXRay ? 'mc-btn-water' : 'mc-btn-gold'
            }`}
          >
            {isXRay ? '🤖 نظارة المترجم (javac X-Ray)' : '👀 رؤية البشر'}
          </button>
        </div>

        {/* Constant Bytecode & Speed Proof Bar */}
        <div className="mc-panel flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 text-xs">
          <span style={{ color: palette.sky }}>
            الأنواع: // سطر واحد &nbsp;|&nbsp; /* ... */ أكتر من سطر
          </span>
          <span className="font-mono font-bold" style={{ color: palette.grass }}>
            Speed: 100% (ثابت دائماً!)
          </span>
        </div>

        {/* Interactive Code View */}
        <div
          dir="ltr"
          className="mc-slot space-y-1.5 overflow-x-auto p-4 font-mono text-xs leading-relaxed sm:text-sm"
          style={{
            borderColor: isXRay ? palette.water : palette.crust,
          }}
        >
          <div style={{ color: palette.mauve }}>
            public class <span style={{ color: palette.blue }}>CommentsDemo</span> {'{'}
          </div>
          <div className="pl-4" style={{ color: palette.mauve }}>
            public static void <span style={{ color: palette.blue }}>main</span>(String[] args) {'{'}
          </div>

          {/* Single-Line Comment */}
          <div className="pl-8" style={commentStyle}>
            // ملاحظة لسطر واحد: المترجم مش بيشوفها
          </div>

          <div className="pl-8" style={{ color: palette.text }}>
            System.out.println(<span style={{ color: palette.green }}>"Step 1"</span>);
          </div>

          {/* Multi-Line Comment */}
          <div className="pl-8" style={commentStyle}>
            {'/* System.out.println("Hidden 1");\n   System.out.println("Hidden 2"); */'}
          </div>

          {/* URL String Literal (Smart Moment) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pl-8">
            <span style={{ color: palette.text }}>
              System.out.println(
              <span style={{ color: palette.green }}>"http://hanacafe.com"</span>);
            </span>
            {isXRay && (
              <span
                dir="rtl"
                className="mc-badge px-2.5 py-0.5 font-sans text-[11px] font-bold"
                style={{
                  backgroundColor: `${palette.green}22`,
                  borderColor: palette.green,
                  color: palette.green,
                }}
              >
                نص عادي جوه "" مش تعليق!
              </span>
            )}
          </div>

          <div className="pl-4" style={{ color: palette.yellow }}>
            {'}'}
          </div>
          <div style={{ color: palette.yellow }}>{'}'}</div>
        </div>

        {/* Console Output */}
        <div
          dir="ltr"
          className="mc-slot p-3 font-mono text-xs"
          style={{
            color: palette.green,
          }}
        >
          <div className="mb-1 text-[11px] font-bold" style={{ color: palette.subtext }}>
            Console Output:
          </div>
          <pre className="whitespace-pre-wrap">{'Step 1\nhttp://hanacafe.com'}</pre>
        </div>
      </div>

      {/* Sticky Footer — Always Visible */}
      <div
        className="mt-auto flex shrink-0 items-center justify-end border-t pt-3"
        style={{ borderColor: palette.surface1 }}
      >
        <button
          type="button"
          disabled={!hasUsedXRay}
          onClick={onComplete}
          className="mc-btn mc-btn-grass w-full cursor-pointer px-5 py-2.5 text-xs sm:w-auto sm:text-sm"
        >
          {hasUsedXRay
            ? 'الانتقال للتحدي العملي ←'
            : 'اضغطي على زرار نظارة المترجم فوق عشان تشوفي السحر وتكمّلي'}
        </button>
      </div>
    </div>
  );
}
