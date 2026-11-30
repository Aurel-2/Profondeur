export function AssocQuestion({ pairs, rightOrder, pairMap, activePick, validated, onPickLeft, onPickRight }) {
  return (
    <>
      <div className="assoc">
        <div className="col" id="aL">
          {pairs.map((pair, leftIdx) => {
            const paired = pairMap[leftIdx] !== undefined;
            const statusClass = validated ? (pairMap[leftIdx] === leftIdx ? 'right' : 'wrong') : '';
            return (
              <button
                key={leftIdx}
                type="button"
                className={`as-item ${activePick === leftIdx ? 'sel' : ''} ${paired ? 'paired' : ''} ${statusClass}`}
                disabled={validated}
                onClick={() => onPickLeft(leftIdx)}
              >
                <span className="tag">{'ABCDEFG'[leftIdx]}</span>
                <span>{pair[0]}</span>
              </button>
            );
          })}
        </div>
        <div className="col" id="aR">
          {rightOrder.map(rightIdx => {
            const ownerKey = Object.keys(pairMap).find(l => pairMap[l] === rightIdx);
            const leftIdx = ownerKey !== undefined ? +ownerKey : undefined;
            const statusClass = validated ? (leftIdx === rightIdx ? 'right' : 'wrong') : '';
            return (
              <button
                key={rightIdx}
                type="button"
                className={`as-item ${leftIdx !== undefined ? 'paired' : ''} ${statusClass}`}
                disabled={validated}
                onClick={() => onPickRight(rightIdx)}
              >
                <span className="tag">{leftIdx !== undefined ? 'ABCDEFG'[leftIdx] : ''}</span>
                <span>
                  {pairs[rightIdx][1]}
                  {validated && leftIdx !== rightIdx && (
                    <span className="why" style={{ display: 'block', fontSize: '13px', color: 'var(--ink2)' }}>
                      Va avec {'ABCDEFG'[rightIdx]} : {pairs[rightIdx][0]}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="small muted" style={{ marginTop: '10px' }}>
        Sélectionnez un élément à gauche puis son correspondant à droite.
      </p>
    </>
  );
}
