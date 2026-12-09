import Vol from './components/Vol';
import Button from './components/Button';
import TotalCounter from './components/Counter';
import ThemeSwitcher from './components/ThemeSwitcher';
import useGamepad from './hooks/useGamepad';
import useTheme from './hooks/useTheme';
import { BUTTONS } from './constants';

function SDVX() {
  const { pressed, counts, total, axes } = useGamepad();
  const [theme, setTheme] = useTheme();

  return (
    <>
      <div className="panel">
        <div className="panel-top">
          <Vol axes={axes.VOL_L} side="L" label="VOL-L" />
          <TotalCounter count={total} />
          <Vol axes={axes.VOL_R} side="R" label="VOL-R" />
        </div>
        {/* BT は 1 行目に 4 つ、FX は 2 行目で BT 2 つ分の幅の中央に並ぶ */}
        <div className="keys">
          {BUTTONS.map((b) => (
            <Button
              key={b.key}
              type={b.type}
              label={b.label}
              pressed={pressed[b.key]}
              count={counts[b.key]}
            />
          ))}
        </div>
      </div>
      <ThemeSwitcher theme={theme} onChange={setTheme} />
    </>
  );
}

export default SDVX;
