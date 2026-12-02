const MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const SALES = [42, 55, 48, 61, 72, 68, 80, 77, 64, 70, 88, 95];

/** Plain SVG with a viewBox: scales with the window without measuring anything. */
export const SalesChart = () => {
  const max = Math.max(...SALES);
  return (
    <div className="flex h-full flex-col p-4">
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-sm font-medium">Aylık satış (bin ₺)</span>
        <span className="text-xs text-muted-foreground">Toplam {SALES.reduce((sum, value) => sum + value, 0)}</span>
      </div>
      <svg viewBox="0 0 360 200" preserveAspectRatio="none" className="min-h-0 w-full flex-1">
        {SALES.map((value, index) => {
          const height = (value / max) * 170;
          return (
            <g key={MONTHS[index]}>
              <rect x={index * 30 + 5} y={180 - height} width={20} height={height} rx={3} className="fill-primary/80" />
              <text x={index * 30 + 15} y={196} textAnchor="middle" className="fill-muted-foreground text-[9px]">
                {MONTHS[index]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
