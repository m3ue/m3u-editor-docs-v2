import React, { useEffect, useId, useState } from 'react';
import styles from './styles.module.css';

/**
 * The editor's sign-in and dashboard artwork (resources/js/components/signal-flow.tsx in
 * m3u-editor), drawn for the site's dark heroes: sources come in on the left, run into the core
 * along traces, where a cell lifts as each lands, and leave on the right in the brand's colors,
 * over a field of dots on the floor's grid, drifting along one of its axes. Still for reduced motion.
 *
 * A floor point is `[u, v]`, with `u = x - y` across the screen and `v = x + y` down it, so a level
 * trace keeps its `v`.
 */

/**
 * Five feeds a side, as the editor's sign-in panel has them: a port nearer the core's top or bottom
 * corner takes the longer leg, so no trace crosses another.
 */
const FEEDS = [
  { input: -30, inRun: -9, port: [-0.5, -3.5], cell: [-1.5, -1.5], output: 31, outRun: 8.5, exit: [1.5, 2.5] },
  { input: -24, inRun: -6.5, port: [-1.5, -2.5], cell: [0.5, -0.5], output: 26, outRun: -7.5, exit: [0.5, -3.5] },
  { input: -33, inRun: -3.5, port: [-2.5, -1.5], cell: [-0.5, 1.5], output: 34, outRun: 3, exit: [3.5, 0.5] },
  { input: -27, inRun: 2.5, port: [-3.5, 0.5], cell: [1.5, 0.5], output: 28, outRun: -3.5, exit: [2.5, -1.5] },
  { input: -31, inRun: 6, port: [-1.5, 2.5], cell: [-0.5, -0.5], output: 32, outRun: 5.5, exit: [2.5, 1.5] },
];

const BRAND = ['#f43f5e', '#b3509f', '#6366f1'];
const TV_REDS = ['#fda4af', '#ff4d6d', '#fb2c36'];

/**
 * Each is drawn at its own size in pixels, centered on the hero and anchored to its bottom, so the
 * core keeps its place beside the hero's artwork whatever the window's width, and the sources run
 * in under the copy.
 */
const LAYOUTS = {
  // The core beside the dashboard screenshot's lower corner
  home: {
    view: { width: 1920, height: 820 },
    unit: 24,
    center: { x: 930, y: 615 },
    colors: BRAND,
    cycle: 6,
    streak: 56,
    reach: 620,
    feeds: FEEDS,
  },
  // Below the device stack's tablet, in the M3U TV logo's reds
  tv: {
    view: { width: 1920, height: 820 },
    unit: 24,
    center: { x: 870, y: 705 },
    colors: TV_REDS,
    cycle: 6,
    streak: 56,
    reach: 620,
    feeds: FEEDS,
  },
  // The shorter platform heroes: smaller and lower, between the buttons and the card
  tvCompact: {
    view: { width: 1920, height: 820 },
    unit: 18,
    center: { x: 925, y: 745 },
    colors: TV_REDS,
    cycle: 6,
    streak: 44,
    reach: 480,
    feeds: FEEDS,
  },
};

const TILE = { half: 0.7, depth: 0.35 };
const CORE = { half: 2, depth: 0.5 };
/** The share of a cycle a pulse spends crossing its trace. */
const CROSSING = 0.4;
const COS30 = Math.cos(Math.PI / 6);

function draw(layout) {
  const { unit, center } = layout;
  const point = ([u, v], z = 0) => [center.x + u * COS30 * unit, center.y + v * 0.5 * unit - z * unit];
  const at = (floor, z = 0) =>
    point(floor, z)
      .map((value) => value.toFixed(1))
      .join(',');

  /** A square slab's faces: its top, and the two sides that face the viewer. */
  const slab = ([u, v], half, depth, top = 0) => {
    const span = half * 2;
    const left = [u - span, v];
    const right = [u + span, v];
    const near = [u, v + span];
    const far = [u, v - span];
    const bottom = top - depth;
    return {
      top: [at(far, top), at(right, top), at(near, top), at(left, top)].join(' '),
      leftSide: [at(left, top), at(near, top), at(near, bottom), at(left, bottom)].join(' '),
      rightSide: [at(near, top), at(right, top), at(right, bottom), at(near, bottom)].join(' '),
    };
  };

  const route = (floors) => {
    const points = floors.map((floor) => point(floor));
    const length = points.slice(1).reduce((total, [x, y], index) => total + Math.hypot(x - points[index][0], y - points[index][1]), 0);
    return { path: floors.map((floor, index) => `${index === 0 ? 'M' : 'L'}${at(floor)}`).join(' '), length };
  };

  const stagger = layout.cycle / layout.feeds.length;
  const feeds = layout.feeds.map((feed, index) => {
    const [portU, portV] = feed.port;
    const [exitU, exitV] = feed.exit;
    const inLeg = Math.abs(feed.inRun - portV);
    const outLeg = Math.abs(feed.outRun - exitV);
    const [cellX, cellY] = feed.cell;
    return {
      input: [feed.input, feed.inRun],
      output: [feed.output, feed.outRun],
      cell: [cellX - cellY, cellX + cellY],
      into: route([
        [feed.input + TILE.half * 2, feed.inRun],
        [portU - inLeg, feed.inRun],
        [portU, portV],
      ]),
      out: route([
        [exitU, exitV],
        [exitU + outLeg, feed.outRun],
        [feed.output - TILE.half * 2, feed.outRun],
      ]),
      begin: index * stagger,
      leaves: index * stagger + layout.cycle * 0.55,
    };
  });

  return { slab, feeds };
}

const DRAWINGS = Object.fromEntries(Object.entries(LAYOUTS).map(([name, layout]) => [name, draw(layout)]));

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

function Streak({ trace, begin, layout, gradient }) {
  const { path, length } = trace;
  const { streak, cycle } = layout;
  return (
    <path
      d={path}
      fill="none"
      stroke={`url(#${gradient})`}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeDasharray={`${streak} ${length + streak}`}
      strokeDashoffset={streak}
    >
      <animate
        attributeName="stroke-dashoffset"
        values={`${streak};${-length};${-length}`}
        keyTimes={`0;${CROSSING};1`}
        dur={`${cycle}s`}
        begin={`${begin}s`}
        repeatCount="indefinite"
      />
    </path>
  );
}

function Flash({ points, begin, at: share, cycle, gradient }) {
  const peak = Math.min(share + 0.04, 0.98);
  const fade = Math.min(share + 0.16, 0.99);
  return (
    <polygon points={points} fill={`url(#${gradient})`} opacity={0}>
      <animate
        attributeName="opacity"
        values="0;0;0.6;0;0"
        keyTimes={`0;${share};${peak};${fade};1`}
        dur={`${cycle}s`}
        begin={`${begin}s`}
        repeatCount="indefinite"
      />
    </polygon>
  );
}

/** A slab in the brand's colors: gradient sides (the left one shaded) and a dark top. */
function BrandSlab({ faces, gradient }) {
  return (
    <>
      <polygon points={faces.leftSide} fill={`url(#${gradient})`} className={styles.edge} />
      <polygon points={faces.leftSide} className={styles.shade} />
      <polygon points={faces.rightSide} fill={`url(#${gradient})`} className={styles.edge} />
      <polygon points={faces.top} className={`${styles.top} ${styles.edge}`} />
    </>
  );
}

export default function SignalFlow({ variant = 'home', className }) {
  const id = useId().replace(/:/g, '');
  const brand = `${id}-brand`;
  const floor = `${id}-floor`;
  const fade = `${id}-fade`;
  const still = useReducedMotion();
  const layout = LAYOUTS[variant];
  const { slab, feeds } = DRAWINGS[variant];
  const { unit, center, cycle, view } = layout;

  const core = slab([0, 0], CORE.half, CORE.depth);
  const across = CORE.half * 2 * COS30 * unit;
  const down = CORE.half * 2 * 0.5 * unit;
  const ring = `0,${-down} ${across},0 0,${down} ${-across},0`;
  const cells = [-1.5, -0.5, 0.5, 1.5].flatMap((x) => [-1.5, -0.5, 0.5, 1.5].map((y) => [x - y, x + y]));
  const dash = `${unit / 5.5} ${unit / 5.5}`;
  const rise = unit * 0.36;

  // A dot at each corner of the floor's grid (one floor unit a cell), lined up with the core's cells.
  // The pattern's corners each draw a quarter, which its neighbors complete.
  const cellWidth = 2 * COS30 * unit;
  const cellHeight = unit;
  const patternX = (center.x - cellWidth / 2).toFixed(1);
  const patternY = (center.y - cellHeight / 2).toFixed(1);

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${view.width} ${view.height}`}
      width={view.width}
      height={view.height}
      className={`${styles.art} ${className ?? ''}`}
    >
      <defs>
        <linearGradient id={brand} gradientUnits="userSpaceOnUse" x1={center.x - layout.reach} y1="0" x2={center.x + layout.reach} y2="0">
          {layout.colors.map((color, index) => (
            <stop key={color} offset={index / (layout.colors.length - 1)} stopColor={color} />
          ))}
        </linearGradient>
        <pattern id={floor} patternUnits="userSpaceOnUse" x={patternX} y={patternY} width={cellWidth} height={cellHeight}>
          {[
            [0, 0],
            [cellWidth, 0],
            [0, cellHeight],
            [cellWidth, cellHeight],
            [cellWidth / 2, cellHeight / 2],
          ].map(([x, y]) => (
            <circle key={`${x},${y}`} cx={x} cy={y} r={1.3} className={styles.floorDot} />
          ))}
          {!still && (
            <animateTransform
              attributeName="patternTransform"
              type="translate"
              values={`0,0;${(cellWidth / 2).toFixed(2)},${(cellHeight / 2).toFixed(2)}`}
              dur="14s"
              repeatCount="indefinite"
            />
          )}
        </pattern>
        <radialGradient id={`${fade}-g`} cx={center.x} cy={center.y} r={view.width * 0.6} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.1" />
        </radialGradient>
        <mask id={fade}>
          <rect width={view.width} height={view.height} fill={`url(#${fade}-g)`} />
        </mask>
        {/* The dots only pool around the core, gone well before the copy and the edges */}
        <radialGradient id={`${floor}-g`} cx={center.x} cy={center.y} r={view.width * 0.3} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${floor}-fade`}>
          <rect width={view.width} height={view.height} fill={`url(#${floor}-g)`} />
        </mask>
      </defs>

      <rect width={view.width} height={view.height} fill={`url(#${floor})`} mask={`url(#${floor}-fade)`} />

      <g strokeLinejoin="round" mask={`url(#${fade})`}>
        {feeds.map((feed, index) => (
          <g key={index} fill="none" className={styles.trace}>
            <path d={feed.into.path} />
            <path d={feed.out.path} />
          </g>
        ))}

        <BrandSlab faces={core} gradient={brand} />
        {cells.map((cell, index) => (
          <polygon key={index} points={slab(cell, 0.4, 0).top} fill="none" strokeDasharray={dash} className={styles.cell} />
        ))}
        {!still && (
          <g transform={`translate(${center.x},${center.y})`}>
            <polygon points={ring} fill="none" stroke={`url(#${brand})`} strokeWidth={1.2}>
              <animateTransform attributeName="transform" type="scale" values="1;1.8" dur={`${cycle / 2}s`} repeatCount="indefinite" />
              <animate attributeName="stroke-opacity" values="0.7;0" dur={`${cycle / 2}s`} repeatCount="indefinite" />
            </polygon>
          </g>
        )}

        {!still &&
          feeds.map((feed, index) => {
            const lifted = slab(feed.cell, 0.4, 0.3, 0.3);
            const timing = { dur: `${cycle}s`, begin: `${feed.begin}s`, repeatCount: 'indefinite' };
            const keyTimes = `0;${CROSSING - 0.02};${CROSSING + 0.04};0.72;0.8;1`;
            return (
              <g key={index}>
                <Streak trace={feed.into} begin={feed.begin} layout={layout} gradient={brand} />
                <Streak trace={feed.out} begin={feed.leaves} layout={layout} gradient={brand} />
                <g opacity={0}>
                  <animate attributeName="opacity" {...timing} values="0;0;1;1;0;0" keyTimes={keyTimes} />
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    {...timing}
                    values={`0,${rise};0,${rise};0,0;0,0;0,${rise};0,${rise}`}
                    keyTimes={keyTimes}
                  />
                  <BrandSlab faces={lifted} gradient={brand} />
                </g>
              </g>
            );
          })}

        {feeds.map((feed, index) => {
          const input = slab(feed.input, TILE.half, TILE.depth);
          const output = slab(feed.output, TILE.half, TILE.depth);
          return (
            <g key={index}>
              <polygon points={input.leftSide} className={`${styles.muted} ${styles.edge}`} />
              <polygon points={input.rightSide} className={`${styles.muted} ${styles.edge}`} />
              <polygon points={input.top} className={`${styles.top} ${styles.edge}`} />
              {!still && <Flash points={input.top} begin={feed.begin} at={0} cycle={cycle} gradient={brand} />}
              <BrandSlab faces={output} gradient={brand} />
              {!still && <Flash points={output.top} begin={feed.leaves} at={CROSSING} cycle={cycle} gradient={brand} />}
            </g>
          );
        })}
      </g>
    </svg>
  );
}
