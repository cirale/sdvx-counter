import Vol from './components/Vol';
import Button from './components/Button';
import { ButtonCounter, TotalCounter } from './components/Counter';
import useGamepad from './hooks/useGamepad';
import { BT_BUTTONS, FX_BUTTONS } from './constants';

function SDVX() {
  const { pressed, counts, total, axes } = useGamepad();

  const renderButtons = (buttons) =>
    buttons.map((b) => <Button key={b.key} pressed={pressed[b.key]} type={b.type} />);

  const renderCounters = (buttons) =>
    buttons.map((b) => <ButtonCounter key={b.key} count={counts[b.key]} type={b.type} />);

  return (
    <>
      <div className="row-vol row">
        <Vol axes={axes.VOL_L} side="L" />
        <Vol axes={axes.VOL_R} side="R" />
      </div>
      <div className="row-bt row">{renderButtons(BT_BUTTONS)}</div>
      <div className="row-fx row">{renderButtons(FX_BUTTONS)}</div>
      <div className="row-count-total row">
        <TotalCounter label="Total" count={total} />
      </div>
      <div className="row-count-bt row">{renderCounters(BT_BUTTONS)}</div>
      <div className="row-count-fx row">{renderCounters(FX_BUTTONS)}</div>
    </>
  );
}

export default SDVX;
