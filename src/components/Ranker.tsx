export function Ranker(props: { options: string[]; order: number[]; onOrder: (order: number[]) => void }) {
  const { options, order, onOrder } = props;
  const unranked = options.map((_, index) => index).filter((index) => !order.includes(index));
  const tap = (index: number) => {
    let next: number[];
    if (order.includes(index)) next = order.filter((item) => item !== index);
    else {
      next = [...order, index];
      if (next.length === options.length - 1) {
        next = [...next, ...options.map((_, option) => option).filter((option) => !next.includes(option))];
      }
    }
    onOrder(next);
  };
  const move = (from: number, direction: number) => {
    const to = from + direction;
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    const a = next[from];
    const b = next[to];
    if (a === undefined || b === undefined) return;
    next[from] = b;
    next[to] = a;
    onOrder(next);
  };
  return (
    <div className="stack">
      {order.map((optionIndex, rank) => {
        const text = options[optionIndex];
        if (!text) return null;
        return (
          <div className="rank" key={text}>
            <button type="button" className="option picked" aria-label={`Rank ${rank + 1}: ${text}. Tap to undo.`} onClick={() => tap(optionIndex)}>
              <span className="badge">{rank + 1}</span>
              <span>{text}</span>
            </button>
            <div className="nudge">
              <button type="button" className="icon-btn" aria-label={`Move ${text} up`} disabled={rank === 0} onClick={() => move(rank, -1)}>↑</button>
              <button type="button" className="icon-btn" aria-label={`Move ${text} down`} disabled={rank >= order.length - 1} onClick={() => move(rank, 1)}>↓</button>
            </div>
          </div>
        );
      })}
      {unranked.map((index) => {
        const text = options[index];
        if (!text) return null;
        return (
          <div className="rank" key={text}>
            <button type="button" className="option" aria-label={`Rank ${order.length + 1}: ${text}`} onClick={() => tap(index)}>
              <span className="badge">{order.length + 1}?</span>
              <span>{text}</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
