import React, { useState } from 'react';
import { LOCAL_ARTWORK } from '../../assets/imageRegistry';
import { GenderType, ItemCategory, RegionId, SectLocationId } from '../../types/game';

export type ArtworkSceneId = SectLocationId | RegionId | 'secte_map' | 'arene';

const RASTER_ARTWORK_MAP: Partial<Record<ArtworkSceneId, string>> = {
  secte_map: LOCAL_ARTWORK.secteMap,
  chambre_cultivation: LOCAL_ARTWORK.chambreCultivation,
  terrain_entrainement: LOCAL_ARTWORK.terrainEntrainement,
  arene: LOCAL_ARTWORK.terrainEntrainement,
  pavillon_alchimie: LOCAL_ARTWORK.pavillonAlchimie,
  secte_alchimie: LOCAL_ARTWORK.pavillonAlchimie,
  bibliotheque: LOCAL_ARTWORK.bibliotheque,
  pavillon_techniques: LOCAL_ARTWORK.bibliotheque,
  secte_techniques: LOCAL_ARTWORK.bibliotheque,
  forge: LOCAL_ARTWORK.forge,
  secte_forge: LOCAL_ARTWORK.forge,
  marche: LOCAL_ARTWORK.marche,
  cite_jade: LOCAL_ARTWORK.marche,
  village_vallee: LOCAL_ARTWORK.marche,
};

interface ScenePalette {
  skyTop: string;
  skyBottom: string;
  glow: string;
  accent: string;
  mountainFar: string;
  mountainNear: string;
  ground: string;
  motif:
    | 'palace'
    | 'elders'
    | 'cliff'
    | 'steles'
    | 'library'
    | 'forge'
    | 'talismans'
    | 'beasts'
    | 'market'
    | 'waterfall'
    | 'bamboo'
    | 'crystal'
    | 'mine'
    | 'forbidden'
    | 'frost'
    | 'swords'
    | 'inferno'
    | 'chamber';
}

function getScenePalette(sceneId: ArtworkSceneId): ScenePalette {
  switch (sceneId) {
    case 'pic_principal':
    case 'secte_principal':
      return {
        skyTop: '#081018',
        skyBottom: '#162836',
        glow: '#D4AF37',
        accent: '#2DD4BF',
        mountainFar: '#101D26',
        mountainNear: '#192A34',
        ground: '#0E151A',
        motif: 'palace',
      };
    case 'residence_anciens':
      return {
        skyTop: '#0A1315',
        skyBottom: '#182C2E',
        glow: '#D4AF37',
        accent: '#6EE7B7',
        mountainFar: '#0E1C1E',
        mountainNear: '#16292B',
        ground: '#0D1718',
        motif: 'elders',
      };
    case 'falaise_punitive':
    case 'secte_discipline':
      return {
        skyTop: '#0B090D',
        skyBottom: '#261419',
        glow: '#DC2626',
        accent: '#F87171',
        mountainFar: '#160E12',
        mountainNear: '#21151A',
        ground: '#120C0F',
        motif: 'cliff',
      };
    case 'pavillon_techniques':
    case 'secte_techniques':
      return {
        skyTop: '#070F17',
        skyBottom: '#12263A',
        glow: '#38BDF8',
        accent: '#2DD4BF',
        mountainFar: '#0E1B28',
        mountainNear: '#152536',
        ground: '#0B131C',
        motif: 'steles',
      };
    case 'bibliotheque':
      return {
        skyTop: '#0C0F14',
        skyBottom: '#1E232B',
        glow: '#D4AF37',
        accent: '#FBBF24',
        mountainFar: '#141820',
        mountainNear: '#1D222D',
        ground: '#0F1218',
        motif: 'library',
      };
    case 'forge':
    case 'secte_forge':
      return {
        skyTop: '#140907',
        skyBottom: '#33140D',
        glow: '#F97316',
        accent: '#FBBF24',
        mountainFar: '#1F100C',
        mountainNear: '#2A1611',
        ground: '#170C09',
        motif: 'forge',
      };
    case 'pavillon_talismans':
    case 'secte_talismans':
      return {
        skyTop: '#081316',
        skyBottom: '#132B30',
        glow: '#2DD4BF',
        accent: '#D4AF37',
        mountainFar: '#0F1F22',
        mountainNear: '#172E32',
        ground: '#0B1719',
        motif: 'talismans',
      };
    case 'jardin_betes':
    case 'secte_betes':
      return {
        skyTop: '#081410',
        skyBottom: '#133024',
        glow: '#34D399',
        accent: '#A7F3D0',
        mountainFar: '#0F221A',
        mountainNear: '#183327',
        ground: '#0C1A14',
        motif: 'beasts',
      };
    case 'marche':
    case 'cite_jade':
    case 'village_vallee':
      return {
        skyTop: '#111018',
        skyBottom: '#2B2124',
        glow: '#F59E0B',
        accent: '#EF4444',
        mountainFar: '#1C171B',
        mountainNear: '#261E21',
        ground: '#151012',
        motif: 'market',
      };
    case 'montagne_brume':
      return {
        skyTop: '#09151E',
        skyBottom: '#1A3446',
        glow: '#7DD3FC',
        accent: '#38BDF8',
        mountainFar: '#112432',
        mountainNear: '#193142',
        ground: '#0C1821',
        motif: 'waterfall',
      };
    case 'foret_bambous':
      return {
        skyTop: '#07120E',
        skyBottom: '#112D21',
        glow: '#6EE7B7',
        accent: '#2DD4BF',
        mountainFar: '#0D2119',
        mountainNear: '#133024',
        ground: '#091711',
        motif: 'bamboo',
      };
    case 'grotte_cristal':
      return {
        skyTop: '#050811',
        skyBottom: '#0E1C36',
        glow: '#38BDF8',
        accent: '#67E8F9',
        mountainFar: '#091326',
        mountainNear: '#10203C',
        ground: '#060C18',
        motif: 'crystal',
      };
    case 'mine_spirituelle':
      return {
        skyTop: '#09090D',
        skyBottom: '#1E1A18',
        glow: '#D4AF37',
        accent: '#2DD4BF',
        mountainFar: '#141212',
        mountainNear: '#201B19',
        ground: '#0E0C0B',
        motif: 'mine',
      };
    case 'territoire_interdit':
      return {
        skyTop: '#13070A',
        skyBottom: '#2F1016',
        glow: '#DC2626',
        accent: '#F87171',
        mountainFar: '#1E0B10',
        mountainNear: '#2A1016',
        ground: '#120709',
        motif: 'forbidden',
      };
    case 'royaume_givre':
      return {
        skyTop: '#07111D',
        skyBottom: '#12304A',
        glow: '#7DD3FC',
        accent: '#E0F2FE',
        mountainFar: '#0D2136',
        mountainNear: '#153250',
        ground: '#091624',
        motif: 'frost',
      };
    case 'royaume_epee':
      return {
        skyTop: '#0D1017',
        skyBottom: '#212738',
        glow: '#CBD5E1',
        accent: '#94A3B8',
        mountainFar: '#141824',
        mountainNear: '#1E2434',
        ground: '#0E1118',
        motif: 'swords',
      };
    case 'royaume_brasier':
      return {
        skyTop: '#160906',
        skyBottom: '#3D150B',
        glow: '#F97316',
        accent: '#FDE047',
        mountainFar: '#240E09',
        mountainNear: '#34130B',
        ground: '#180906',
        motif: 'inferno',
      };
    default:
      return {
        skyTop: '#091115',
        skyBottom: '#15252B',
        glow: '#2DD4BF',
        accent: '#D4AF37',
        mountainFar: '#0F1B20',
        mountainNear: '#17282E',
        ground: '#0B1317',
        motif: 'chamber',
      };
  }
}

const VectorSceneSvg: React.FC<{ sceneId: ArtworkSceneId }> = ({ sceneId }) => {
  const p = getScenePalette(sceneId);
  const gradId = `sky_${sceneId}`;
  const glowId = `glow_${sceneId}`;

  return (
    <svg
      viewBox="0 0 1200 520"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyTop} />
          <stop offset="100%" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="38%" r="48%">
          <stop offset="0%" stopColor={p.glow} stopOpacity="0.42" />
          <stop offset="65%" stopColor={p.glow} stopOpacity="0.1" />
          <stop offset="100%" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1200" height="520" fill={`url(#${gradId})`} />
      <circle cx="600" cy="200" r="280" fill={`url(#${glowId})`} />

      <circle
        cx={p.motif === 'inferno' || p.motif === 'forge' ? 880 : 320}
        cy={115}
        r={52}
        fill={p.glow}
        opacity={0.18}
      />
      <circle
        cx={p.motif === 'inferno' || p.motif === 'forge' ? 880 : 320}
        cy={115}
        r={34}
        fill="none"
        stroke={p.glow}
        strokeWidth="1.5"
        opacity={0.45}
      />

      <path
        d="M0 360 L130 230 L260 300 L420 175 L590 270 L760 155 L930 265 L1080 190 L1200 280 L1200 520 L0 520 Z"
        fill={p.mountainFar}
      />
      <path
        d="M0 410 L170 290 L330 350 L500 235 L680 340 L860 225 L1030 315 L1200 260 L1200 520 L0 520 Z"
        fill={p.mountainNear}
      />

      <ellipse cx="260" cy="365" rx="340" ry="38" fill={p.accent} opacity="0.06" />
      <ellipse cx="890" cy="350" rx="360" ry="42" fill={p.glow} opacity="0.06" />

      <path d="M0 405 Q600 368 1200 405 L1200 520 L0 520 Z" fill={p.ground} />
      <line x1="80" y1="440" x2="1120" y2="440" stroke={p.glow} strokeOpacity="0.22" strokeWidth="1.5" />

      {p.motif === 'palace' && (
        <g>
          <rect x="460" y="255" width="280" height="140" fill="#131B22" stroke={p.glow} strokeOpacity="0.45" />
          <path d="M415 262 Q600 205 785 262 L750 245 L450 245 Z" fill="#0B1116" stroke={p.glow} strokeWidth="2" />
          <path d="M455 215 Q600 168 745 215 L715 202 L485 202 Z" fill="#0D141A" stroke={p.glow} strokeWidth="2" />
          <rect x="572" y="305" width="56" height="90" fill={p.glow} fillOpacity="0.22" stroke={p.glow} />
          {[490, 535, 665, 710].map((x) => (
            <rect key={x} x={x} y="265" width="12" height="130" fill="#1F2933" />
          ))}
          <path d="M510 395 L690 395 L740 495 L460 495 Z" fill="#1A262E" stroke={p.accent} strokeOpacity="0.3" />
        </g>
      )}

      {p.motif === 'elders' && (
        <g>
          <rect x="270" y="285" width="210" height="110" fill="#101E20" stroke={p.glow} strokeOpacity="0.4" />
          <path d="M235 288 Q375 235 515 288 Z" fill="#0B1517" stroke={p.glow} strokeWidth="1.5" />
          <rect x="690" y="270" width="220" height="125" fill="#101E20" stroke={p.glow} strokeOpacity="0.4" />
          <path d="M655 273 Q800 220 945 273 Z" fill="#0B1517" stroke={p.glow} strokeWidth="1.5" />
          <path d="M160 430 Q170 330 210 265" stroke="#2D3A35" strokeWidth="10" fill="none" />
          <ellipse cx="220" cy="255" rx="68" ry="24" fill="#123027" stroke={p.accent} strokeOpacity="0.35" />
          <ellipse cx="170" cy="285" rx="52" ry="20" fill="#14382D" />
          <circle cx="375" cy="340" r="8" fill={p.glow} />
          <circle cx="800" cy="330" r="8" fill={p.glow} />
        </g>
      )}

      {p.motif === 'cliff' && (
        <g>
          <path d="M720 120 L920 140 L1080 520 L650 520 Z" fill="#1D1115" stroke="#DC2626" strokeOpacity="0.4" />
          <path d="M150 220 L310 250 L260 520 L90 520 Z" fill="#190E12" />
          <path d="M290 280 Q520 350 735 210" stroke="#94A3B8" strokeWidth="3" strokeDasharray="8 6" fill="none" />
          <path d="M270 320 Q520 390 725 260" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="8 6" fill="none" />
          <circle cx="785" cy="205" r="24" fill="none" stroke="#DC2626" strokeWidth="2" />
          <path d="M785 170 L785 240 M750 205 L820 205" stroke="#F87171" strokeWidth="1.5" />
        </g>
      )}

      {p.motif === 'steles' && (
        <g>
          {[220, 390, 580, 770, 940].map((x, idx) => {
            const h = idx === 2 ? 200 : 155;
            const y = 415 - h;
            return (
              <g key={x}>
                <rect
                  x={x - 32}
                  y={y}
                  width="64"
                  height={h}
                  rx="6"
                  fill="#10202C"
                  stroke={idx === 2 ? '#D4AF37' : '#2DD4BF'}
                  strokeWidth="1.5"
                />
                <line x1={x} y1={y + 24} x2={x} y2={y + h - 24} stroke={p.accent} strokeWidth="2" strokeDasharray="5 5" />
                <circle cx={x} cy={y + 32} r="10" fill="none" stroke={p.glow} strokeWidth="1.5" />
              </g>
            );
          })}
        </g>
      )}

      {p.motif === 'library' && (
        <g>
          {[0, 1, 2].map((lvl) => {
            const w = 360 - lvl * 70;
            const x = 600 - w / 2;
            const y = 325 - lvl * 76;
            return (
              <g key={lvl}>
                <rect x={x} y={y} width={w} height="74" fill="#171C24" stroke={p.glow} strokeOpacity="0.4" />
                <path
                  d={`M${x - 32} ${y + 4} Q600 ${y - 28} ${x + w + 32} ${y + 4} Z`}
                  fill="#0D1015"
                  stroke={p.glow}
                  strokeWidth="1.5"
                />
              </g>
            );
          })}
          {[470, 515, 560, 640, 685, 730].map((x) => (
            <rect key={x} x={x} y="345" width="10" height="36" fill={p.glow} fillOpacity="0.45" />
          ))}
        </g>
      )}

      {p.motif === 'forge' && (
        <g>
          <path d="M470 400 L530 230 L670 230 L730 400 Z" fill="#23120D" stroke="#F97316" strokeOpacity="0.55" />
          <ellipse cx="600" cy="340" rx="58" ry="44" fill="#F97316" opacity="0.4" />
          <ellipse cx="600" cy="348" rx="34" ry="26" fill="#FDE047" opacity="0.7" />
          <path d="M320 430 L420 430 L405 405 L335 405 Z" fill="#333840" stroke="#94A3B8" />
          <rect x="305" y="388" width="130" height="20" fill="#475569" stroke="#CBD5E1" />
          {[340, 385, 560, 635, 760, 810].map((x, idx) => (
            <circle key={x} cx={x} cy={220 + (idx % 3) * 45} r="3" fill="#FBBF24" />
          ))}
        </g>
      )}

      {p.motif === 'talismans' && (
        <g>
          <circle cx="600" cy="270" r="115" fill="none" stroke={p.glow} strokeWidth="1.5" strokeDasharray="8 6" />
          <circle cx="600" cy="270" r="82" fill="none" stroke={p.accent} strokeWidth="1.5" />
          {[360, 480, 600, 720, 840].map((x, i) => {
            const y = 210 + (i % 2 === 0 ? 0 : 40);
            return (
              <g key={x}>
                <rect x={x - 16} y={y} width="32" height="72" fill="#D4AF37" fillOpacity="0.22" stroke="#D4AF37" />
                <path d={`M${x} ${y + 12} L${x} ${y + 58} M${x - 8} ${y + 28} L${x + 8} ${y + 28}`} stroke="#2DD4BF" strokeWidth="1.5" />
              </g>
            );
          })}
        </g>
      )}

      {p.motif === 'beasts' && (
        <g>
          <path d="M840 165 L895 165 L930 430 L810 430 Z" fill="#38BDF8" fillOpacity="0.28" />
          <path d="M410 185 Q450 155 490 185 Q450 175 410 185" stroke="#E2E8F0" strokeWidth="3" fill="none" />
          <path d="M510 145 Q555 112 600 145 Q555 135 510 145" stroke="#E2E8F0" strokeWidth="3" fill="none" />
          <ellipse cx="420" cy="420" rx="140" ry="26" fill="#17382A" stroke="#34D399" strokeOpacity="0.4" />
          <ellipse cx="760" cy="430" rx="120" ry="22" fill="#143225" />
        </g>
      )}

      {p.motif === 'market' && (
        <g>
          {[230, 470, 710, 950].map((x) => (
            <g key={x}>
              <rect x={x - 75} y="305" width="150" height="98" fill="#1F1618" stroke="#D4AF37" strokeOpacity="0.4" />
              <path d={`M${x - 95} 308 L${x} 268 L${x + 95} 308 Z`} fill="#2C1317" stroke="#D4AF37" />
              <circle cx={x - 45} cy="322" r="10" fill="#DC2626" />
              <circle cx={x + 45} cy="322" r="10" fill="#DC2626" />
            </g>
          ))}
        </g>
      )}

      {p.motif === 'waterfall' && (
        <g>
          <path d="M540 165 L660 165 L710 440 L490 440 Z" fill="#38BDF8" fillOpacity="0.32" />
          <path d="M350 360 Q600 325 850 360" stroke="#D4AF37" strokeWidth="4" fill="none" />
          <ellipse cx="600" cy="445" rx="220" ry="26" fill="#38BDF8" fillOpacity="0.22" />
        </g>
      )}

      {p.motif === 'bamboo' && (
        <g>
          {[140, 210, 290, 420, 760, 860, 940, 1050].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1="90" x2={x + (idx % 2 === 0 ? 12 : -10)} y2="440" stroke="#1E523E" strokeWidth="10" />
              <line x1={x} y1="90" x2={x + (idx % 2 === 0 ? 12 : -10)} y2="440" stroke="#34D399" strokeOpacity="0.25" strokeWidth="2" />
            </g>
          ))}
        </g>
      )}

      {p.motif === 'crystal' && (
        <g>
          {[260, 410, 600, 790, 940].map((x, idx) => {
            const h = idx === 2 ? 190 : 120 + (idx % 2) * 35;
            return (
              <polygon
                key={x}
                points={`${x - 28},420 ${x},${420 - h} ${x + 28},420`}
                fill="#22D3EE"
                fillOpacity="0.25"
                stroke="#67E8F9"
                strokeWidth="2"
              />
            );
          })}
        </g>
      )}

      {p.motif === 'mine' && (
        <g>
          <path d="M430 415 A170 155 0 0 1 770 415 Z" fill="#070607" stroke="#D4AF37" strokeOpacity="0.5" strokeWidth="3" />
          {[320, 480, 720, 880].map((x) => (
            <polygon key={x} points={`${x - 14},425 ${x},375 ${x + 14},425`} fill="#2DD4BF" fillOpacity="0.4" stroke="#2DD4BF" />
          ))}
        </g>
      )}

      {p.motif === 'forbidden' && (
        <g>
          <circle cx="600" cy="235" r="95" fill="none" stroke="#DC2626" strokeWidth="2" strokeDasharray="6 6" />
          {[280, 440, 760, 920].map((x) => (
            <rect key={x} x={x - 14} y="265" width="28" height="150" fill="#2A1116" stroke="#DC2626" strokeOpacity="0.5" />
          ))}
        </g>
      )}

      {p.motif === 'frost' && (
        <g>
          <circle cx="600" cy="335" r="78" fill="#7DD3FC" fillOpacity="0.16" stroke="#E0F2FE" />
          {[260, 410, 790, 940].map((x) => (
            <polygon key={x} points={`${x - 20},425 ${x},275 ${x + 20},425`} fill="#BAE6FD" fillOpacity="0.22" stroke="#E0F2FE" />
          ))}
        </g>
      )}

      {p.motif === 'swords' && (
        <g>
          {[250, 400, 600, 800, 950].map((x, idx) => {
            const top = idx === 2 ? 120 : 195 + (idx % 2) * 35;
            return (
              <g key={x}>
                <polygon points={`${x - 10},415 ${x},${top} ${x + 10},415`} fill="#CBD5E1" fillOpacity="0.28" stroke="#E2E8F0" />
                <line x1={x - 24} y1={top + 52} x2={x + 24} y2={top + 52} stroke="#D4AF37" strokeWidth="4" />
              </g>
            );
          })}
        </g>
      )}

      {p.motif === 'inferno' && (
        <g>
          <path d="M380 420 L520 215 L680 215 L820 420 Z" fill="#2A0E09" stroke="#F97316" />
          <ellipse cx="600" cy="215" rx="85" ry="20" fill="#FDE047" fillOpacity="0.55" />
          <ellipse cx="600" cy="440" rx="260" ry="24" fill="#F97316" fillOpacity="0.25" />
        </g>
      )}
    </svg>
  );
};

interface SceneArtwork2DProps {
  sceneId: ArtworkSceneId;
  alt: string;
  className?: string;
  priority?: boolean;
}

export const SceneArtwork2D: React.FC<SceneArtwork2DProps> = ({
  sceneId,
  alt,
  className = '',
  priority = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const src = RASTER_ARTWORK_MAP[sceneId];

  return (
    <div className={`relative overflow-hidden bg-[#0A0D0E] ${className}`}>
      {src && !imgFailed ? (
        <>
          {!loaded && (
            <div className="absolute inset-0 bg-gradient-to-br from-[#12181A] via-[#0A0D0E] to-[#162326]" />
          )}
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover transition-opacity duration-300 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </>
      ) : (
        <VectorSceneSvg sceneId={sceneId} />
      )}
    </div>
  );
};

interface PortraitArtwork2DProps {
  gender: GenderType;
  name: string;
  accentColor?: string;
  className?: string;
}

export const PortraitArtwork2D: React.FC<PortraitArtwork2DProps> = ({
  gender,
  name,
  accentColor = '#2DD4BF',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const src =
    gender === 'femme' ? LOCAL_ARTWORK.portraitFemme : LOCAL_ARTWORK.portraitHomme;

  return (
    <div
      className={`relative overflow-hidden bg-[#12181A] ${className}`}
      style={{ borderColor: accentColor }}
    >
      {!imgFailed ? (
        <>
          {!loaded && <div className="absolute inset-0 bg-[#12181A]" />}
          <img
            src={src}
            alt={`Portrait de ${name}`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover object-top transition-opacity duration-300 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </>
      ) : (
        <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
          <rect width="120" height="120" fill="#12181A" />
          <circle cx="60" cy="44" r="22" fill="#2A3437" stroke={accentColor} strokeWidth="2" />
          <path d="M22 118 Q60 76 98 118 Z" fill="#1B2629" stroke={accentColor} strokeWidth="1.5" />
        </svg>
      )}
    </div>
  );
};

interface NpcPortrait2DProps {
  name: string;
  title?: string;
  realmIndex?: number;
  className?: string;
}

export const NpcPortrait2D: React.FC<NpcPortrait2DProps> = ({
  name,
  title = '',
  realmIndex = 0,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const lower = `${name} ${title}`.toLowerCase();
  const isElderOrMaster =
    realmIndex >= 2 ||
    lower.includes('ancien') ||
    lower.includes('maître') ||
    lower.includes('patriarche') ||
    lower.includes('doyen') ||
    lower.includes('forgeron') ||
    lower.includes('alchimiste');
  const isFemale =
    lower.includes('lin') ||
    lower.includes('mei') ||
    lower.includes('xue') ||
    lower.includes('hua') ||
    lower.includes('sœur');

  const src = isElderOrMaster
    ? LOCAL_ARTWORK.portraitAncien
    : isFemale
      ? LOCAL_ARTWORK.portraitFemme
      : LOCAL_ARTWORK.portraitHomme;

  return (
    <div className={`relative overflow-hidden border border-[#D4AF37]/40 bg-[#12181A] ${className}`}>
      {!imgFailed ? (
        <img
          src={src}
          alt={name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
          <rect width="100" height="100" fill="#12181A" />
          <circle cx="50" cy="36" r="18" fill="#2A3437" stroke="#D4AF37" strokeWidth="2" />
          <path d="M18 96 Q50 62 82 96 Z" fill="#1B2629" stroke="#2DD4BF" strokeWidth="1.5" />
        </svg>
      )}
    </div>
  );
};

interface EnemyArtwork2DProps {
  name: string;
  isNpc?: boolean;
  realmIndex?: number;
  accentColor?: string;
  className?: string;
}

export const EnemyArtwork2D: React.FC<EnemyArtwork2DProps> = ({
  name,
  isNpc = false,
  realmIndex = 0,
  accentColor = '#DC2626',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const lower = name.toLowerCase();
  const isBeast =
    !isNpc &&
    (lower.includes('loup') ||
      lower.includes('sanglier') ||
      lower.includes('golem') ||
      lower.includes('spectre') ||
      lower.includes('bête') ||
      lower.includes('démon'));

  const src = isBeast
    ? LOCAL_ARTWORK.monstreAdversaire
    : realmIndex >= 2
      ? LOCAL_ARTWORK.portraitAncien
      : LOCAL_ARTWORK.portraitHomme;

  return (
    <div
      className={`relative overflow-hidden border bg-[#1B1012] ${className}`}
      style={{ borderColor: accentColor }}
    >
      {!imgFailed ? (
        <img
          src={src}
          alt={name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-center"
        />
      ) : (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
          <rect width="100" height="100" fill="#1B1012" />
          <polygon points="50,14 82,82 18,82" fill="#3B151A" stroke={accentColor} strokeWidth="2" />
        </svg>
      )}
    </div>
  );
};

interface ItemArtwork2DProps {
  category: ItemCategory;
  name: string;
  className?: string;
}

export const ItemArtwork2D: React.FC<ItemArtwork2DProps> = ({
  category,
  name,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  let objectPos = '18% 52%';
  if (category === 'talisman' || category === 'materiau') {
    objectPos = '42% 52%';
  } else if (category === 'accessoire' || category === 'anneau' || category === 'bouclier' || category === 'relique') {
    objectPos = '63% 52%';
  } else if (category === 'arme' || category === 'armure' || category === 'minerai' || category === 'four') {
    objectPos = '86% 60%';
  }

  return (
    <div className={`relative overflow-hidden border border-[#D4AF37]/30 bg-[#0A0D0E] ${className}`}>
      {!imgFailed ? (
        <img
          src={LOCAL_ARTWORK.objetsTresors}
          alt={name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          style={{ objectPosition: objectPos }}
          className="h-full w-full scale-[1.85] object-cover"
        />
      ) : (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <rect width="64" height="64" fill="#12181A" />
          <circle cx="32" cy="32" r="16" fill="#2DD4BF" fillOpacity="0.25" stroke="#D4AF37" strokeWidth="2" />
        </svg>
      )}
    </div>
  );
};
