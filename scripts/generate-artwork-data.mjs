#!/usr/bin/env node

/**
 * AI Vision Analysis Script
 * Reads images from a category directory, sends them to AI Gateway for analysis,
 * and generates TypeScript data files with artwork metadata.
 *
 * Usage: node scripts/generate-artwork-data.mjs <category>
 * Example: node scripts/generate-artwork-data.mjs beike-shufa
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const IMAGES_DIR = path.join(PROJECT_ROOT, 'client/public');
const OUTPUT_DIR = path.join(PROJECT_ROOT, 'client/src/data/artworks');

const API_URL = process.env.AI_API_URL || 'https://api.deepseek.com/v1/chat/completions';
const API_KEY = process.env.AI_API_KEY || '';
const MODEL = process.env.AI_MODEL || 'deepseek-chat';

/**
 * Robust JSON parser that handles common LLM output issues:
 * - Unescaped double quotes inside string values (e.g., Chinese "一班""二班")
 * - Actual newlines inside string values
 * - Markdown code block wrappers
 */
function robustJsonParse(str) {
  // First try direct parse
  try {
    return JSON.parse(str);
  } catch (e) {
    // Fall through to fixup
  }

  // Fix: Walk through the string character by character and properly escape
  // inner double quotes. Strategy: identify JSON string boundaries and escape
  // any unescaped quotes within them.
  try {
    // Replace actual newlines inside JSON string values with \n
    // Then fix unescaped inner quotes
    let fixed = '';
    let inString = false;
    let escaped = false;

    for (let i = 0; i < str.length; i++) {
      const ch = str[i];

      if (escaped) {
        fixed += ch;
        escaped = false;
        continue;
      }

      if (ch === '\\') {
        fixed += ch;
        escaped = true;
        continue;
      }

      if (ch === '"') {
        if (!inString) {
          // Opening quote
          inString = true;
          fixed += ch;
        } else {
          // Possible closing quote - check what comes next (after optional whitespace)
          let j = i + 1;
          while (j < str.length && (str[j] === ' ' || str[j] === '\t')) j++;
          const next = str[j];

          if (next === ':' || next === ',' || next === '}' || next === ']' || next === '\n' || next === '\r' || j >= str.length) {
            // This is a real closing quote
            inString = false;
            fixed += ch;
          } else if (next === '"') {
            // Inner quote like "一班""二班" - the current " is a false close
            // Skip both quotes and replace with Chinese quotation marks
            fixed += '\u300C'; // 「
            // We'll need to also handle the matching close
          } else {
            // Likely an unescaped inner quote - escape it
            fixed += '\\"';
          }
        }
      } else if (ch === '\n' && inString) {
        fixed += '\\n';
      } else if (ch === '\r' && inString) {
        // skip carriage returns
      } else {
        fixed += ch;
      }
    }

    return JSON.parse(fixed);
  } catch (e2) {
    // Last resort: try to extract individual fields with regex
    try {
      const extractField = (name) => {
        const regex = new RegExp(`"${name}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`);
        const match = str.match(regex);
        return match ? match[1].replace(/\\n/g, '\n').replace(/\\"/g, '"') : undefined;
      };
      const extractArray = (name) => {
        const regex = new RegExp(`"${name}"\\s*:\\s*\\[([^\\]]*)\\]`);
        const match = str.match(regex);
        if (!match) return [];
        return match[1].match(/"([^"]+)"/g)?.map(s => s.replace(/"/g, '')) || [];
      };

      return {
        title: extractField('title') || 'Unknown',
        titleEn: extractField('titleEn'),
        dynasty: extractField('dynasty'),
        author: extractField('author'),
        medium: extractField('medium'),
        dimensions: extractField('dimensions'),
        collection: extractField('collection'),
        description: extractField('description') || '',
        culturalContext: extractField('culturalContext'),
        technique: extractField('technique'),
        tags: extractArray('tags'),
      };
    } catch (e3) {
      throw new Error(`Could not parse JSON: ${e2.message}`);
    }
  }
}

// Build prompt for a given category
function buildPrompt(category) {
  const contexts = {
    'beike-shufa': '碑刻书法拓片/照片。你是中国碑刻书法专家。请识别碑刻名称、朝代、书法家、书体，分析书法特征和碑文内容',
    'bihua': '中国古代壁画。你是壁画艺术专家。请识别壁画主题、朝代、出处（如敦煌莫高窟等），分析构图色彩和宗教文化含义',
    'qingtong': '中国青铜器。你是青铜器专家。请识别器型名称（鼎/簋/爵等）、朝代、纹饰（饕餮纹/蟠螭纹等），分析铸造技法和文化意义',
    'jianzhi': '中国剪纸作品。你是剪纸艺术专家。请识别主题内容、剪法（阴剪/阳剪）、地域风格，分析技法特征和民俗寓意',
    'guohua': '中国画。你是中国画鉴赏专家。请识别画作名称、画科（山水/花鸟/人物）、朝代、画家，分析笔墨技法和艺术价值',
  };

  return `这是一张${contexts[category]}。

返回一个JSON对象，所有字段都是字符串（tags为字符串数组）。description字段200-300字，culturalContext字段100-150字，technique字段80-120字。段落分隔用"\\n\\n"。

字段：title, titleEn, dynasty, author, medium, description, culturalContext, technique, tags

规则：只返回JSON对象，不要代码块标记，不要解释文字。JSON字符串值内部不要使用双引号，改用中文书名号《》或单引号'。`;
}

const CATEGORY_PROMPTS = Object.fromEntries(
  ['beike-shufa', 'bihua', 'qingtong', 'jianzhi', 'guohua'].map(c => [c, buildPrompt(c)])
);

// Gallery data mapping
const GALLERY_IMAGES = {
  'beike-shufa': Array.from({ length: 23 }, (_, i) => {
    const nums = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,23,24];
    return `/images/beike-shufa/${String(nums[i]).padStart(2, '0')}.jpg`;
  }),
  'guohua': Array.from({ length: 201 }, (_, i) => `/images/guohua/guohua-${i + 1}.jpg`),
  'bihua': Array.from({ length: 100 }, (_, i) => `/images/bihua/bihua-${i + 1}.jpg`),
  'qingtong': Array.from({ length: 50 }, (_, i) => `/images/qingtong/qingtong-${i + 1}.jpeg`),
  'jianzhi': Array.from({ length: 100 }, (_, i) => `/images/jianzhi/jianzhi-${i + 1}.jpg`),
};

async function analyzeImage(imagePath, categoryPrompt, retries = 2) {
  const fullPath = path.join(IMAGES_DIR, imagePath);
  if (!fs.existsSync(fullPath)) {
    console.error(`  Image not found: ${fullPath}`);
    return null;
  }

  const imageData = fs.readFileSync(fullPath);
  const base64 = imageData.toString('base64');
  const ext = path.extname(imagePath).toLowerCase();
  const mimeType = ext === '.jpeg' || ext === '.jpg' ? 'image/jpeg' : 'image/png';

  const payload = {
    model: MODEL,
    messages: [{
      role: 'user',
      content: [
        { type: 'text', text: categoryPrompt },
        { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64}` } }
      ]
    }],
    max_tokens: 1500,
  };

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`API error ${response.status}: ${errText.slice(0, 200)}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error('Empty response content');
      }

      // Parse JSON from response
      let jsonStr = content.trim();
      if (jsonStr.startsWith('```')) {
        jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
      }

      return robustJsonParse(jsonStr);
    } catch (err) {
      console.error(`  Attempt ${attempt + 1} failed: ${err.message}`);
      if (attempt < retries) {
        await new Promise(r => setTimeout(r, 2000 * (attempt + 1)));
      }
    }
  }
  return null;
}

async function generateCategoryData(category) {
  const images = GALLERY_IMAGES[category];
  if (!images) {
    console.error(`Unknown category: ${category}`);
    process.exit(1);
  }

  const prompt = CATEGORY_PROMPTS[category];
  if (!prompt) {
    console.error(`No prompt for category: ${category}`);
    process.exit(1);
  }

  console.log(`\nGenerating data for ${category} (${images.length} images)...\n`);

  // Check for existing partial results
  const partialPath = path.join(OUTPUT_DIR, `${category}.partial.json`);
  let results = [];
  let startIndex = 0;

  if (fs.existsSync(partialPath)) {
    results = JSON.parse(fs.readFileSync(partialPath, 'utf-8'));
    startIndex = results.length;
    console.log(`Resuming from image ${startIndex + 1} (${results.length} already done)\n`);
  }

  for (let i = startIndex; i < images.length; i++) {
    const imagePath = images[i];
    console.log(`[${i + 1}/${images.length}] Analyzing ${imagePath}...`);

    const result = await analyzeImage(imagePath, prompt);

    if (result) {
      const artwork = {
        id: i + 1,
        imagePath,
        title: result.title || `${category} ${i + 1}`,
        titleEn: result.titleEn || undefined,
        dynasty: result.dynasty || undefined,
        author: result.author || undefined,
        medium: result.medium || undefined,
        dimensions: result.dimensions || undefined,
        collection: result.collection || undefined,
        description: result.description || '',
        culturalContext: result.culturalContext || undefined,
        technique: result.technique || undefined,
        tags: result.tags || [],
      };
      results.push(artwork);
      console.log(`  -> "${artwork.title}" (${artwork.dynasty || '?'})`);
    } else {
      // Fallback entry
      results.push({
        id: i + 1,
        imagePath,
        title: `${getCategoryTitle(category)}作品 ${i + 1}`,
        description: '作品信息待补充。',
        tags: [],
      });
      console.log(`  -> Fallback entry created`);
    }

    // Save partial results every 5 images
    if ((i + 1) % 5 === 0 || i === images.length - 1) {
      fs.writeFileSync(partialPath, JSON.stringify(results, null, 2));
      console.log(`  [Saved partial results: ${results.length}/${images.length}]\n`);
    }

    // Rate limiting: small delay between requests
    if (i < images.length - 1) {
      await new Promise(r => setTimeout(r, 1000));
    }
  }

  // Write final TypeScript file
  const tsContent = generateTypeScriptFile(results);
  const outputPath = path.join(OUTPUT_DIR, `${category}.ts`);
  fs.writeFileSync(outputPath, tsContent);
  console.log(`\nWrote ${outputPath} (${results.length} artworks)`);

  // Clean up partial file
  if (fs.existsSync(partialPath)) {
    fs.unlinkSync(partialPath);
  }
}

function getCategoryTitle(category) {
  const titles = {
    'beike-shufa': '碑刻书法',
    'guohua': '国画',
    'bihua': '壁画',
    'qingtong': '青铜',
    'jianzhi': '剪纸',
  };
  return titles[category] || category;
}

function generateTypeScriptFile(artworks) {
  const lines = [`import type { ArtworkDetail } from '../artwork-details';`, '', `const artworks: ArtworkDetail[] = [`];

  for (const a of artworks) {
    lines.push(`  {`);
    lines.push(`    id: ${a.id},`);
    lines.push(`    imagePath: ${JSON.stringify(a.imagePath)},`);
    lines.push(`    title: ${JSON.stringify(a.title)},`);
    if (a.titleEn) lines.push(`    titleEn: ${JSON.stringify(a.titleEn)},`);
    if (a.dynasty) lines.push(`    dynasty: ${JSON.stringify(a.dynasty)},`);
    if (a.author) lines.push(`    author: ${JSON.stringify(a.author)},`);
    if (a.medium) lines.push(`    medium: ${JSON.stringify(a.medium)},`);
    if (a.dimensions) lines.push(`    dimensions: ${JSON.stringify(a.dimensions)},`);
    if (a.collection) lines.push(`    collection: ${JSON.stringify(a.collection)},`);
    lines.push(`    description: ${JSON.stringify(a.description)},`);
    if (a.culturalContext) lines.push(`    culturalContext: ${JSON.stringify(a.culturalContext)},`);
    if (a.technique) lines.push(`    technique: ${JSON.stringify(a.technique)},`);
    if (a.tags && a.tags.length > 0) lines.push(`    tags: ${JSON.stringify(a.tags)},`);
    lines.push(`  },`);
  }

  lines.push(`];`, '', `export default artworks;`, '');
  return lines.join('\n');
}

// Main
const category = process.argv[2];
if (!category) {
  console.log('Usage: node scripts/generate-artwork-data.mjs <category>');
  console.log('Categories: beike-shufa, bihua, qingtong, jianzhi, guohua');
  process.exit(1);
}

generateCategoryData(category).catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
