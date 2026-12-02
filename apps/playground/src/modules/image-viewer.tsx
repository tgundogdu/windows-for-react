/** Opened with `aspectRatio: 16 / 9`: the content area keeps the ratio while resizing. */
export const ImageViewer = () => (
  <div className="relative size-full overflow-hidden bg-[linear-gradient(135deg,#0ea5e9,#6366f1_45%,#ec4899)]">
    <div className="absolute inset-0 flex items-center justify-center">
      <span className="rounded-md bg-black/30 px-2 py-1 font-mono text-xs text-white">16 : 9</span>
    </div>
  </div>
);
