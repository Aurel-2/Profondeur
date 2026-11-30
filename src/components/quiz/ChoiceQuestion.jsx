import { MathText } from '../MathText.jsx';

export function ChoiceQuestion({ question, order, options, selected, validated, onToggle }) {
  return (
    <div className="opts" role={question.type === 'multi' ? 'group' : 'radiogroup'}>
      {order.map((optIdx, pos) => {
        const opt = options[optIdx];
        const picked = selected.has(optIdx);
        const good = opt[1];
        let className = 'opt';
        if (validated) {
          if (good) className += ' right';
          else if (picked) className += ' wrong';
          if (good && !picked) className += ' missed';
        }

        let prefix = '';
        if (validated) {
          if (good) {
            prefix = picked ? 'Correct. ' : (question.type === 'multi' ? 'À cocher aussi. ' : 'Bonne réponse. ');
          } else if (picked) {
            prefix = 'Incorrect. ';
          }
        }

        return (
          <button
            key={optIdx}
            type="button"
            className={className}
            disabled={validated}
            aria-pressed={picked}
            onClick={() => onToggle(optIdx)}
          >
            <span className="k">{'ABCDEF'[pos]}</span>
            <span>
              <MathText text={opt[0]} />
              {validated && (opt[2] || prefix) && (
                <span className="why">{prefix}{opt[2] || ''}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
