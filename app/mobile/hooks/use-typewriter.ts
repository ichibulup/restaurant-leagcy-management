import { useEffect, useRef, useState } from 'react';

type Options = {
  typeSpeed?: number;
  deleteSpeed?: number;
  startDelay?: number;
  endDelay?: number;
};

type Phase = 'delayStart' | 'typing' | 'pauseAfterType' | 'deleting' | 'pauseAfterDelete';

export function useTypewriter(
  text: string,
  {
    typeSpeed = 50,
    deleteSpeed = 35,
    startDelay = 300,
    endDelay = 500,
  }: Options = {}
) {
  const [render, setRender] = useState('');
  const idx = useRef(0);
  const phase = useRef<Phase>('delayStart');
  const tickRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    idx.current = 0;
    phase.current = 'delayStart';
    setRender('');

    const clear = () => {
      if (tickRef.current) {
        clearTimeout(tickRef.current);
        tickRef.current = null;
      }
    };

    const schedule = (ms: number, fn: () => void) => {
      clear();
      tickRef.current = setTimeout(fn, ms);
    };

    const step = () => {
      const i = idx.current;

      if (phase.current === 'delayStart') {
        phase.current = 'typing';
        return schedule(startDelay, step);
      }

      if (phase.current === 'typing') {
        if (i < text.length) {
          idx.current = i + 1;
          setRender(text.slice(0, idx.current));
          return schedule(typeSpeed, step);
        } else {
          phase.current = 'pauseAfterType';
          return schedule(endDelay, step);
        }
      }

      if (phase.current === 'pauseAfterType') {
        phase.current = 'deleting';
        return schedule(deleteSpeed, step);
      }

      if (phase.current === 'deleting') {
        if (i > 0) {
          idx.current = i - 1;
          setRender(text.slice(0, idx.current));
          return schedule(deleteSpeed, step);
        } else {
          phase.current = 'pauseAfterDelete';
          return schedule(endDelay, step);
        }
      }

      if (phase.current === 'pauseAfterDelete') {
        phase.current = 'typing';
        return schedule(typeSpeed, step);
      }
    };

    step();
    return () => clear();
  }, [text, typeSpeed, deleteSpeed, startDelay, endDelay]);

  return render;
}



// import { useEffect, useRef, useState } from 'react';
//
// type Options = {
//   speed?: number;       // ms giữa mỗi ký tự
//   startDelay?: number;  // ms delay trước khi bắt đầu gõ
//   pause?: number;       // ms dừng sau khi gõ xong
//   loop?: boolean;       // có lặp lại hay không
// };
//
// export function useTypewriter(text: string, opts: Options = {}) {
//   const { speed = 60, startDelay = 300, pause = 1200, loop = true } = opts;
//   const [output, setOutput] = useState('');
//   const indexRef = useRef(0);
//   const phaseRef = useRef<'delay' | 'typing' | 'pause'>('delay');
//   const timerRef = useRef<NodeJS.Timeout | null>(null);
//
//   useEffect(() => {
//     // reset khi text đổi
//     setOutput('');
//     indexRef.current = 0;
//     phaseRef.current = 'delay';
//
//     const clear = () => {
//       if (timerRef.current) {
//         clearTimeout(timerRef.current);
//         timerRef.current = null;
//       }
//     };
//
//     const tick = () => {
//       clear();
//
//       if (phaseRef.current === 'delay') {
//         phaseRef.current = 'typing';
//         timerRef.current = setTimeout(tick, startDelay);
//         return;
//       }
//
//       if (phaseRef.current === 'typing') {
//         const i = indexRef.current;
//         if (i < text.length) {
//           setOutput(text.slice(0, i + 1));
//           indexRef.current = i + 1;
//           timerRef.current = setTimeout(tick, speed);
//         } else {
//           phaseRef.current = 'pause';
//           timerRef.current = setTimeout(tick, pause);
//         }
//         return;
//       }
//
//       if (phaseRef.current === 'pause') {
//         if (loop) {
//           // lặp lại từ đầu
//           setOutput('');
//           indexRef.current = 0;
//           phaseRef.current = 'typing';
//           timerRef.current = setTimeout(tick, speed);
//         }
//         // nếu không loop thì dừng hẳn
//       }
//     };
//
//     tick();
//     return () => clear();
//   }, [text, speed, startDelay, pause, loop]);
//
//   return output;
// }
