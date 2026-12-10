import React from 'react';
import { colors } from '../styleTokens';
import Sheet from './Sheet';

interface PickerOption {
  value: string;
  sub?: string;
}

interface PickerSheetProps {
  open: boolean;
  title: string;
  options: PickerOption[];
  selected: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ stroke: colors.blue }} strokeWidth="2.4">
    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PickerSheet: React.FC<PickerSheetProps> = ({ open, title, options, selected, onSelect, onClose }) => {
  return (
    <Sheet open={open} onClose={onClose}>
      <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 12px 0', color: colors.label }}>{title}</h2>
      {options.map((opt) => {
        const isSel = selected === opt.value;
        return (
          <div
            key={opt.value}
            onClick={() => {
              onSelect(opt.value);
              onClose();
            }}
            style={{
              padding: '13px 4px',
              borderBottom: `1px solid ${colors.sep}`,
              fontSize: 16,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
              color: isSel ? colors.blue : colors.label,
              fontWeight: isSel ? 600 : 400,
            }}
          >
            <span>
              {opt.value}
              {opt.sub && <span style={{ color: colors.subLabel, fontWeight: 400, fontSize: 13 }}> · {opt.sub}</span>}
            </span>
            {isSel && <CheckIcon />}
          </div>
        );
      })}
    </Sheet>
  );
};

export default PickerSheet;
