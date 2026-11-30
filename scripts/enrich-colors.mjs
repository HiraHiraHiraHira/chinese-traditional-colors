// 通用大模型批量考据补全脚本（零额外依赖，使用 Node 20+ 原生 fetch）
// 兼容所有 OpenAI Chat Completions 协议接口：DeepSeek / OpenAI / Gemini / 通义千问 / Kimi / Ollama 等
//
// 示例（DeepSeek）：
//   DEEPSEEK_API_KEY="sk-xxx" node scripts/enrich-colors.mjs
//
// 示例（OpenAI）：
//   OPENAI_API_KEY="sk-xxx" node scripts/enrich-colors.mjs
//
// 示例（自定义任意兼容接口 / 本地模型）：
//   LLM_BASE_URL="https://api.deepseek.com/v1" LLM_MODEL="deepseek-chat" LLM_API_KEY="sk-xxx" node scripts/enrich-colors.mjs

import fs from 'node:fs';
import path from 'node:path';

function resolveProviderConfig() {
  if (process.env.LLM_API_KEY || process.env.LLM_BASE_URL) {
    return {
      apiKey: process.env.LLM_API_KEY || process.env.OPENAI_API_KEY || 'no-key',
      baseUrl: (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, ''),
      model: process.env.LLM_MODEL || 'gpt-4o-mini',
    };
  }
  if (process.env.DEEPSEEK_API_KEY) {
    return {
      apiKey: process.env.DEEPSEEK_API_KEY,
      baseUrl: 'https://api.deepseek.com/v1',
      model: process.env.LLM_MODEL || 'deepseek-chat',
    };
  }
  if (process.env.OPENAI_API_KEY) {
    return {
      apiKey: process.env.OPENAI_API_KEY,
      baseUrl: 'https://api.openai.com/v1',
      model: process.env.LLM_MODEL || 'gpt-4o-mini',
    };
  }
  if (process.env.GEMINI_API_KEY) {
    return {
      apiKey: process.env.GEMINI_API_KEY,
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
      model: process.env.LLM_MODEL || 'gemini-2.5-flash',
    };
  }
  return null;
}

const config = resolveProviderConfig();
if (!config) {
  console.error('❌ 未检测到接口配置。请设置以下任一环境变量组：');
  console.error('   - DEEPSEEK_API_KEY');
  console.error('   - OPENAI_API_KEY');
  console.error('   - GEMINI_API_KEY');
  console.error('   - 或通用配置：LLM_BASE_URL + LLM_MODEL + LLM_API_KEY');
  process.exit(1);
}

const COLORS_FILE = path.resolve('data/colors.json');
const CRAFTS_FILE = path.resolve('data/crafts.json');

const colors = JSON.parse(fs.readFileSync(COLORS_FILE, 'utf-8'));
const crafts = JSON.parse(fs.readFileSync(CRAFTS_FILE, 'utf-8'));
const validCraftIds = new Set(crafts.map((c) => c.id));
const templateCraftIds = [...validCraftIds].filter((id) => id.startsWith('craft-tpl-'));

const forceAll = process.argv.includes('--all');
const pending = colors.filter(
  (c) => c.provenance !== 'verified' && (forceAll || !c.englishName || !c.description),
);

if (pending.length === 0) {
  console.log('✅ 所有非 verified 条目均已包含英文名与文化释义（如需重跑可加参数 --all）。');
  process.exit(0);
}

const BATCH_SIZE = Number(process.env.BATCH_SIZE || 20);
console.log(
  `接口：${config.baseUrl} | 模型：${config.model}\n共 ${colors.length} 色，待处理 ${pending.length} 色（已自动保护所有 verified 确证条目）。`,
);

function extractJsonArray(rawText) {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const parsed = JSON.parse(candidate);
  if (Array.isArray(parsed)) return parsed;
  if (parsed && Array.isArray(parsed.colors)) return parsed.colors;
  if (parsed && Array.isArray(parsed.items)) return parsed.items;
  throw new Error('模型返回结果不是 JSON 数组');
}

async function requestBatch(batch) {
  const prompt = `你是中国传统色彩与古法染织/颜料考据研究者。
请为以下中国传统色补全结构化考据信息，严格遵守三级可信度原则（宁缺毋滥，绝不编造虚假古籍或配方）：
- "verified": 仅当存在明确古籍配方记载时使用，且 references 必须给出真实原文与出处。
- "inferred": 归属明确矿物/植物/瓷釉体系，按同系古法推演，craftId 必须从可用模板 ID 中选择：${JSON.stringify(templateCraftIds)}。
- "literary": 源于诗词、自然物象或现代色谱，无明确古法配方，craftId 设为 null，references 设为 []。

输入颜色列表：
${JSON.stringify(batch.map((c) => ({ id: c.id, name: c.name, pinyin: c.pinyin, hex: c.hex, family: c.family })))}

请仅输出 JSON 数组（不要附加多余解释），每个对象包含：
- id（与输入一致）
- englishName（自然雅致的英文色名）
- provenance（"verified" | "inferred" | "literary"）
- craftId（合法 craftId 或 null）
- customCraftNote（当 provenance 为 "inferred" 时简述推演依据，否则省略）
- description（35~65 字中文文化与色相释义）
- references（数组，每项含 source、dynasty、quote；无确证出处时为空数组 []）`;

  const res = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0.3,
      messages: [
        { role: 'system', content: '你只输出严格合法的 JSON 数组，不编造古籍原文。' },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`HTTP ${res.status}: ${errText}`);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('响应中未包含 message.content');
  return extractJsonArray(content);
}

for (let i = 0; i < pending.length; i += BATCH_SIZE) {
  const batch = pending.slice(i, i + BATCH_SIZE);
  console.log(`正在处理第 ${i + 1} - ${i + batch.length} / ${pending.length} 色...`);

  const updates = await requestBatch(batch);
  const updateMap = new Map(updates.map((u) => [u.id, u]));

  for (const item of colors) {
    const patch = updateMap.get(item.id);
    if (!patch || item.provenance === 'verified') continue;
    if (typeof patch.englishName === 'string' && patch.englishName.trim()) {
      item.englishName = patch.englishName.trim();
    }
    if (typeof patch.description === 'string' && patch.description.trim()) {
      item.description = patch.description.trim();
    }
    if (['verified', 'inferred', 'literary'].includes(patch.provenance)) {
      item.provenance = patch.provenance;
    }
    if (patch.craftId === null || validCraftIds.has(patch.craftId)) {
      item.craftId = patch.craftId;
    }
    if (typeof patch.customCraftNote === 'string' && patch.customCraftNote.trim()) {
      item.customCraftNote = patch.customCraftNote.trim();
    } else if (item.provenance === 'literary') {
      delete item.customCraftNote;
    }
    if (Array.isArray(patch.references)) {
      item.references = patch.references;
    }
  }

  fs.writeFileSync(COLORS_FILE, JSON.stringify(colors, null, 2) + '\n', 'utf-8');
}

console.log('✅ 补全完成！请运行 npm run validate 检查数据完整性。');
