import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';

export default function Onboarding() {
  const userName = useGameStore((state) => state.userName);
  const userImage = useGameStore((state) => state.userImage);
  const isStarted = useGameStore((state) => state.isStarted);
  const setUserName = useGameStore((state) => state.setUserName);
  const setUserImage = useGameStore((state) => state.setUserImage);
  const setIsStarted = useGameStore((state) => state.setIsStarted);

  if (isStarted) return null;

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setUserImage(dataUrl);
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!userName.trim()) return;
    setUserName(userName.trim());
    setIsStarted(true);
  };

  const displayName = userName.trim() || 'Developer';

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-20 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(30, 33, 30, 0.72)' }}
    >
      <form
        onSubmit={handleSubmit}
        className="mc-panel-grass w-full max-w-md p-6"
        style={{ color: palette.text }}
      >
        <div className="mb-5 text-center">
          <div
            className="mc-slot mx-auto mb-3 flex h-20 w-20 items-center justify-center overflow-hidden"
            style={{ borderColor: palette.grass }}
          >
            {userImage ? (
              <img
                src={userImage}
                alt="Profile preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="font-mono text-2xl font-bold" style={{ color: palette.grass }}>
                {displayName.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <p
            dir="ltr"
            className="mc-badge inline-block px-3 py-1 font-mono text-xs font-bold tracking-wide"
            style={{
              backgroundColor: palette.base,
              color: palette.sand,
            }}
          >
            Eng. {displayName}
          </p>
          <h1 className="mt-3 text-xl font-bold" style={{ color: palette.text }}>
            أهلاً بكِ في عالم بناء الجافا!
          </h1>
          <p className="mt-1 text-xs sm:text-sm" style={{ color: palette.subtext }}>
            اكتبي اسمك واختاري صورتك لبناء شخصيتك المكعبة داخل الاستوديو
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="engineer-name"
              className="mb-1.5 block text-sm font-bold"
              style={{ color: palette.text }}
            >
              الاسم
            </label>
            <input
              id="engineer-name"
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="اكتب اسمك هنا..."
              required
              className="mc-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="engineer-avatar"
              className="mb-1.5 block text-sm font-bold"
              style={{ color: palette.text }}
            >
              الصورة الشخصية (اختياري)
            </label>
            <label
              htmlFor="engineer-avatar"
              className="mc-slot flex cursor-pointer items-center justify-center px-4 py-3 text-sm font-semibold transition hover:brightness-110"
              style={{ color: palette.subtext }}
            >
              <span>{userImage ? 'تغيير الصورة المختارة' : 'اختر صورة من جهازك'}</span>
              <input
                id="engineer-avatar"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={!userName.trim()}
          className="mc-btn mc-btn-grass mt-6 w-full cursor-pointer px-5 py-3 text-sm"
        >
          دخول الاستوديو ▶
        </button>
      </form>
    </div>
  );
}
