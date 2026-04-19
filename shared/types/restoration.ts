export type RestorationParams =
  | { type: 'ancient-painting'; mask?: boolean; strength?: number }
  | { type: 'mural'; sketch?: boolean; strength?: number; clarity?: number; mode?: string }
  | { type: 'mural-semantic'; mask?: boolean; strength?: number }
  | { type: 'calligraphy'; poem: string; style_wid: string }
  | { type: 'outline'; enhancement?: string; detailLevel?: number }
  | { type: 'stele'; mask?: boolean; strength?: number; contrast?: number }
  | { type: 'semantic-segmentation'; detailLevel?: number }
  | { type: 'super-resolution'; scale?: number; denoise?: number }
  | { type: 'style-transfer'; style?: string; strength?: number }
  | { type: 'pattern-generation'; patternType?: string; complexity?: number; colorScheme?: number }
  | { type: 'fda-chi'; prompt1: string; prompt2: string; prompt3: string; prompt4: string }
  | { type: 'clpotr' }
  | { type: 'fusion-repair'; mask?: boolean }
  | { type: 'multi-view'; mask?: boolean }
  | { type: 'text-colorization'; prompt?: string }
  | { type: 'fhs-adapter'; prompt1: string; prompt2: string; prompt3: string; prompt4: string }
  | { type: 'callipaint'; texts: string; full_prompt: string; element_prompt: string; mood_prompt: string; style_prompt: string };
