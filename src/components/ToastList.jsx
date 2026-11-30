import { useApp } from '../context/AppContext.jsx';
import { Icon } from './Icon.jsx';

export function ToastList() {
  const { toasts } = useApp();

  return (
    <div className="toasts" aria-live="polite">
      {toasts.map(item => (
        <div key={item.id} className="toast">
          {item.icon && <Icon name={item.icon} size={15} />}
          <span>{item.text}</span>
        </div>
      ))}
    </div>
  );
}
