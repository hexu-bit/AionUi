/**
 * @license
 * Copyright 2025 AionUi (aionui.com)
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SkillMetadata {
  name?: string;
  description?: string;
  version?: string;
  author?: string;
  icon?: string;
}

export interface SkillInfo extends SkillMetadata {
  id: string;
  path: string;
  source: 'project' | 'user';
}

/**
 * 从 SKILL.md 内容解析元数据
 */
export function parseSkillMetadata(content: string): SkillMetadata {
  const frontmatterRegex = /^---\n([\s\S]*?)\n---/;
  const match = content.match(frontmatterRegex);

  if (!match) {
    return {};
  }

  const frontmatter = match[1];
  const metadata: SkillMetadata = {};

  // 简单的 YAML 解析
  const lines = frontmatter.split('\n');
  for (const line of lines) {
    const [key, ...valueParts] = line.split(':');
    if (!key || !valueParts.length) continue;

    const value = valueParts
      .join(':')
      .trim()
      .replace(/^["']|["']$/g, '');
    const trimmedKey = key.trim();

    if (trimmedKey === 'name') metadata.name = value;
    if (trimmedKey === 'description') metadata.description = value;
    if (trimmedKey === 'version') metadata.version = value;
    if (trimmedKey === 'author') metadata.author = value;
    if (trimmedKey === 'icon') metadata.icon = value;
  }

  return metadata;
}
