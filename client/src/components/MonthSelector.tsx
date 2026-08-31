interface Props {
  year: number;
  month: number;
  onChange: (year: number, month: number) => void;
}

export function MonthSelector({ year, month, onChange }: Props) {
  const shift = (delta: number) => {
    const d = new Date(year, month - 1 + delta, 1);
    onChange(d.getFullYear(), d.getMonth() + 1);
  };

  return (
    <div className="month-selector">
      <button type="button" onClick={() => shift(-1)} aria-label="이전 달">
        ‹
      </button>
      <span className="month-selector__label">
        {year}년 {month}월
      </span>
      <button type="button" onClick={() => shift(1)} aria-label="다음 달">
        ›
      </button>
    </div>
  );
}
