export function OrderQuestion({ items, order, validated, onMove }) {
  return (
    <div className="order-list" id="ol">
      {order.map((origIdx, pos) => {
        const statusClass = validated ? (origIdx === pos ? 'right' : 'wrong') : '';
        return (
          <div key={origIdx} className={`order-item ${statusClass}`}>
            <span className="pos">{pos + 1}</span>
            <span>
              {items[origIdx]}
              {validated && origIdx !== pos && (
                <span className="why" style={{ display: 'block', fontSize: '13.5px', color: 'var(--ink2)' }}>
                  Position attendue : {origIdx + 1}
                </span>
              )}
            </span>
            {!validated && (
              <span className="mv">
                <button type="button" aria-label="Monter" disabled={pos === 0} onClick={() => onMove(pos, -1)}>↑</button>
                <button type="button" aria-label="Descendre" disabled={pos === order.length - 1} onClick={() => onMove(pos, 1)}>↓</button>
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
