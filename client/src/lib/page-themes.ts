import { huaRestorer, yunArtist, xinInnovator, shengSage } from '@/assets/characters'

export interface PageTheme {
  id: '画' | '韵' | '新' | '生'
  name: string
  pageName: string
  route: string
  primary: string
  primaryLight: string
  accent: string
  accentLight: string
  bgDark: string
  bgHero: string
  glow: string
  titleGradient: string
  eyebrow: string
  characterImage: string
  characterName: string
  characterTitle: string
}

export const PAGE_THEMES: Record<string, PageTheme> = {
  'virtual-restoration': {
    id: '画',
    name: '画',
    pageName: '虚拟复原',
    route: '/virtual-restoration',
    primary: '#1B2A4A',
    primaryLight: '#2D4470',
    accent: '#5B8C6A',
    accentLight: '#7AAD8A',
    bgDark: '#0C1424',
    bgHero: '#101D36',
    glow: 'rgba(91, 140, 106, 0.3)',
    titleGradient: 'linear-gradient(135deg, #5B8C6A, #7AAD8A, #A8D4B0, #7AAD8A)',
    eyebrow: 'AI 文物数字化修复',
    characterImage: huaRestorer,
    characterName: '画灵',
    characterTitle: '修复者',
  },
  'smart-creation': {
    id: '韵',
    name: '韵',
    pageName: '智绘生成',
    route: '/ai-generation',
    primary: '#C84B31',
    primaryLight: '#E06848',
    accent: '#E8B84B',
    accentLight: '#F0CC6E',
    bgDark: '#1A0C08',
    bgHero: '#2A1208',
    glow: 'rgba(200, 75, 49, 0.3)',
    titleGradient: 'linear-gradient(135deg, #E8B84B, #F0CC6E, #FFE088, #E8B84B)',
    eyebrow: 'AI 艺术创作平台',
    characterImage: yunArtist,
    characterName: '韵仙',
    characterTitle: '创作者',
  },
  'cultural-activation': {
    id: '新',
    name: '新',
    pageName: '活化应用',
    route: '/cultural-activation',
    primary: '#2A7B7B',
    primaryLight: '#3A9E9E',
    accent: '#E8756D',
    accentLight: '#F09890',
    bgDark: '#081A1A',
    bgHero: '#0C2626',
    glow: 'rgba(42, 123, 123, 0.3)',
    titleGradient: 'linear-gradient(135deg, #3A9E9E, #5BC0C0, #7ADADA, #3A9E9E)',
    eyebrow: 'AI 文化遗产活化平台',
    characterImage: xinInnovator,
    characterName: '新启',
    characterTitle: '创新者',
  },
  'digital-human': {
    id: '生',
    name: '生',
    pageName: '数字人',
    route: '/digital-human',
    primary: '#D4A76A',
    primaryLight: '#E0C08A',
    accent: '#7F3222',
    accentLight: '#C85840',
    bgDark: '#0a0603',
    bgHero: '#0d0a08',
    glow: 'rgba(212, 167, 106, 0.3)',
    titleGradient: 'linear-gradient(135deg, #D4A76A, #E0C08A, #F0D8A8, #D4A76A)',
    eyebrow: '画韵新生 · 活化应用',
    characterImage: shengSage,
    characterName: '生灵',
    characterTitle: '贤者',
  },
}
