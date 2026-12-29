import { FINGER_NAMES, KEYBOARD_ROWS, findKeyForChar } from '../utils/bijoyMap';

interface VirtualKeyboardProps {
  activeChar: string;
  mode: 'en' | 'bijoy';
}

export function VirtualKeyboard({ activeChar, mode }: VirtualKeyboardProps) {
  const matched = findKeyForChar(activeChar, mode);

  return (
    <div className="w-full pt-5 border-t border-[#1F242B]">
      <div className="flex items-center justify-between text-xs text-[#8B929E] mb-3">
        <span>
          {mode === 'bijoy' ? 'Bijoy reference map' : 'QWERTY reference map'}
        </span>
        <span>
          {activeChar === ' '
            ? 'Next key: Space (Thumb)'
            : matched
            ? `Next key: ${matched.code.toUpperCase()} · ${FINGER_NAMES[matched.finger]}`
            : activeChar
            ? `Next character: ${activeChar}`
            : 'Ready'}
        </span>
      </div>
      <div className="flex flex-col items-center gap-1.5 overflow-x-auto pb-1">
        {KEYBOARD_ROWS.map((row, rIdx) => (
          <div
            key={rIdx}
            className="flex items-center gap-1.5"
            style={{ paddingLeft: rIdx === 1 ? '18px' : rIdx === 2 ? '36px' : '0' }}
          >
            {row.map((key) => {
              const isActive = matched?.code === key.code;
              const isHomeBump = key.code === 'f' || key.code === 'j';
              return (
                <div
                  key={key.code}
                  className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-md flex flex-col items-center justify-center border text-xs transition-colors ${
                    isActive
                      ? 'bg-[#E5A93C] text-[#111315] border-[#E5A93C] font-semibold'
                      : 'bg-[#171A1E] text-[#9AA2AF] border-[#252A32]'
                  }`}
                >
                  <span className={mode === 'bijoy' ? 'font-bengali text-sm leading-none' : 'font-mono uppercase text-[11px]'}>
                    {mode === 'bijoy' ? key.bijoy : key.en}
                  </span>
                  {mode === 'bijoy' && (
                    <span className={`text-[9px] font-mono leading-none mt-0.5 ${isActive ? 'text-[#111315]/75' : 'text-[#5D6470]'}`}>
                      {key.code.toUpperCase()}
                    </span>
                  )}
                  {isHomeBump && !isActive && (
                    <span className="absolute bottom-1 w-2.5 h-[1.5px] rounded-full bg-[#4F5662]" />
                  )}
                </div>
              );
            })}
          </div>
        ))}
        <div
          className={`w-48 h-8 rounded-md border flex items-center justify-center text-[11px] transition-colors mt-0.5 ${
            activeChar === ' '
              ? 'bg-[#E5A93C] text-[#111315] border-[#E5A93C] font-semibold'
              : 'bg-[#171A1E] text-[#6B7280] border-[#252A32]'
          }`}
        >
          Space
        </div>
      </div>
    </div>
  );
}
