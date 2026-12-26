import React, { useImperativeHandle, useRef, useState } from 'react';

import { Input } from '@/design-system/elements/fields/Input';
import { Surface } from '@/design-system/elements/layout/Surface';
import { Text } from '@/design-system/elements/content/Text';
import type { Intensity, IntensityHandle, SliderPosition } from '@/design-system/contracts';

import s from '@/design-system/molecules/selections/IntensitySlider/IntensitySlider.module.css';

type Props = {
  ref?: React.Ref<IntensityHandle>;
  label: string;
  labels: readonly string[];
  value?: Intensity;
  preview?: SliderPosition;
  onChange: (value?: Intensity) => void;
  onCancel: () => void;
};

const stops = [0, 1, 2, 3, 4, 5] as const;
const maxPosition = stops.length - 1;
const stepPercent = 100 / maxPosition;

function containsPoint(rect: DOMRect, x: number, y: number) {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

export function IntensitySlider({ ref, label, labels, value, preview, onChange, onCancel }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [tentative, setTentative] = useState<SliderPosition>();
  const position = preview ?? tentative ?? value ?? 4;

  function level(x: number) {
    const { left, width } = rail.current!.getBoundingClientRect();
    const step = Math.round(((x - left) / width) * maxPosition);
    return stops[Math.max(0, Math.min(maxPosition, step))];
  }

  useImperativeHandle(ref, () => ({
    at(x, y) {
      const rect = input.current!.getBoundingClientRect();

      if (containsPoint(rect, x, y)) return level(x);
    },

    focus: () => input.current?.focus({ preventScroll: true }),
  }));

  function commit(n: SliderPosition) {
    setTentative(undefined);
    onChange(n || undefined);
  }

  const cancel = () => {
    setTentative(undefined);
    onCancel();
  };

  const ticks = stops.map((i) => (
    <span
      key={i}
      className={s.tick}
      data-filled={i <= position}
      style={{ left: i * stepPercent + '%' }}
    />
  ));

  const changeLevel = (e: React.ChangeEvent<HTMLInputElement>) =>
    setTentative(stops[e.currentTarget.valueAsNumber]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      commit(position);
    } else if (e.key === 'Escape') {
      cancel();
    } else if (/^[0-5]$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey) {
      commit(stops[Number(e.key)]);
    }
  };

  const beginDrag = (e: React.PointerEvent<HTMLInputElement>) => {
    if (!e.isPrimary || e.button !== 0) return;

    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setTentative(level(e.clientX));
  };

  const moveDrag = (e: React.PointerEvent<HTMLInputElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) setTentative(level(e.clientX));
  };

  const endDrag = (e: React.PointerEvent<HTMLInputElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;

    const bounds = e.currentTarget.getBoundingClientRect();

    if (!containsPoint(bounds, e.clientX, e.clientY)) {
      cancel();
    } else {
      commit(level(e.clientX));
    }
  };

  return (
    <Surface className={s.panel}>
      <div className={s.track}>
        <Text tone="muted" aria-hidden>
          0
        </Text>
        <div className={s.rail} ref={rail} aria-hidden>
          <div className={s.fill} style={{ width: position * stepPercent + '%' }} />
          {ticks}
          <span className={s.thumb} style={{ left: position * stepPercent + '%' }}>
            {position}
          </span>
        </div>
        <Text tone="muted" aria-hidden>
          {maxPosition}
        </Text>
        <Input
          type="range"
          min={0}
          max={maxPosition}
          step={1}
          ref={input}
          className={s.input}
          value={position}
          aria-label={label}
          aria-valuetext={position + ' · ' + labels[position]}
          onChange={changeLevel}
          onKeyDown={handleKeyDown}
          onPointerDown={beginDrag}
          onPointerMove={moveDrag}
          onPointerCancel={cancel}
          onPointerUp={endDrag}
        />
      </div>
      <Text className={s.caption} aria-hidden>
        {labels[position]}
      </Text>
    </Surface>
  );
}
