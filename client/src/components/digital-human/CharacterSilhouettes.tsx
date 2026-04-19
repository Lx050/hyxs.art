/**
 * CharacterSilhouettes — Premium ink-wash (水墨) style character portraits.
 * Each historical figure rendered as a layered, filled silhouette following
 * traditional Chinese aesthetics: 留白 (negative space), 水墨晕染 (ink gradients),
 * and character-specific decorative motifs.
 *
 * Design language: Shaanxi History Museum (陕西历史博物馆) inspired —
 * muted fills, layered opacity, calligraphic accents.
 */

interface SilhouetteProps {
  color: string;
  size: number;
}

/** Responsive SVG wrapper — auto-calculates width from viewBox aspect ratio */
function Sil({ color, size, children, vb = '0 0 200 320' }: SilhouetteProps & { children: React.ReactNode; vb?: string }) {
  const parts = vb.split(' ').map(Number);
  const aspect = (parts[2] || 200) / (parts[3] || 320);
  return (
    <svg
      width={size * aspect}
      height={size}
      viewBox={vb}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        overflow: 'visible',
        filter: `drop-shadow(0 0 6px ${color}50) drop-shadow(0 0 16px ${color}28) drop-shadow(0 0 36px ${color}12)`,
      }}
    >
      {children}
    </svg>
  );
}

// ─── 李白: 诗仙 · 举杯邀月 ────────────────────────────────

export function LiBaiSil({ color, size }: SilhouetteProps) {
  return (
    <Sil color={color} size={size}>
      <g>
        {/* 月 — background moon */}
        <circle cx="158" cy="42" r="30" fill={color} opacity="0.05" />
        <circle cx="158" cy="42" r="22" fill={color} opacity="0.04" />
        {/* Ink wash atmosphere */}
        <ellipse cx="100" cy="200" rx="68" ry="110" fill={color} opacity="0.03" />

        {/* ── Filled body silhouette ── */}
        <path d="M100 58 Q87 60 78 72 Q66 90 60 120 Q54 155 50 200 Q47 240 44 280 L36 316 L60 318 Q64 278 70 248 Q78 228 92 218 L100 288 L108 218 Q122 228 130 248 Q136 278 140 318 L164 316 L156 280 Q153 240 150 200 Q146 155 140 120 Q134 90 122 72 Q113 60 100 58Z"
          fill={color} opacity="0.30" />

        {/* Head + hair bun (发髻) */}
        <ellipse cx="100" cy="38" rx="18" ry="22" fill={color} opacity="0.40" />
        <path d="M90 18 Q95 4 100 10 Q105 4 110 18" fill={color} opacity="0.35" />
        <path d="M88 24 Q100 14 112 24" stroke={color} strokeWidth="1.5" opacity="0.4" fill="none" />

        {/* Outer robe — left shoulder */}
        <path d="M78 72 Q56 82 44 105 Q38 122 42 145 L60 135 Q66 112 72 95Z"
          fill={color} opacity="0.20" />
        {/* Outer robe — right shoulder */}
        <path d="M122 72 Q144 82 156 105 Q162 122 158 145 L140 135 Q134 112 128 95Z"
          fill={color} opacity="0.20" />

        {/* Left arm raised — 举杯 */}
        <path d="M72 92 Q52 72 40 55 Q36 48 32 40"
          stroke={color} strokeWidth="3.5" strokeLinecap="round" opacity="0.40" fill="none" />
        {/* Flowing left sleeve */}
        <path d="M52 68 Q42 60 34 52 Q28 48 22 52 Q18 58 24 64 Q32 68 42 72"
          fill={color} opacity="0.15" />
        {/* Wine cup (酒杯) */}
        <path d="M24 34 L40 34 L37 46 L27 46Z" fill={color} opacity="0.35" />
        <path d="M27 34 L30 26 Q32 22 35 26 L38 34" fill={color} opacity="0.22" />
        {/* Wine splash dots */}
        <circle cx="28" cy="28" r="2.5" fill={color} opacity="0.15" />
        <circle cx="36" cy="25" r="1.8" fill={color} opacity="0.12" />

        {/* Right arm — relaxed with flowing sleeve */}
        <path d="M128 92 Q148 98 162 92 Q172 86 180 92"
          stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.38" fill="none" />
        <path d="M162 88 Q172 80 184 85 Q188 92 180 98 Q172 95 164 92"
          fill={color} opacity="0.14" />

        {/* Cross collar (交领) */}
        <path d="M90 62 L100 82 L110 62" stroke={color} strokeWidth="2" opacity="0.28" fill="none" />
        {/* Belt sash (玉带) */}
        <path d="M78 125 L122 125" stroke={color} strokeWidth="3" opacity="0.28" />
        {/* Flowing sash tail */}
        <path d="M122 125 Q138 130 142 152 Q144 168 136 178 Q132 170 134 155 Q132 140 122 130"
          fill={color} opacity="0.12" />

        {/* Inner robe fold lines */}
        <path d="M86 135 Q90 180 86 230" stroke={color} strokeWidth="1" opacity="0.14" fill="none" />
        <path d="M114 135 Q110 180 114 230" stroke={color} strokeWidth="1" opacity="0.14" fill="none" />

        {/* Robe hem */}
        <path d="M36 316 Q55 310 80 314 Q100 318 120 314 Q145 310 164 316"
          stroke={color} strokeWidth="1.2" opacity="0.15" fill="none" />

        {/* Ink dots — 意境 */}
        <circle cx="22" cy="285" r="4" fill={color} opacity="0.04" />
        <circle cx="178" cy="268" r="5" fill={color} opacity="0.035" />
      </g>
    </Sil>
  );
}

// ─── 杜甫: 诗圣 · 忧国忧民 ────────────────────────────────

export function DuFuSil({ color, size }: SilhouetteProps) {
  return (
    <Sil color={color} size={size}>
      <g>
        {/* Rain — subtle atmosphere */}
        {[28, 58, 88, 128, 158, 175].map((x, i) => (
          <line key={i} x1={x} y1={8 + i * 10} x2={x - 4} y2={28 + i * 10}
            stroke={color} strokeWidth="0.7" opacity="0.05" />
        ))}
        <ellipse cx="100" cy="195" rx="62" ry="105" fill={color} opacity="0.03" />

        {/* 幞头 — official hat */}
        <path d="M66 28 L134 28 L130 14 L70 14Z" fill={color} opacity="0.30" />
        {/* Hat wings (展角) */}
        <path d="M66 28 Q52 20 44 24 Q38 28 42 34" stroke={color} strokeWidth="2.5" opacity="0.22" fill="none" />
        <path d="M134 28 Q148 20 156 24 Q162 28 158 34" stroke={color} strokeWidth="2.5" opacity="0.22" fill="none" />

        {/* Head */}
        <ellipse cx="100" cy="44" rx="17" ry="20" fill={color} opacity="0.42" />

        {/* Body — slightly hunched, scholarly sorrow */}
        <path d="M100 64 Q86 68 76 80 Q64 96 58 128 Q52 165 48 210 Q46 248 44 286 L38 318 L62 318 Q66 282 72 252 Q80 232 94 222 L100 292 L106 222 Q120 232 128 252 Q134 282 138 318 L162 318 L156 286 Q154 248 152 210 Q148 165 142 128 Q136 96 124 80 Q114 68 100 64Z"
          fill={color} opacity="0.30" />

        {/* Robe shoulders — wide, dignified */}
        <path d="M76 80 Q55 90 46 112 Q40 130 44 150 L62 140 Q66 118 74 100Z"
          fill={color} opacity="0.20" />
        <path d="M124 80 Q145 90 154 112 Q160 130 156 150 L138 140 Q134 118 126 100Z"
          fill={color} opacity="0.20" />

        {/* Clasped hands — 忧思 pose */}
        <path d="M62 140 Q72 148 88 146 Q94 145 100 144 Q106 145 112 146 Q128 148 138 140"
          stroke={color} strokeWidth="2.5" opacity="0.32" fill="none" />
        <ellipse cx="100" cy="148" rx="16" ry="7" fill={color} opacity="0.22" />

        {/* Cross collar */}
        <path d="M90 68 L100 88 L110 68" stroke={color} strokeWidth="1.8" opacity="0.25" fill="none" />

        {/* Inner robe folds */}
        <path d="M88 72 L84 148" stroke={color} strokeWidth="1" opacity="0.14" fill="none" />
        <path d="M112 72 L116 148" stroke={color} strokeWidth="1" opacity="0.14" fill="none" />

        {/* Robe bottom folds */}
        <path d="M58 248 Q80 242 100 248 Q120 242 142 248" stroke={color} strokeWidth="1" opacity="0.12" fill="none" />

        {/* Ink spots */}
        <circle cx="28" cy="296" r="5" fill={color} opacity="0.035" />
        <circle cx="172" cy="278" r="4" fill={color} opacity="0.04" />
      </g>
    </Sil>
  );
}

// ─── 苏轼: 东坡居士 · 豁达不羁 ─────────────────────────────

export function SuShiSil({ color, size }: SilhouetteProps) {
  return (
    <Sil color={color} size={size}>
      <g>
        {/* Waves — 赤壁 atmosphere */}
        <path d="M10 300 Q30 290 50 298 Q70 306 90 296 Q110 286 130 296 Q150 306 170 296 Q190 286 200 292"
          stroke={color} strokeWidth="1" opacity="0.05" fill="none" />
        <ellipse cx="100" cy="195" rx="65" ry="108" fill={color} opacity="0.03" />

        {/* Scholar hat (东坡帽) */}
        <path d="M78 22 Q100 8 122 22" fill={color} opacity="0.28" />
        <path d="M78 22 L122 22" stroke={color} strokeWidth="2" opacity="0.30" />

        {/* Head — round, full */}
        <ellipse cx="100" cy="40" rx="19" ry="22" fill={color} opacity="0.42" />

        {/* Body — stockier build, carefree stance */}
        <path d="M100 62 Q85 65 74 78 Q60 98 55 130 Q48 168 45 212 Q43 252 40 290 L34 318 L58 318 Q62 285 68 258 Q76 238 92 228 L100 295 L108 228 Q124 238 132 258 Q138 285 142 318 L166 318 L160 290 Q157 252 155 212 Q152 168 145 130 Q140 98 126 78 Q115 65 100 62Z"
          fill={color} opacity="0.30" />

        {/* Broad robe shoulders — 豪放 */}
        <path d="M74 78 Q50 88 40 115 Q34 135 38 158 L58 146 Q62 122 70 102Z"
          fill={color} opacity="0.22" />
        <path d="M126 78 Q150 88 160 115 Q166 135 162 158 L142 146 Q138 122 130 102Z"
          fill={color} opacity="0.22" />

        {/* Left arm raised — carefree gesture */}
        <path d="M58 146 Q38 125 28 100 Q24 88 20 76"
          stroke={color} strokeWidth="3.5" strokeLinecap="round" opacity="0.38" fill="none" />
        {/* Left sleeve flowing */}
        <path d="M36 120 Q26 108 20 96 Q14 88 8 90 Q4 96 10 104 Q18 112 28 118"
          fill={color} opacity="0.14" />

        {/* Right arm — holding fan/brush */}
        <path d="M142 146 Q155 158 162 172"
          stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.35" fill="none" />
        {/* Fan (折扇) */}
        <path d="M162 172 L172 160 L168 155 L158 168Z" fill={color} opacity="0.28" />
        <path d="M168 158 L176 148 L174 145" stroke={color} strokeWidth="1" opacity="0.20" fill="none" />

        {/* Cross collar */}
        <path d="M90 66 L100 86 L110 66" stroke={color} strokeWidth="1.8" opacity="0.25" fill="none" />
        {/* Belt */}
        <path d="M74 135 L126 135" stroke={color} strokeWidth="3" opacity="0.25" />
        {/* Sash flowing */}
        <path d="M74 135 Q56 142 48 162 Q44 178 52 188 Q56 180 54 165 Q56 148 72 140"
          fill={color} opacity="0.11" />

        {/* Robe fold */}
        <path d="M88 142 Q92 190 88 240" stroke={color} strokeWidth="1" opacity="0.12" fill="none" />
        <path d="M112 142 Q108 190 112 240" stroke={color} strokeWidth="1" opacity="0.12" fill="none" />
      </g>
    </Sil>
  );
}

// ─── 王维: 诗佛 · 空山禅意 ──────────────────────────────────

export function WangWeiSil({ color, size }: SilhouetteProps) {
  return (
    <Sil color={color} size={size} vb="0 0 240 320">
      <g>
        {/* Mountain silhouettes — background */}
        <path d="M0 290 L40 230 L80 290" fill={color} opacity="0.04" />
        <path d="M160 290 L210 215 L250 290" fill={color} opacity="0.035" />
        <path d="M60 290 L110 240 L160 290" fill={color} opacity="0.025" />
        {/* Bamboo suggestion */}
        <path d="M220 120 L218 280" stroke={color} strokeWidth="1.5" opacity="0.04" />
        <path d="M218 150 Q228 140 232 146" stroke={color} strokeWidth="1" opacity="0.04" fill="none" />
        <path d="M218 185 Q228 175 234 182" stroke={color} strokeWidth="1" opacity="0.03" fill="none" />

        {/* Ink atmosphere */}
        <ellipse cx="120" cy="180" rx="80" ry="100" fill={color} opacity="0.03" />

        {/* Head + topknot */}
        <ellipse cx="120" cy="52" rx="17" ry="21" fill={color} opacity="0.42" />
        <path d="M114 34 Q120 20 126 34" fill={color} opacity="0.35" />

        {/* Seated body */}
        <path d="M120 73 Q106 78 96 92 Q86 110 84 135 L84 160 Q90 168 104 175 L120 180 L136 175 Q150 168 156 160 L156 135 Q154 110 144 92 Q134 78 120 73Z"
          fill={color} opacity="0.30" />

        {/* Robe drape — seated spread */}
        <path d="M96 92 Q72 100 60 118 Q52 132 56 148 L76 140 Q80 122 88 108Z"
          fill={color} opacity="0.20" />
        <path d="M144 92 Q168 100 180 118 Q188 132 184 148 L164 140 Q160 122 152 108Z"
          fill={color} opacity="0.20" />

        {/* Left arm — resting on knee */}
        <path d="M76 140 Q68 152 60 168 Q56 178 58 188"
          stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.35" fill="none" />

        {/* Right arm — on guqin */}
        <path d="M164 140 Q172 155 182 162 Q188 165 196 162"
          stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.35" fill="none" />

        {/* Guqin (古琴) */}
        <path d="M168 165 Q188 162 218 160" stroke={color} strokeWidth="2.5" opacity="0.25" />
        <path d="M168 170 Q188 168 218 166" stroke={color} strokeWidth="1" opacity="0.15" />
        {/* Guqin bridge detail */}
        <ellipse cx="192" cy="163" rx="3" ry="1.5" fill={color} opacity="0.18" />

        {/* Cross collar */}
        <path d="M112 76 L120 95 L128 76" stroke={color} strokeWidth="1.5" opacity="0.22" fill="none" />

        {/* Crossed legs */}
        <path d="M104 175 Q78 192 52 210 Q42 220 52 228 Q62 225 70 218"
          fill={color} opacity="0.22" />
        <path d="M136 175 Q162 192 188 210 Q198 220 188 228 Q178 225 170 218"
          fill={color} opacity="0.22" />

        {/* Sitting mat / 蒲团 */}
        <ellipse cx="120" cy="232" rx="75" ry="10" fill={color} opacity="0.08" />
        <path d="M45 232 Q120 244 195 232" stroke={color} strokeWidth="1" opacity="0.10" fill="none" />

        {/* Cloud wisps — 禅意 */}
        <path d="M15 265 Q25 258 38 262 Q45 258 55 264" stroke={color} strokeWidth="1" opacity="0.04" fill="none" />
      </g>
    </Sil>
  );
}

// ─── 辛弃疾: 词宗豪侠 · 醉里挑灯看剑 ──────────────────────

export function XinQijiSil({ color, size }: SilhouetteProps) {
  return (
    <Sil color={color} size={size}>
      <g>
        {/* Camp fire glow — background */}
        <ellipse cx="168" cy="290" rx="20" ry="12" fill={color} opacity="0.04" />
        <ellipse cx="100" cy="200" rx="65" ry="108" fill={color} opacity="0.03" />

        {/* Head */}
        <ellipse cx="100" cy="36" rx="18" ry="21" fill={color} opacity="0.42" />
        {/* Warrior headband (抹额) */}
        <path d="M80 32 L120 32" stroke={color} strokeWidth="3.5" opacity="0.30" />
        <path d="M120 32 Q132 28 140 34 Q145 38 142 42" stroke={color} strokeWidth="2" opacity="0.22" fill="none" />
        {/* Headband tail flowing */}
        <path d="M140 36 Q148 32 155 38 Q158 44 152 46" fill={color} opacity="0.10" />

        {/* Body — warrior stance */}
        <path d="M100 58 Q86 62 76 74 Q64 92 58 122 Q52 158 48 202 Q46 244 42 282 L36 318 L62 318 Q66 280 72 252 Q80 232 94 222 L100 290 L106 222 Q120 232 128 252 Q134 280 138 318 L164 318 L158 282 Q156 244 152 202 Q148 158 142 122 Q136 92 124 74 Q114 62 100 58Z"
          fill={color} opacity="0.32" />

        {/* Armor / robe layers */}
        <path d="M76 74 Q54 82 42 108 Q36 128 40 148 L58 138 Q64 116 72 98Z"
          fill={color} opacity="0.22" />
        <path d="M124 74 Q146 82 158 108 Q164 128 160 148 L142 138 Q136 116 128 98Z"
          fill={color} opacity="0.22" />

        {/* Left arm — holding sword HIGH */}
        <path d="M58 138 Q40 118 30 92 Q26 78 24 62"
          stroke={color} strokeWidth="3.5" strokeLinecap="round" opacity="0.42" fill="none" />
        {/* Sword (剑) — raised */}
        <path d="M24 62 L18 10" stroke={color} strokeWidth="3" opacity="0.45" strokeLinecap="round" />
        {/* Sword guard (剑格) */}
        <path d="M14 64 L34 58" stroke={color} strokeWidth="2.5" opacity="0.35" />
        {/* Sword tip gleam */}
        <path d="M16 12 L18 2 L20 12" fill={color} opacity="0.30" />

        {/* Right arm — fist at side */}
        <path d="M142 138 Q155 150 162 162"
          stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.35" fill="none" />

        {/* Cape flowing behind */}
        <path d="M112 62 Q145 56 165 72 Q175 86 172 108 Q168 128 160 140 Q155 120 158 100 Q158 82 148 68 Q138 60 120 62"
          fill={color} opacity="0.12" />

        {/* Cross collar */}
        <path d="M90 62 L100 82 L110 62" stroke={color} strokeWidth="1.8" opacity="0.25" fill="none" />
        {/* Belt */}
        <path d="M78 128 L122 128" stroke={color} strokeWidth="3" opacity="0.25" />

        {/* Wide leg stance */}
        <path d="M42 282 Q60 278 80 284 Q100 290 120 284 Q140 278 158 282"
          stroke={color} strokeWidth="1" opacity="0.12" fill="none" />
      </g>
    </Sil>
  );
}

// ─── 李清照: 千古第一才女 · 婉约清丽 ───────────────────────

export function LiQingzhaoSil({ color, size }: SilhouetteProps) {
  return (
    <Sil color={color} size={size}>
      <g>
        {/* Plum blossom petals — floating */}
        <circle cx="168" cy="82" r="3" fill={color} opacity="0.06" />
        <circle cx="175" cy="95" r="2.5" fill={color} opacity="0.05" />
        <circle cx="162" cy="105" r="2" fill={color} opacity="0.04" />
        <ellipse cx="100" cy="200" rx="60" ry="108" fill={color} opacity="0.03" />

        {/* Elaborate hairstyle (发髻) */}
        <path d="M84 18 Q90 4 100 12 Q110 4 116 18" fill={color} opacity="0.35" />
        <path d="M116 18 Q122 10 118 22" fill={color} opacity="0.25" />
        {/* Hairpin (步摇) — delicate */}
        <path d="M112 10 Q122 4 130 8" stroke={color} strokeWidth="1.5" opacity="0.30" fill="none" />
        <circle cx="130" cy="8" r="3" fill={color} opacity="0.20" />
        <path d="M130 8 L135 14" stroke={color} strokeWidth="0.8" opacity="0.18" />
        <circle cx="135" cy="14" r="1.5" fill={color} opacity="0.15" />

        {/* Head — refined, smaller */}
        <ellipse cx="100" cy="34" rx="16" ry="20" fill={color} opacity="0.42" />

        {/* Slender body — graceful S-curve */}
        <path d="M100 54 Q88 58 80 68 Q70 84 66 112 Q62 148 58 196 Q56 238 54 276 L48 318 L68 318 Q72 282 76 254 Q82 236 94 226 L100 295 L106 226 Q118 236 124 254 Q128 282 132 318 L152 318 L146 276 Q144 238 142 196 Q138 148 134 112 Q130 84 120 68 Q112 58 100 54Z"
          fill={color} opacity="0.28" />

        {/* Robe — elegant curves, narrower */}
        <path d="M80 68 Q62 76 54 98 Q48 116 52 136 L66 128 Q70 108 76 90Z"
          fill={color} opacity="0.18" />
        <path d="M120 68 Q138 76 146 98 Q152 116 148 136 L134 128 Q130 108 124 90Z"
          fill={color} opacity="0.18" />

        {/* Left arm — 水袖 (water sleeve) flowing */}
        <path d="M66 128 Q50 142 38 158 Q32 168 28 178"
          stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.35" fill="none" />
        {/* Flowing water sleeve — 飘逸 */}
        <path d="M38 155 Q28 162 20 158 Q12 152 8 158 Q4 166 12 172 Q22 176 32 168 Q38 162 42 155"
          fill={color} opacity="0.12" />
        <path d="M28 175 Q18 182 12 178 Q6 172 2 180 Q-2 188 8 192 Q18 194 24 186"
          fill={color} opacity="0.08" />

        {/* Right arm — holding flower branch (花枝) */}
        <path d="M134 128 Q145 118 152 108 Q156 100 158 92"
          stroke={color} strokeWidth="2.5" strokeLinecap="round" opacity="0.35" fill="none" />
        {/* Flower (梅花) */}
        <circle cx="158" cy="88" r="5" stroke={color} strokeWidth="1.5" opacity="0.25" fill="none" />
        <circle cx="158" cy="88" r="2" fill={color} opacity="0.20" />
        {/* Stem */}
        <path d="M156 94 L152 108" stroke={color} strokeWidth="1" opacity="0.18" fill="none" />

        {/* Cross collar — V-neck, feminine */}
        <path d="M92 58 L100 78 L108 58" stroke={color} strokeWidth="1.5" opacity="0.22" fill="none" />

        {/* Long skirt folds (裙摆) */}
        <path d="M88 140 Q92 200 86 260" stroke={color} strokeWidth="0.8" opacity="0.10" fill="none" />
        <path d="M112 140 Q108 200 114 260" stroke={color} strokeWidth="0.8" opacity="0.10" fill="none" />
        <path d="M80 200 Q90 195 100 200 Q110 195 120 200" stroke={color} strokeWidth="0.8" opacity="0.08" fill="none" />
        {/* Skirt hem — wider, flowing */}
        <path d="M48 318 Q70 310 90 314 Q100 318 110 314 Q130 310 152 318"
          stroke={color} strokeWidth="1.2" opacity="0.12" fill="none" />
      </g>
    </Sil>
  );
}

// ─── 岳飞: 精忠报国 · 铁甲将军 ─────────────────────────────

export function YueFeiSil({ color, size }: SilhouetteProps) {
  return (
    <Sil color={color} size={size}>
      <g>
        <ellipse cx="100" cy="195" rx="65" ry="108" fill={color} opacity="0.03" />

        {/* Helmet (兜鍪) */}
        <path d="M76 24 Q100 4 124 24 L120 32 L80 32Z" fill={color} opacity="0.30" />
        {/* Helmet plume */}
        <path d="M100 4 L100 -12" stroke={color} strokeWidth="2" opacity="0.28" />
        <path d="M96 -10 L100 -18 L104 -10" fill={color} opacity="0.22" />

        {/* Head */}
        <ellipse cx="100" cy="40" rx="17" ry="16" fill={color} opacity="0.42" />

        {/* Armored body — heavier, broader */}
        <path d="M100 56 Q82 60 72 72 Q58 92 54 125 Q50 162 46 208 Q44 248 40 284 L34 318 L60 318 Q64 282 70 254 Q78 234 94 224 L100 292 L106 224 Q122 234 130 254 Q136 282 140 318 L166 318 L160 284 Q158 248 154 208 Q150 162 146 125 Q142 92 128 72 Q118 60 100 56Z"
          fill={color} opacity="0.32" />

        {/* Shoulder armor (肩甲) — angular */}
        <path d="M72 72 Q48 65 38 76 L42 90 Q50 82 62 80 L72 86Z"
          fill={color} opacity="0.28" />
        <path d="M128 72 Q152 65 162 76 L158 90 Q150 82 138 80 L128 86Z"
          fill={color} opacity="0.28" />

        {/* Armor plate lines (甲片) */}
        <path d="M82 96 L118 96" stroke={color} strokeWidth="1.5" opacity="0.18" />
        <path d="M84 112 L116 112" stroke={color} strokeWidth="1.5" opacity="0.16" />
        <path d="M86 128 L114 128" stroke={color} strokeWidth="1.5" opacity="0.14" />
        {/* Armor center detail */}
        <path d="M95 80 L100 96 L105 80" stroke={color} strokeWidth="1.2" opacity="0.20" fill="none" />

        {/* Belt — armor waist */}
        <path d="M74 140 L126 140" stroke={color} strokeWidth="3.5" opacity="0.28" />

        {/* Left arm — holding spear (岳家枪) */}
        <path d="M42 90 Q32 108 24 135 Q20 152 18 168"
          stroke={color} strokeWidth="3.5" strokeLinecap="round" opacity="0.38" fill="none" />
        {/* Spear shaft */}
        <path d="M18 168 L8 -5" stroke={color} strokeWidth="2.5" opacity="0.35" />
        {/* Spear tip (枪头) */}
        <path d="M3 -2 L8 -20 L13 -2" fill={color} opacity="0.35" />
        <path d="M5 0 L11 0" stroke={color} strokeWidth="1.5" opacity="0.25" />

        {/* Right arm — on hip */}
        <path d="M158 90 Q165 108 170 125 Q172 132 168 138"
          stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.35" fill="none" />

        {/* 帅旗 — battle standard on back */}
        <path d="M112 60 L116 -8" stroke={color} strokeWidth="1.5" opacity="0.22" />
        <path d="M116 -8 L140 -2 L116 4" fill={color} opacity="0.12" />
        {/* Flag tassel */}
        <path d="M140 -2 Q144 2 142 8" stroke={color} strokeWidth="0.8" opacity="0.10" fill="none" />

        {/* Leg armor lines */}
        <path d="M82 200 L86 180" stroke={color} strokeWidth="1" opacity="0.10" />
        <path d="M118 200 L114 180" stroke={color} strokeWidth="1" opacity="0.10" />
      </g>
    </Sil>
  );
}

// ─── 霍去病: 骠骑将军 · 纵马漠北 ───────────────────────────

export function HuoQuBingSil({ color, size }: SilhouetteProps) {
  return (
    <Sil color={color} size={size} vb="0 0 300 320">
      <g>
        {/* Desert dust — atmosphere */}
        <ellipse cx="150" cy="260" rx="120" ry="40" fill={color} opacity="0.03" />
        <path d="M20 285 Q80 275 150 282 Q220 275 280 285" stroke={color} strokeWidth="1" opacity="0.04" fill="none" />

        {/* ── Horse ── */}
        {/* Horse body — filled mass */}
        <path d="M90 138 Q120 125 170 128 Q210 132 230 140 Q240 148 238 162 L235 178 Q225 192 210 195 L90 192 Q70 188 65 175 L68 158 Q72 145 90 138Z"
          fill={color} opacity="0.28" />

        {/* Horse head */}
        <path d="M62 128 Q48 112 40 118 Q32 125 38 135 Q42 140 55 140 L68 136"
          fill={color} opacity="0.32" />
        {/* Horse eye */}
        <circle cx="46" cy="124" r="2" fill={color} opacity="0.25" />
        {/* Ears */}
        <path d="M48 112 L44 98" stroke={color} strokeWidth="2" opacity="0.28" strokeLinecap="round" />
        <path d="M55 112 L56 100" stroke={color} strokeWidth="2" opacity="0.25" strokeLinecap="round" />
        {/* Horse neck */}
        <path d="M62 128 Q72 118 85 130" fill={color} opacity="0.24" />
        <path d="M55 140 Q68 142 82 138" fill={color} opacity="0.20" />
        {/* Mane */}
        <path d="M65 118 Q75 110 88 122" stroke={color} strokeWidth="1.5" opacity="0.15" fill="none" />
        <path d="M72 114 Q82 106 92 118" stroke={color} strokeWidth="1" opacity="0.10" fill="none" />

        {/* Horse legs — galloping */}
        <path d="M95 192 Q88 228 72 268" stroke={color} strokeWidth="4" strokeLinecap="round" opacity="0.30" fill="none" />
        <path d="M115 194 Q110 232 96 270" stroke={color} strokeWidth="3.5" strokeLinecap="round" opacity="0.25" fill="none" />
        <path d="M195 194 Q200 228 212 268" stroke={color} strokeWidth="4" strokeLinecap="round" opacity="0.30" fill="none" />
        <path d="M218 192 Q225 225 240 262" stroke={color} strokeWidth="3.5" strokeLinecap="round" opacity="0.25" fill="none" />
        {/* Hooves — dust kick */}
        <circle cx="70" cy="272" r="3" fill={color} opacity="0.10" />
        <circle cx="242" cy="265" r="4" fill={color} opacity="0.08" />

        {/* Horse tail — flowing */}
        <path d="M235 158 Q250 165 260 185 Q268 200 262 215 Q256 225 248 220"
          stroke={color} strokeWidth="2.5" opacity="0.20" fill="none" />
        <path d="M238 162 Q255 170 264 192 Q270 208 265 222"
          stroke={color} strokeWidth="1.5" opacity="0.12" fill="none" />

        {/* ── Rider ── */}
        {/* Rider head */}
        <ellipse cx="145" cy="52" rx="16" ry="19" fill={color} opacity="0.42" />
        {/* Helmet plume */}
        <path d="M145 34 Q152 22 160 30" fill={color} opacity="0.25" />
        <path d="M155 26 Q162 18 165 28" fill={color} opacity="0.15" />

        {/* Rider body */}
        <path d="M145 72 Q132 76 124 88 Q118 102 118 118 Q120 130 130 138 L145 142 L160 138 Q170 130 172 118 Q172 102 166 88 Q158 76 145 72Z"
          fill={color} opacity="0.30" />

        {/* Rider left arm — holding reins */}
        <path d="M124 88 Q108 98 95 115 Q88 125 82 138"
          stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.35" fill="none" />
        {/* Reins */}
        <path d="M82 138 Q68 135 55 138" stroke={color} strokeWidth="1.5" opacity="0.18" fill="none" />

        {/* Rider right arm — weapon raised! */}
        <path d="M166 88 Q180 72 190 52 Q195 42 198 32"
          stroke={color} strokeWidth="3.5" strokeLinecap="round" opacity="0.40" fill="none" />
        {/* Weapon (戟) */}
        <path d="M198 32 L204 5" stroke={color} strokeWidth="3" opacity="0.42" strokeLinecap="round" />
        <path d="M200 8 L210 15 L204 5" fill={color} opacity="0.30" />

        {/* Rider legs on horse */}
        <path d="M130 138 Q118 148 110 162" stroke={color} strokeWidth="2.5" opacity="0.25" fill="none" />
        <path d="M160 138 Q172 148 180 162" stroke={color} strokeWidth="2.5" opacity="0.25" fill="none" />

        {/* Cape flying behind */}
        <path d="M155 75 Q178 68 198 78 Q212 92 208 115 Q205 132 195 142 Q192 125 196 108 Q195 90 185 78 Q172 70 158 72"
          fill={color} opacity="0.10" />
      </g>
    </Sil>
  );
}

// ─── 花木兰: 代父从军 · 巾帼英雄 ───────────────────────────

export function HuaMulanSil({ color, size }: SilhouetteProps) {
  return (
    <Sil color={color} size={size}>
      <g>
        {/* Floating petals — 木兰花 */}
        <ellipse cx="165" cy="72" rx="3" ry="2" fill={color} opacity="0.06" transform="rotate(-30 165 72)" />
        <ellipse cx="172" cy="92" rx="2.5" ry="1.8" fill={color} opacity="0.05" transform="rotate(15 172 92)" />
        <ellipse cx="158" cy="58" rx="2" ry="1.5" fill={color} opacity="0.04" transform="rotate(-45 158 58)" />
        <ellipse cx="100" cy="195" rx="62" ry="108" fill={color} opacity="0.03" />

        {/* Head */}
        <ellipse cx="100" cy="36" rx="16" ry="20" fill={color} opacity="0.42" />
        {/* Warrior hairstyle — tied up high */}
        <path d="M88 18 Q95 6 102 12 Q108 6 112 18" fill={color} opacity="0.35" />
        <path d="M100 6 L100 -2" stroke={color} strokeWidth="2" opacity="0.28" strokeLinecap="round" />
        {/* Hair ribbon */}
        <path d="M100 -2 Q108 -6 112 0 Q108 4 104 0" fill={color} opacity="0.15" />

        {/* Body — athletic, feminine but armored */}
        <path d="M100 56 Q88 60 78 70 Q66 88 62 116 Q58 150 54 198 Q52 238 50 278 L44 318 L66 318 Q70 280 76 252 Q82 234 94 224 L100 290 L106 224 Q118 234 124 252 Q130 280 134 318 L156 318 L150 278 Q148 238 146 198 Q142 150 138 116 Q134 88 122 70 Q112 60 100 56Z"
          fill={color} opacity="0.30" />

        {/* Light armor + robe */}
        <path d="M78 70 Q58 78 48 100 Q42 118 46 138 L62 130 Q66 110 74 92Z"
          fill={color} opacity="0.20" />
        <path d="M122 70 Q142 78 152 100 Q158 118 154 138 L138 130 Q134 110 126 92Z"
          fill={color} opacity="0.20" />

        {/* Belt — 战甲腰带 */}
        <path d="M76 130 L124 130" stroke={color} strokeWidth="3.5" opacity="0.28" />
        {/* Belt buckle */}
        <rect x="94" y="126" width="12" height="8" rx="2" fill={color} opacity="0.18" />

        {/* Left arm — sword across body */}
        <path d="M62 130 Q48 142 38 158 Q32 168 28 180"
          stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.38" fill="none" />
        {/* Sword (剑) at side */}
        <path d="M28 180 L22 240" stroke={color} strokeWidth="3" opacity="0.32" strokeLinecap="round" />
        {/* Sword guard */}
        <path d="M22 178 L34 182" stroke={color} strokeWidth="2" opacity="0.28" />
        {/* Sword tip */}
        <path d="M21 240 L22 252 L23 240" fill={color} opacity="0.22" />

        {/* Right arm — akimbo (confident pose) */}
        <path d="M138 130 Q152 138 160 148 Q164 155 158 160 Q152 155 148 148"
          stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.35" fill="none" />

        {/* Flowing sash from belt */}
        <path d="M124 130 Q142 136 148 155 Q150 172 142 182 Q138 174 140 158 Q138 142 128 135"
          fill={color} opacity="0.10" />

        {/* Cross collar */}
        <path d="M92 60 L100 78 L108 60" stroke={color} strokeWidth="1.5" opacity="0.22" fill="none" />

        {/* Armor detail lines */}
        <path d="M86 100 L114 100" stroke={color} strokeWidth="1" opacity="0.12" />
        <path d="M88 115 L112 115" stroke={color} strokeWidth="1" opacity="0.10" />
      </g>
    </Sil>
  );
}

// ─── 关羽: 武圣 · 青龙偃月 ─────────────────────────────────

export function GuanYuSil({ color, size }: SilhouetteProps) {
  return (
    <Sil color={color} size={size}>
      <g>
        {/* Wind lines — 义薄云天 atmosphere */}
        <path d="M165 120 Q175 118 185 122" stroke={color} strokeWidth="0.8" opacity="0.04" fill="none" />
        <path d="M170 132 Q182 128 192 134" stroke={color} strokeWidth="0.8" opacity="0.035" fill="none" />
        <ellipse cx="100" cy="195" rx="65" ry="110" fill={color} opacity="0.03" />

        {/* Crown (关帽 / 冕冠) — majestic */}
        <path d="M76 22 L124 22 L120 8 L80 8Z" fill={color} opacity="0.32" />
        <path d="M82 8 L86 -2 L114 -2 L118 8" fill={color} opacity="0.22" />
        {/* Crown center jewel */}
        <circle cx="100" cy="5" r="3" fill={color} opacity="0.25" />

        {/* Head — broad, powerful */}
        <ellipse cx="100" cy="38" rx="19" ry="20" fill={color} opacity="0.42" />

        {/* Long beard (美髯) — 关公标志 */}
        <path d="M90 52 Q86 80 82 115 Q80 135 78 148" stroke={color} strokeWidth="2" opacity="0.25" fill="none" />
        <path d="M96 55 Q93 82 90 118 Q88 138 88 152" stroke={color} strokeWidth="1.8" opacity="0.22" fill="none" />
        <path d="M104 55 Q102 80 100 115 Q98 135 98 148" stroke={color} strokeWidth="1.5" opacity="0.18" fill="none" />
        <path d="M110 52 Q108 78 106 108 Q105 125 106 135" stroke={color} strokeWidth="1.2" opacity="0.14" fill="none" />

        {/* Body — BROAD, powerful build */}
        <path d="M100 58 Q84 62 72 76 Q58 96 54 130 Q50 168 46 215 Q44 252 42 288 L36 318 L62 318 Q66 284 72 256 Q80 236 94 226 L100 294 L106 226 Q120 236 128 256 Q134 284 138 318 L164 318 L158 288 Q156 252 154 215 Q150 168 146 130 Q142 96 128 76 Q116 62 100 58Z"
          fill={color} opacity="0.32" />

        {/* Robe / light armor — broad shouldered */}
        <path d="M72 76 Q46 86 34 112 Q28 132 32 155 L54 145 Q58 122 66 100Z"
          fill={color} opacity="0.22" />
        <path d="M128 76 Q154 86 166 112 Q172 132 168 155 L146 145 Q142 122 134 100Z"
          fill={color} opacity="0.22" />

        {/* Right arm — holding 青龙偃月刀 */}
        <path d="M168 155 Q176 138 182 118 Q186 102 188 85"
          stroke={color} strokeWidth="3.5" strokeLinecap="round" opacity="0.40" fill="none" />

        {/* 青龙偃月刀 — Green Dragon Crescent Blade */}
        <path d="M188 85 L196 -20" stroke={color} strokeWidth="3.5" opacity="0.42" strokeLinecap="round" />
        {/* Crescent blade head (偃月) */}
        <path d="M188 -16 Q196 -38 208 -16 Q204 -10 200 -14 Q196 -22 192 -14 Q190 -10 188 -16Z"
          fill={color} opacity="0.32" />
        {/* Blade decorative ring */}
        <circle cx="194" cy="-8" r="4" stroke={color} strokeWidth="1.5" opacity="0.18" fill="none" />

        {/* Left arm — down, holding robe */}
        <path d="M54 145 Q42 158 36 175 Q34 185 38 192"
          stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.35" fill="none" />

        {/* Cross collar — military style */}
        <path d="M88 62 L100 85 L112 62" stroke={color} strokeWidth="2" opacity="0.25" fill="none" />
        {/* Armor/robe center line */}
        <path d="M100 85 L100 160" stroke={color} strokeWidth="1" opacity="0.12" fill="none" />

        {/* Belt */}
        <path d="M72 155 L128 155" stroke={color} strokeWidth="3.5" opacity="0.25" />

        {/* Robe hem — dignified */}
        <path d="M36 318 Q55 312 78 316 Q100 320 122 316 Q145 312 164 318"
          stroke={color} strokeWidth="1.2" opacity="0.12" fill="none" />
      </g>
    </Sil>
  );
}

// ─── Silhouette registry ─────────────────────────────────

type SilhouetteComponent = React.ComponentType<SilhouetteProps>;

const SILHOUETTE_MAP: Record<string, SilhouetteComponent> = {
  '李白': LiBaiSil,
  '杜甫': DuFuSil,
  '苏轼': SuShiSil,
  '王维': WangWeiSil,
  '辛弃疾': XinQijiSil,
  '李清照': LiQingzhaoSil,
  '岳飞': YueFeiSil,
  '霍去病': HuoQuBingSil,
  '花木兰': HuaMulanSil,
  '关羽': GuanYuSil,
};

export function CharacterSilhouette({ name, color, size }: { name: string; color: string; size: number }) {
  const Comp = SILHOUETTE_MAP[name];
  if (!Comp) return null;
  return <Comp color={color} size={size} />;
}
