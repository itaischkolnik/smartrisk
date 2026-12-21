'use client';

import React from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

interface Props {
  shown: boolean;
  onToggle: () => void;
  side?: 'left' | 'right';
}

/** Eye button placed inside a `relative` wrapper next to a password input. */
export default function PasswordToggle({ shown, onToggle, side = 'left' }: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      tabIndex={-1}
      aria-label={shown ? 'הסתר סיסמה' : 'הצג סיסמה'}
      className={`absolute inset-y-0 ${side === 'left' ? 'left-0 pl-3' : 'right-0 pr-3'} z-20 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none`}
    >
      {shown ? <FiEyeOff className="h-5 w-5" /> : <FiEye className="h-5 w-5" />}
    </button>
  );
}
