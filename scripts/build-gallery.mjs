#!/usr/bin/env node
// 把 GitHub Issue 导出转换成 gallery/data.json。
//
// 用法：
//   node scripts/build-gallery.mjs
//   node scripts/build-gallery.mjs --in path/issues.json --out gallery/data.json
//
// 输入是 GitHub Issue 的 JSON 数组（字段至少包含 number、title、createdAt、body）。
// Issue 正文每个字段占一行，格式：
//
//   昵称：小林
//   Agent：ChatGPT Desktop
//   模型：GPT-5
//   顺序：基线优先
//   基线-耗时(s)：96
//   基线-步数：23
//   基线-tokens：18200 / 1450
//   对照-耗时(s)：32
//   对照-步数：3
//   对照-tokens：4200 / 380
//   作品-基线：![](https://.../before.png)
//   作品-WebMCP：![](https://.../after.png)
//   Prompt：把画笔设成红色，画一个矩形。
//
// tokens 写成 “输入 / 输出”，没有记录就写 “未记录”。

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const args = process.argv.slice(2);
const getArg = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};

const inputPath = getArg('--in', 'gallery/issues.sample.json');
const outputPath = getArg('--out', 'gallery/data.json');

const FIELD_ALIASES = {
  '昵称': 'name',
  'Agent': 'agent',
  '模型': 'model',
  '顺序': 'order',
  '基线-耗时(s)': 'baselineTime',
  '基线-步数': 'baselineSteps',
  '基线-tokens': 'baselineTokens',
  '对照-耗时(s)': 'webmcpTime',
  '对照-步数': 'webmcpSteps',
  '对照-tokens': 'webmcpTokens',
  '作品-基线': 'baselineImage',
  '作品-WebMCP': 'webmcpImage',
  'Prompt': 'prompt',
};

function parseFields(body) {
  const fields = {};
  for (const line of String(body ?? '').split('\n')) {
    const match = line.match(/^\s*([^：:]+)[：:]\s*(.*)$/);
    if (!match) continue;
    const key = match[1].trim();
    if (FIELD_ALIASES[key]) fields[FIELD_ALIASES[key]] = match[2].trim();
  }
  return fields;
}

function firstNumber(value) {
  const match = String(value ?? '').match(/-?\d+/);
  return match ? Number(match[0]) : null;
}

function parseTokens(value) {
  const text = String(value ?? '').trim();
  if (!text || /未记录|未|n\/?a|—|-$/i.test(text)) {
    return { tokensIn: null, tokensOut: null };
  }
  const numbers = [...text.matchAll(/\d+/g)].map((m) => Number(m[0]));
  return {
    tokensIn: numbers[0] ?? null,
    tokensOut: numbers[1] ?? null,
  };
}

function parseImage(value) {
  const text = String(value ?? '').trim();
  const markdown = text.match(/!\[[^\]]*\]\(([^)]+)\)/);
  if (markdown) return markdown[1].trim();
  const url = text.match(/https?:\/\/\S+/);
  return url ? url[0] : text;
}

function parseOrder(value) {
  return /对照优先/.test(String(value ?? '')) ? 'webmcp-first' : 'baseline-first';
}

function toEntry(issue) {
  const fields = parseFields(issue.body);
  const baselineTokens = parseTokens(fields.baselineTokens);
  const webmcpTokens = parseTokens(fields.webmcpTokens);

  return {
    id: 'issue-' + issue.number,
    name: fields.name || issue.user?.login || '匿名',
    agent: fields.agent || '未知 Agent',
    model: fields.model && fields.model !== '—' ? fields.model : '',
    order: parseOrder(fields.order),
    prompt: fields.prompt || '',
    baseline: {
      time: firstNumber(fields.baselineTime),
      steps: firstNumber(fields.baselineSteps),
      tokensIn: baselineTokens.tokensIn,
      tokensOut: baselineTokens.tokensOut,
      image: parseImage(fields.baselineImage),
    },
    webmcp: {
      time: firstNumber(fields.webmcpTime),
      steps: firstNumber(fields.webmcpSteps),
      tokensIn: webmcpTokens.tokensIn,
      tokensOut: webmcpTokens.tokensOut,
      image: parseImage(fields.webmcpImage),
    },
  };
}

const raw = JSON.parse(await readFile(inputPath, 'utf8'));
const issues = Array.isArray(raw) ? raw : raw.issues ?? [];

const entries = issues
  .filter((issue) => issue && issue.body)
  .map(toEntry)
  .filter((entry) => entry.baseline.image && entry.webmcp.image);

const data = {
  generatedAt: new Date().toISOString().slice(0, 10),
  entries,
};

await writeFile(outputPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
console.log(`read ${issues.length} issue(s), wrote ${entries.length} entr${entries.length === 1 ? 'y' : 'ies'} to ${path.normalize(outputPath)}`);
