import { useContext } from 'react';
import { Dices, RotateCcw } from 'lucide-react';
import CustomizeActionsContext from './CustomizeContext';

const Customize = ({ children }) => {
  const actions = useContext(CustomizeActionsContext);

  return (
    <div className="customize-frame">
      <div className="customize-heading">
        <h2>Customize</h2>
        <div className="customize-heading-actions">
          {actions?.randomize && (
            <button
              type="button"
              className="customize-heading-action"
              onClick={actions.randomize}
              title="Randomize numeric, boolean and colour props"
            >
              <Dices size={14} aria-hidden="true" />
              <span>Randomize</span>
            </button>
          )}
          {actions?.reset && (
            <button
              type="button"
              className={`customize-heading-action customize-reset-action${actions.canReset ? ' is-visible' : ''}`}
              onClick={actions.reset}
              disabled={!actions.canReset}
              aria-hidden={!actions.canReset}
              tabIndex={actions.canReset ? 0 : -1}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div className="preview-options">{children}</div>
    </div>
  );
};

export default Customize;
