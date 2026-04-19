/**
 * FloatingPoetryBg — Full-page floating poetry + swimming character apparitions.
 *
 * Features:
 * 1. 200+ classical Chinese poems across 10 characters, three visual depth layers
 * 2. Swimming character apparitions: each character's NAME is the main body,
 *    surrounded by orbiting "aura" attribute characters (忠/勇/义/剑/酒/月...)
 *    The whole entity glides across the screen like a fish in water —
 *    horizontal drift + vertical sine-wave + gentle body sway.
 *
 * Pure CSS @keyframes + minimal React state. pointer-events: none throughout.
 */
import { useState, useEffect, useMemo, useCallback } from 'react';
import { CharacterSilhouette } from './CharacterSilhouettes';

// ─── Per-character poetry + aura ─────────────────────────

interface CharPoetry {
  name: string;
  icon: string;
  accentColor: string;
  aura: string[];    // 6 attribute characters that orbit around the name
  poems: string[];
}

const CHARACTER_POEMS: CharPoetry[] = [
  {
    name: '李白', icon: '剑', accentColor: '#D4A76A',
    aura: ['剑', '酒', '月', '仙', '狂', '诗'],
    poems: [
      '举杯邀明月对影成三人',
      '飞流直下三千尺疑是银河落九天',
      '人生得意须尽欢莫使金樽空对月',
      '床前明月光疑是地上霜',
      '天生我材必有用千金散尽还复来',
      '长风破浪会有时直挂云帆济沧海',
      '仰天大笑出门去我辈岂是蓬蒿人',
      '古来圣贤皆寂寞惟有饮者留其名',
      '朝如青丝暮成雪人生几何',
      '抽刀断水水更流举杯消愁愁更愁',
      '两岸猿声啼不住轻舟已过万重山',
      '孤帆远影碧空尽唯见长江天际流',
      '故人西辞黄鹤楼烟花三月下扬州',
      '桃花潭水深千尺不及汪伦送我情',
      '云想衣裳花想容春风拂槛露华浓',
      '蜀道之难难于上青天',
      '明月出天山苍茫云海间',
      '相看两不厌只有敬亭山',
      '众鸟高飞尽孤云独去闲',
      '大鹏一日同风起扶摇直上九万里',
    ],
  },
  {
    name: '杜甫', icon: '吟', accentColor: '#8BAABB',
    aura: ['忧', '民', '泪', '圣', '史', '悲'],
    poems: [
      '国破山河在城春草木深',
      '无边落木萧萧下不尽长江滚滚来',
      '会当凌绝顶一览众山小',
      '随风潜入夜润物细无声',
      '感时花溅泪恨别鸟惊心',
      '烽火连三月家书抵万金',
      '出师未捷身先死长使英雄泪满襟',
      '安得广厦千万间大庇天下寒士俱欢颜',
      '风急天高猿啸哀渚清沙白鸟飞回',
      '星垂平野阔月涌大江流',
      '正是江南好风景落花时节又逢君',
      '白日放歌须纵酒青春作伴好还乡',
      '读书破万卷下笔如有神',
      '丛菊两开他日泪孤舟一系故园心',
      '露从今夜白月是故乡明',
      '细雨鱼儿出微风燕子斜',
      '好雨知时节当春乃发生',
      '窗含西岭千秋雪门泊东吴万里船',
      '留连戏蝶时时舞自在娇莺恰恰啼',
      '朱门酒肉臭路有冻死骨',
    ],
  },
  {
    name: '苏轼', icon: '词', accentColor: '#C85840',
    aura: ['豪', '旷', '才', '醉', '禅', '达'],
    poems: [
      '大江东去浪淘尽千古风流人物',
      '但愿人长久千里共婵娟',
      '竹外桃花三两枝春江水暖鸭先知',
      '不识庐山真面目只缘身在此山中',
      '人有悲欢离合月有阴晴圆缺',
      '欲把西湖比西子淡妆浓抹总相宜',
      '十年生死两茫茫不思量自难忘',
      '老夫聊发少年狂左牵黄右擎苍',
      '横看成岭侧成峰远近高低各不同',
      '明月几时有把酒问青天',
      '日啖荔枝三百颗不辞长作岭南人',
      '一蓑烟雨任平生',
      '回首向来萧瑟处归去也无风雨也无晴',
      '谁怕一蓑烟雨任平生',
      '莫听穿林打叶声何妨吟啸且徐行',
      '长恨此身非我有何时忘却营营',
      '拣尽寒枝不肯栖寂寞沙洲冷',
      '枝上柳绵吹又少天涯何处无芳草',
      '休对故人思故国且将新火试新茶',
      '世事一场大梦人生几度秋凉',
    ],
  },
  {
    name: '王维', icon: '禅', accentColor: '#7FB07F',
    aura: ['山', '水', '静', '空', '画', '禅'],
    poems: [
      '行到水穷处坐看云起时',
      '空山新雨后天气晚来秋',
      '明月松间照清泉石上流',
      '独在异乡为异客每逢佳节倍思亲',
      '红豆生南国春来发几枝',
      '大漠孤烟直长河落日圆',
      '劝君更尽一杯酒西出阳关无故人',
      '深林人不知明月来相照',
      '人闲桂花落夜静春山空',
      '月出惊山鸟时鸣春涧中',
      '返景入深林复照青苔上',
      '遥知兄弟登高处遍插茱萸少一人',
      '白云回望合青霭入看无',
      '江流天地外山色有无中',
      '荆溪白石出天寒红叶稀',
      '山中一夜雨树杪百重泉',
      '涧户寂无人纷纷开且落',
      '木末芙蓉花山中发红萼',
      '空山不见人但闻人语响',
      '松风吹解带山月照弹琴',
    ],
  },
  {
    name: '辛弃疾', icon: '戟', accentColor: '#C85840',
    aura: ['剑', '怒', '壮', '铁', '血', '志'],
    poems: [
      '醉里挑灯看剑梦回吹角连营',
      '蓦然回首那人却在灯火阑珊处',
      '千古兴亡多少事悠悠不尽长江滚滚流',
      '八百里分麾下炙五十弦翻塞外声',
      '想当年金戈铁马气吞万里如虎',
      '了却君王天下事赢得生前身后名',
      '可怜白发生',
      '明月别枝惊鹊清风半夜鸣蝉',
      '稻花香里说丰年听取蛙声一片',
      '少年不识愁滋味爱上层楼',
      '为赋新词强说愁',
      '西北望长安可怜无数山',
      '把吴钩看了栏杆拍遍无人会登临意',
      '楚天千里清秋水随天去秋无际',
      '落日楼头断鸿声里江南游子',
      '青山遮不住毕竟东流去',
      '江晚正愁余山深闻鹧鸪',
      '凭谁问廉颇老矣尚能饭否',
      '男儿到死心如铁看试手补天裂',
      '郁孤台下清江水中间多少行人泪',
    ],
  },
  {
    name: '李清照', icon: '花', accentColor: '#D4A76A',
    aura: ['愁', '花', '瘦', '雨', '梦', '泪'],
    poems: [
      '寻寻觅觅冷冷清清凄凄惨惨戚戚',
      '知否知否应是绿肥红瘦',
      '此情无计可消除才下眉头却上心头',
      '莫道不消魂帘卷西风人比黄花瘦',
      '生当作人杰死亦为鬼雄',
      '至今思项羽不肯过江东',
      '花自飘零水自流一种相思两处闲愁',
      '昨夜雨疏风骤浓睡不消残酒',
      '试问卷帘人却道海棠依旧',
      '常记溪亭日暮沉醉不知归路',
      '兴尽晚回舟误入藕花深处',
      '争渡争渡惊起一滩鸥鹭',
      '和羞走倚门回首却把青梅嗅',
      '东篱把酒黄昏后有暗香盈袖',
      '物是人非事事休欲语泪先流',
      '闻说双溪春尚好也拟泛轻舟',
      '只恐双溪舴艋舟载不动许多愁',
      '风住尘香花已尽日晚倦梳头',
      '梧桐更兼细雨到黄昏点点滴滴',
      '这次第怎一个愁字了得',
    ],
  },
  {
    name: '岳飞', icon: '忠', accentColor: '#7F3222',
    aura: ['忠', '怒', '血', '报', '国', '魂'],
    poems: [
      '怒发冲冠凭栏处潇潇雨歇',
      '三十功名尘与土八千里路云和月',
      '莫等闲白了少年头空悲切',
      '壮志饥餐胡虏肉笑谈渴饮匈奴血',
      '待从头收拾旧山河朝天阙',
      '靖康耻犹未雪臣子恨何时灭',
      '驾长车踏破贺兰山缺',
      '抬望眼仰天长啸壮怀激烈',
      '昨夜寒蛩不住鸣惊回千里梦',
      '已三更起来独自绕阶行',
      '人悄悄帘外月胧明',
      '白首为功名旧山松竹老阻归程',
      '欲将心事付瑶琴知音少弦断有谁听',
      '何日请缨提锐旅一鞭直渡清河洛',
      '却归来再续汉阳游骑黄鹤',
      '好水好山看不足马蹄催趁月明归',
      '功业追韩信文章匹贾生',
      '浩气贯长虹忠义薄云天',
      '精忠报国还我河山',
      '十年之功毁于一旦',
    ],
  },
  {
    name: '霍去病', icon: '骑', accentColor: '#B8924F',
    aura: ['战', '勇', '甲', '征', '威', '马'],
    poems: [
      '匈奴未灭何以家为',
      '金甲铁骑出长城胡尘未断黄河声',
      '封狼居胥饮马瀚海',
      '漠北风沙千里雪铁马冰河入梦来',
      '少年壮志凌云霄马踏匈奴万里遥',
      '龙城飞将今何在不教胡马度阴山',
      '但使龙城飞将在不教胡马度阴山',
      '秦时明月汉时关万里长征人未还',
      '黄沙百战穿金甲不破楼兰终不还',
      '醉卧沙场君莫笑古来征战几人回',
      '葡萄美酒夜光杯欲饮琵琶马上催',
      '塞下秋来风景异衡阳雁去无留意',
      '四面边声连角起千嶂里长烟落日孤城闭',
      '浊酒一杯家万里燕然未勒归无计',
      '将军百战死壮士十年归',
      '天山雪后海风寒横笛遍吹行路难',
      '碛里征人三十万一时回首月中看',
      '少小离家从军去胸怀家国万里行',
      '封侯非我意但愿海波平',
      '壮士一去兮不复还风萧萧兮易水寒',
    ],
  },
  {
    name: '花木兰', icon: '兰', accentColor: '#9B7AC8',
    aura: ['忠', '勇', '替', '巾', '帼', '兰'],
    poems: [
      '万里赴戎机关山度若飞',
      '唧唧复唧唧木兰当户织',
      '愿为市鞍马从此替爷征',
      '朔气传金柝寒光照铁衣',
      '将军百战死壮士十年归',
      '同行十二年不知木兰是女郎',
      '雄兔脚扑朔雌兔眼迷离',
      '双兔傍地走安能辨我是雄雌',
      '不闻爷娘唤女声但闻黄河流水鸣溅溅',
      '旦辞爷娘去暮宿黄河边',
      '不闻爷娘唤女声但闻燕山胡骑鸣啾啾',
      '万里赴戎机关山度若飞',
      '策勋十二转赏赐百千强',
      '开我东阁门坐我西阁床',
      '脱我战时袍著我旧时裳',
      '当窗理云鬓对镜帖花黄',
      '出门看火伴火伴皆惊忙',
      '巾帼不让须眉一片忠心报国恩',
      '替父从军十二载千古英名传四方',
      '谁说女子不如男一身戎装破敌关',
    ],
  },
  {
    name: '关羽', icon: '义', accentColor: '#7F3222',
    aura: ['义', '忠', '勇', '信', '武', '圣'],
    poems: [
      '忠义两字传颂万年',
      '过五关斩六将千里走单骑',
      '温酒斩华雄威震天下',
      '身在曹营心在汉义薄云天日月鉴',
      '刮骨疗毒谈笑风生',
      '桃园三结义生死不相离',
      '单刀赴会胆识过人',
      '水淹七军威震华夏',
      '义释曹操华容道上',
      '青龙偃月刀寒光照铁甲',
      '赤兔追风马千里不留行',
      '春秋一卷常在手忠义千秋照古今',
      '夜读春秋明大义秉烛达旦悟人生',
      '丹凤眼卧蚕眉面如重枣',
      '千里寻兄情义重五关斩将勇无双',
      '白马坡前斩颜良延津渡口诛文丑',
      '威镇华夏名扬四海',
      '义重如山情深似海',
      '千秋忠义千秋颂万古英名万古传',
      '一柄青龙偃月刀千古武圣美名扬',
    ],
  },
];

// Flatten + shuffle
const ALL_POEMS = CHARACTER_POEMS.flatMap(c => c.poems);

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── Poetry column generation (unchanged) ────────────────

interface ColumnDef {
  text: string;
  left: string;
  fontSize: number;
  opacity: number;
  duration: number;
  delay: number;
  font: string;
}

function generateColumnDefs(): ColumnDef[] {
  const defs: ColumnDef[] = [];
  const shuffled = shuffle(ALL_POEMS);
  let pIdx = 0;
  const next = () => shuffled[pIdx++ % shuffled.length];

  const layer1Count = 20;
  for (let i = 0; i < layer1Count; i++) {
    const jitter = (Math.random() - 0.5) * 2;
    defs.push({
      text: next(),
      left: `${((i + 0.5) / layer1Count) * 100 + jitter}%`,
      fontSize: 14,
      opacity: 0.02 + Math.random() * 0.015,
      duration: 45 + Math.random() * 25,
      delay: -Math.random() * 70,
      font: "'Noto Serif SC', serif",
    });
  }

  const layer2Count = 14;
  for (let i = 0; i < layer2Count; i++) {
    const jitter = (Math.random() - 0.5) * 3;
    defs.push({
      text: next(),
      left: `${((i + 0.5) / layer2Count) * 100 + jitter}%`,
      fontSize: 22,
      opacity: 0.03 + Math.random() * 0.015,
      duration: 55 + Math.random() * 25,
      delay: -Math.random() * 80,
      font: "'Ma Shan Zheng', cursive",
    });
  }

  const layer3Count = 6;
  for (let i = 0; i < layer3Count; i++) {
    const jitter = (Math.random() - 0.5) * 5;
    defs.push({
      text: next(),
      left: `${((i + 0.5) / layer3Count) * 100 + jitter}%`,
      fontSize: 36,
      opacity: 0.04 + Math.random() * 0.02,
      duration: 75 + Math.random() * 35,
      delay: -Math.random() * 110,
      font: "'Ma Shan Zheng', cursive",
    });
  }

  return defs;
}

// ─── Swimming Character Apparition ───────────────────────

type SwimDir = 'ltr' | 'rtl';

interface Apparition {
  id: number;
  char: CharPoetry;
  dir: SwimDir;
  yBand: number;     // vertical position band (0-1)
  scale: number;     // depth: 0.7 (far) to 1.2 (close)
  wavePeriod: number; // sine wave period in seconds
  swimDur: number;    // total swim duration in seconds
}

/**
 * Single swimming character:
 *   ┌─ swim-path (horizontal drift, full viewport width) ─────────────┐
 *   │  ┌─ swim-wave (vertical sine oscillation) ─────────────────────┐│
 *   │  │  ┌─ swim-sway (gentle body rotation) ──────────────────────┐││
 *   │  │  │   [aura ring: 6 orbiting attribute characters]          │││
 *   │  │  │   [center: character NAME in large calligraphy]         │││
 *   │  │  └─────────────────────────────────────────────────────────┘││
 *   │  └────────────────────────────────────────────────────────────┘│
 *   └────────────────────────────────────────────────────────────────┘
 */
function SwimmingApparition({ app }: { app: Apparition }) {
  const { char, dir, yBand, scale, wavePeriod, swimDur } = app;
  const isLtr = dir === 'ltr';

  const orbitRadius = 120 * scale;
  const containerSize = 340 * scale;
  const center = containerSize / 2;

  return (
    <div
      style={{
        position: 'absolute',
        top: `${15 + yBand * 55}%`,
        left: 0,
        right: 0,
        height: 0,
        pointerEvents: 'none',
      }}
    >
      {/* Layer 1: horizontal swim across viewport */}
      <div
        style={{
          position: 'absolute',
          animation: `${isLtr ? 'swim-ltr' : 'swim-rtl'} ${swimDur}s cubic-bezier(0.25, 0.1, 0.25, 1) forwards`,
          willChange: 'transform',
        }}
      >
        {/* Layer 2: vertical sine wave */}
        <div style={{ animation: `swim-wave ${wavePeriod}s ease-in-out infinite alternate` }}>
          {/* Layer 3: gentle body sway */}
          <div
            style={{
              animation: `swim-sway ${wavePeriod * 1.4}s ease-in-out infinite alternate`,
              position: 'relative',
              width: containerSize,
              height: containerSize,
            }}
          >
            {/* AURA RING: rotating container holding all 6 chars in a circle */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                animation: `aura-spin 15s linear infinite`,
              }}
            >
              {char.aura.map((a, i) => {
                const angle = (i / char.aura.length) * Math.PI * 2;
                const x = center + Math.cos(angle) * orbitRadius - 12 * scale;
                const y = center + Math.sin(angle) * orbitRadius - 12 * scale;
                return (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      left: x,
                      top: y,
                      // Counter-rotate to keep text upright as container spins
                      animation: `aura-counter-spin 15s linear infinite`,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "'Ma Shan Zheng', cursive",
                        fontSize: 30 * scale,
                        color: char.accentColor,
                        textShadow: `0 0 15px ${char.accentColor}80, 0 0 35px ${char.accentColor}40`,
                        animation: `aura-fade ${swimDur}s ease-in-out forwards`,
                      }}
                    >
                      {a}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Second aura ring: slower counter-rotation for depth */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                animation: `aura-counter-spin 22s linear infinite`,
              }}
            >
              {char.aura.map((a, i) => {
                const angle = (i / char.aura.length) * Math.PI * 2 + Math.PI / 6; // offset 30deg
                const r2 = orbitRadius * 1.35;
                const x = center + Math.cos(angle) * r2 - 10 * scale;
                const y = center + Math.sin(angle) * r2 - 10 * scale;
                return (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      left: x,
                      top: y,
                      animation: `aura-spin 22s linear infinite`,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "'Noto Serif SC', serif",
                        fontSize: 16 * scale,
                        color: char.accentColor,
                        opacity: 0,
                        textShadow: `0 0 8px ${char.accentColor}40`,
                        animation: `aura-fade-dim ${swimDur}s ease-in-out forwards`,
                      }}
                    >
                      {a}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* CENTER: character silhouette — the main body */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  animation: `body-fade ${swimDur}s ease-in-out forwards`,
                  filter: `drop-shadow(0 0 15px ${char.accentColor}40) drop-shadow(0 0 30px ${char.accentColor}20)`,
                }}
              >
                {/* SVG silhouette figure */}
                <CharacterSilhouette
                  name={char.name}
                  color={char.accentColor}
                  size={200 * scale}
                />
                {/* Small name label below silhouette */}
                <div
                  style={{
                    fontFamily: "'Ma Shan Zheng', cursive",
                    fontSize: 16 * scale,
                    color: char.accentColor,
                    letterSpacing: '0.4em',
                    opacity: 0.7,
                  }}
                >
                  {char.name}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────

export default function FloatingPoetryBg() {
  const columns = useMemo(generateColumnDefs, []);
  const [apparitions, setApparitions] = useState<Apparition[]>([]);
  const nextId = useCallback(() => Math.floor(Math.random() * 1e9), []);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    const spawn = () => {
      const char = CHARACTER_POEMS[Math.floor(Math.random() * CHARACTER_POEMS.length)];
      const dir: SwimDir = Math.random() > 0.5 ? 'ltr' : 'rtl';
      const yBand = Math.random();
      const scale = 0.7 + Math.random() * 0.5;  // 0.7 - 1.2
      const wavePeriod = 3 + Math.random() * 2;  // 3-5s per wave
      const swimDur = 18 + Math.random() * 10;   // 18-28s to cross screen
      const id = nextId();

      setApparitions(prev => {
        const recent = prev.slice(-2); // max 3 active
        return [...recent, { id, char, dir, yBand, scale, wavePeriod, swimDur }];
      });

      // Remove after swim completes
      setTimeout(() => {
        setApparitions(prev => prev.filter(a => a.id !== id));
      }, (swimDur + 1) * 1000);

      // Schedule next
      timeout = setTimeout(spawn, 10000 + Math.random() * 8000);
    };

    timeout = setTimeout(spawn, 2000 + Math.random() * 3000);
    return () => clearTimeout(timeout);
  }, [nextId]);


  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none select-none"
      style={{ zIndex: 2 }}
      aria-hidden="true"
    >
      <style>{`
        /* Poetry float */
        @keyframes float-up {
          from { transform: translateY(100vh); }
          to   { transform: translateY(-100%); }
        }

        /* Swimming: horizontal drift across full viewport */
        @keyframes swim-ltr {
          0%   { transform: translateX(-15vw); }
          100% { transform: translateX(115vw); }
        }
        @keyframes swim-rtl {
          0%   { transform: translateX(115vw); }
          100% { transform: translateX(-15vw); }
        }

        /* Vertical sine wave oscillation */
        @keyframes swim-wave {
          0%   { transform: translateY(-40px); }
          100% { transform: translateY(40px); }
        }

        /* Gentle body sway */
        @keyframes swim-sway {
          0%   { transform: rotate(-4deg); }
          100% { transform: rotate(4deg); }
        }

        /* Aura ring rotation */
        @keyframes aura-spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes aura-counter-spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(-360deg); }
        }

        /* Body (silhouette) fade: in → hold → out */
        @keyframes body-fade {
          0%   { opacity: 0; filter: blur(6px); }
          10%  { opacity: 0.45; filter: blur(0px); }
          78%  { opacity: 0.35; filter: blur(0px); }
          100% { opacity: 0; filter: blur(5px); }
        }

        /* Inner aura ring fade */
        @keyframes aura-fade {
          0%   { opacity: 0; filter: blur(3px); }
          12%  { opacity: 0.5; filter: blur(0px); }
          75%  { opacity: 0.4; filter: blur(0px); }
          100% { opacity: 0; filter: blur(2px); }
        }

        /* Outer aura ring: dimmer */
        @keyframes aura-fade-dim {
          0%   { opacity: 0; filter: blur(2px); }
          15%  { opacity: 0.28; filter: blur(0px); }
          70%  { opacity: 0.22; filter: blur(0px); }
          100% { opacity: 0; filter: blur(2px); }
        }
      `}</style>

      {/* Poetry columns */}
      {columns.map((col, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: col.left,
            top: 0,
            writingMode: 'vertical-rl',
            fontFamily: col.font,
            fontSize: col.fontSize,
            color: `rgba(232,227,209,${col.opacity})`,
            lineHeight: 1.6,
            letterSpacing: '0.15em',
            whiteSpace: 'nowrap',
            animation: `float-up ${col.duration}s linear ${col.delay}s infinite`,
            willChange: 'transform',
            pointerEvents: 'none',
          }}
        >
          {col.text}
        </div>
      ))}

      {/* Swimming character apparitions */}
      {apparitions.map(a => (
        <SwimmingApparition key={a.id} app={a} />
      ))}
    </div>
  );
}
