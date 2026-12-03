import { useId } from 'react';
import { ITEM_BY_ID, princessById, type Item } from '../data/items';
import type { Outfit } from '../types';

type Props = {
  princessId: string | null;
  outfit: Outfit;
  className?: string;
  testId?: string;
};

function starPoints(cx: number, cy: number, r: number): string {
  const points: string[] = [];
  for (let index = 0; index < 5; index += 1) {
    const outer = ((-90 + index * 72) * Math.PI) / 180;
    const inner = ((-54 + index * 72) * Math.PI) / 180;
    points.push(`${cx + Math.cos(outer) * r},${cy + Math.sin(outer) * r}`);
    points.push(`${cx + Math.cos(inner) * r * 0.42},${cy + Math.sin(inner) * r * 0.42}`);
  }
  return points.join(' ');
}

function Heart({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  return <path fill={fill} transform={`translate(${x} ${y}) scale(${s})`} d="M0 2.2C-4.2-.2-6.4-3.2-3.4-5.2-1.6-6.4 0-4.6 0-3.4 0-4.6 1.6-6.4 3.4-5.2 6.4-3.2 4.2-.2 0 2.2Z" />;
}

function Flower({ x, y, r, fill, center }: { x: number; y: number; r: number; fill: string; center: string }) {
  return (
    <g>
      {[0, 60, 120, 180, 240, 300].map((angle) => {
        const rad = (angle * Math.PI) / 180;
        return <circle key={angle} cx={x + Math.cos(rad) * r * 0.7} cy={y + Math.sin(rad) * r * 0.7} r={r * 0.48} fill={fill} />;
      })}
      <circle cx={x} cy={y} r={r * 0.38} fill={center} />
    </g>
  );
}

function HairBack({ style, color }: { style: string; color: string }) {
  if (style === 'buns') {
    return (
      <g fill={color}>
        <circle cx="48" cy="92" r="22" />
        <circle cx="152" cy="92" r="22" />
        <ellipse cx="100" cy="124" rx="52" ry="54" />
      </g>
    );
  }
  if (style === 'bob') {
    return <path fill={color} d="M42 118C42 176 62 188 100 188C138 188 158 176 158 118C158 70 138 58 100 58C62 58 42 70 42 118Z" />;
  }
  if (style === 'pony') {
    return (
      <g fill={color}>
        <ellipse cx="100" cy="122" rx="52" ry="58" />
        <ellipse cx="162" cy="156" rx="16" ry="34" transform="rotate(16 162 156)" />
        <circle cx="146" cy="124" r="8" fill="#fff6fb" />
      </g>
    );
  }
  return (
    <g fill={color}>
      <ellipse cx="100" cy="126" rx="54" ry="60" />
      <path d="M52 124C26 168 22 214 40 258C58 274 74 232 80 196C84 156 74 132 68 122Z" />
      <path d="M148 124C174 168 178 214 160 258C142 274 126 232 120 196C116 156 126 132 132 122Z" />
    </g>
  );
}

function DressPattern({ variant, accent, clip }: { variant: string; accent: string; clip: string }) {
  if (variant === 'solid') return null;
  const dots = [
    [78, 200],
    [118, 214],
    [96, 236],
    [132, 248],
    [70, 246],
  ];
  return (
    <g clipPath={`url(#${clip})`}>
      {variant === 'stripes' &&
        [48, 68, 88, 108, 128, 148].map((x) => <rect key={x} x={x} y="170" width="10" height="120" fill="#fff" opacity="0.35" />)}
      {variant === 'dots' && dots.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill={accent} opacity="0.85" />)}
      {variant === 'hearts' &&
        [
          [86, 206],
          [124, 228],
          [100, 252],
        ].map(([x, y]) => <Heart key={`${x}-${y}`} x={x} y={y} s={1.7} fill={accent} />)}
      {variant === 'stars' &&
        [
          [84, 208],
          [122, 232],
          [98, 256],
        ].map(([x, y]) => <polygon key={`${x}-${y}`} points={starPoints(x, y, 8)} fill={accent} />)}
      {variant === 'flowers' &&
        [
          [84, 210],
          [122, 236],
          [100, 258],
        ].map(([x, y]) => <Flower key={`${x}-${y}`} x={x} y={y} r={8} fill={accent} center="#fff" />)}
      {variant === 'sparkle' &&
        [
          [80, 204],
          [126, 220],
          [96, 242],
          [132, 258],
        ].map(([x, y]) => <polygon key={`${x}-${y}`} points={starPoints(x, y, 6)} fill={accent} />)}
    </g>
  );
}

function Crown({ item }: { item: Item }) {
  const { variant, color, accent } = item;
  if (variant === 'tiara') {
    return (
      <g>
        <path d="M64 82Q100 46 136 82" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" />
        <circle cx="100" cy="52" r="6" fill={accent} />
        <circle cx="74" cy="70" r="4" fill={accent} />
        <circle cx="126" cy="70" r="4" fill={accent} />
      </g>
    );
  }
  if (variant === 'star') {
    return (
      <g>
        <path d="M70 84H130" stroke={color} strokeWidth="8" strokeLinecap="round" />
        <polygon points={starPoints(100, 58, 16)} fill={color} />
      </g>
    );
  }
  if (variant === 'heart') {
    return (
      <g>
        <path d="M68 86H132" stroke={color} strokeWidth="8" strokeLinecap="round" />
        <Heart x={100} y={62} s={2.4} fill={color} />
      </g>
    );
  }
  if (variant === 'flower') {
    return (
      <g>
        <path d="M66 86H134" stroke={color} strokeWidth="8" strokeLinecap="round" />
        <Flower x={100} y={60} r={12} fill={accent} center={color} />
      </g>
    );
  }
  if (variant === 'rose') {
    return (
      <g>
        <path d="M64 80L80 52L100 74L120 46L136 80Z" fill={color} />
        <Heart x={100} y={66} s={1.5} fill={accent} />
      </g>
    );
  }
  return (
    <g>
      <path d="M62 82L78 46L100 70L122 40L138 82Z" fill={color} />
      <circle cx="78" cy="48" r="5" fill={accent} />
      <circle cx="122" cy="42" r="5" fill={accent} />
      <circle cx="100" cy="70" r="4" fill={accent} />
    </g>
  );
}

function Charm({ variant, color }: { variant: string; color: string }) {
  if (variant === 'star') return <polygon points={starPoints(100, 184, 8)} fill={color} />;
  if (variant === 'gem') return <polygon points="100,172 110,184 100,196 90,184" fill={color} />;
  if (variant === 'flower') return <Flower x={100} y={184} r={8} fill={color} center="#fff" />;
  if (variant === 'moon') return <path d="M104 174a12 12 0 1 0 0 22 9 9 0 1 1 0-22Z" fill={color} />;
  if (variant === 'ribbon') return <path d="M90 178h20l-4 14h-12zM90 178l-8 8M110 178l8 8" fill={color} stroke={color} strokeWidth="2" />;
  return <Heart x={100} y={186} s={1.8} fill={color} />;
}

function WandTip({ variant, color, accent }: { variant: string; color: string; accent: string }) {
  if (variant === 'heart') return <Heart x={0} y={2} s={1.8} fill={color} />;
  if (variant === 'moon') return <path d="M2-8a10 10 0 1 0 0 16 7 7 0 1 1 0-16Z" fill={color} />;
  if (variant === 'flower') return <Flower x={0} y={-2} r={8} fill={color} center={accent} />;
  if (variant === 'rainbow') {
    return (
      <g fill="none" strokeWidth="2.4" strokeLinecap="round">
        <path d="M-8-2a8 8 0 0 1 16 0" stroke="#ff8fb8" />
        <path d="M-6 1a6 6 0 0 1 12 0" stroke="#ffd56a" />
        <path d="M-4 4a4 4 0 0 1 8 0" stroke="#7ddec8" />
      </g>
    );
  }
  if (variant === 'sparkle') return <polygon points={starPoints(0, -2, 9)} fill={color} />;
  return <polygon points={starPoints(0, -2, 10)} fill={color} />;
}

export function Princess({ princessId, outfit, className, testId }: Props) {
  const princess = princessById(princessId);
  const dress = outfit.dress ? ITEM_BY_ID[outfit.dress] : undefined;
  const crown = outfit.crown ? ITEM_BY_ID[outfit.crown] : undefined;
  const shoes = outfit.shoes ? ITEM_BY_ID[outfit.shoes] : undefined;
  const necklace = outfit.necklace ? ITEM_BY_ID[outfit.necklace] : undefined;
  const wand = outfit.wand ? ITEM_BY_ID[outfit.wand] : undefined;
  const dressColor = dress?.color ?? princess.dress;
  const clip = `dress-${useId().replace(/:/g, '')}`;
  const dressPath = 'M72 168C56 172 46 190 34 270C70 296 130 296 166 270C154 190 144 172 128 168C114 184 100 188 100 188C100 188 86 184 72 168Z';

  return (
    <svg
      viewBox="0 0 200 310"
      className={className ? `princess-svg ${className}` : 'princess-svg'}
      data-testid={testId}
      data-princess={princess.id}
      data-dress={outfit.dress ?? ''}
      data-crown={outfit.crown ?? ''}
      data-shoes={outfit.shoes ?? ''}
      data-necklace={outfit.necklace ?? ''}
      data-wand={outfit.wand ?? ''}
      role="img"
      aria-label={`${princess.name} 공주`}
    >
      <ellipse cx="100" cy="294" rx="48" ry="8" fill="#e7b4cb" opacity="0.45" />
      <HairBack style={princess.style} color={princess.hair} />
      <ellipse cx="46" cy="184" rx="18" ry="13" fill={dressColor} />
      <ellipse cx="154" cy="184" rx="18" ry="13" fill={dressColor} />
      <path d={dressPath} fill={dressColor} stroke="#fff" strokeWidth="3" />
      <clipPath id={clip}>
        <path d={dressPath} />
      </clipPath>
      <DressPattern variant={dress?.variant ?? 'solid'} accent={dress?.accent ?? '#fff'} clip={clip} />
      <circle cx="32" cy="196" r="11" fill="#ffd8c2" stroke="#efc0a8" strokeWidth="2" />
      <circle cx="168" cy="196" r="11" fill="#ffd8c2" stroke="#efc0a8" strokeWidth="2" />
      {shoes ? (
        <g>
          <ellipse cx="76" cy="286" rx="18" ry="10" fill={shoes.color} />
          <ellipse cx="124" cy="286" rx="18" ry="10" fill={shoes.color} />
          <path d="M64 282h24M112 282h24" stroke={shoes.accent} strokeWidth="3" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <ellipse cx="78" cy="282" rx="12" ry="7" fill="#ffd8c2" />
          <ellipse cx="122" cy="282" rx="12" ry="7" fill="#ffd8c2" />
        </g>
      )}
      {necklace && (
        <g>
          <path d="M84 170Q100 184 116 170" fill="none" stroke={necklace.accent} strokeWidth="3" />
          <Charm variant={necklace.variant} color={necklace.color} />
        </g>
      )}
      <circle cx="100" cy="112" r="46" fill="#ffd8c2" />
      <ellipse cx="82" cy="114" rx="5" ry="6.6" fill="#4a3044" />
      <ellipse cx="118" cy="114" rx="5" ry="6.6" fill="#4a3044" />
      <circle cx="84" cy="112" r="1.7" fill="#fff" />
      <circle cx="120" cy="112" r="1.7" fill="#fff" />
      <path d="M88 132Q100 142 112 132" fill="none" stroke="#c46b7a" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="70" cy="124" rx="7" ry="4" fill="#ffb3c4" opacity="0.9" />
      <ellipse cx="130" cy="124" rx="7" ry="4" fill="#ffb3c4" opacity="0.9" />
      <path d="M54 100C66 62 134 62 146 100C130 90 116 104 100 94C84 104 70 90 54 100Z" fill={princess.hair} />
      <ellipse cx="78" cy="86" rx="10" ry="6" fill="#fff" opacity="0.28" />
      {princess.clip === 'heart' && <Heart x={136} y={96} s={1.5} fill="#fff" />}
      {princess.clip === 'star' && <polygon points={starPoints(48, 78, 8)} fill="#fff" />}
      {princess.clip === 'flower' && <Flower x={142} y={96} r={7} fill="#fff" center={princess.hairDeep} />}
      {princess.clip === 'moon' && <path d="M142 84a10 10 0 1 0 0 16 8 8 0 1 1 0-16Z" fill="#fff" />}
      {crown && <Crown item={crown} />}
      {wand && (
        <g transform="translate(164 198) rotate(-16)">
          <rect x="-3" y="-58" width="6" height="60" rx="3" fill="#f4ddb0" stroke="#e2c48a" />
          <g transform="translate(0 -66)">
            <WandTip variant={wand.variant} color={wand.color} accent={wand.accent} />
          </g>
        </g>
      )}
    </svg>
  );
}
