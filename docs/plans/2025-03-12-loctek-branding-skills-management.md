# LoctekToolOS 品牌更新与技能管理 实现计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**目标：** 隐藏"关于"页面，新增技能管理页面，将应用品牌更新为 LoctekToolOS

**架构：**
- 从设置侧边栏移除"关于"菜单项
- 创建新的技能管理页面，扫描两个技能目录并以卡片形式展示
- 更新应用名称和 logo，在标题栏和所有相关位置显示新品牌

**技术栈：** React 19, TypeScript 5.8, Vitest 4, UnoCSS, Arco Design 2

---

## Task 1: 移除"关于"菜单项

**文件：**
- 修改: `src/renderer/pages/settings/SettingsSider.tsx:14`
- 修改: `src/renderer/pages/settings/SettingsSider.tsx:99`

**Step 1: 修改 BUILTIN_TAB_IDS 移除 'about'**

打开 `src/renderer/pages/settings/SettingsSider.tsx`，找到第 14 行：

```typescript
// 修改前
const BUILTIN_TAB_IDS = ['gemini', 'model', 'agent', 'tools', 'display', 'webui', 'system', 'about'] as const;

// 修改后
const BUILTIN_TAB_IDS = ['gemini', 'model', 'agent', 'tools', 'display', 'webui', 'system'] as const;
```

**Step 2: 移除 about 菜单项定义**

在同一文件中，找到第 99 行的 `builtinMap` 对象，移除 about 项：

```typescript
// 移除这一行
about: { id: 'about', label: t('settings.about'), icon: <Info />, path: 'about' },
```

**Step 3: 运行测试验证没有破坏**

```bash
bun run test -- src/renderer/pages/settings/SettingsSider.tsx
```

预期：测试通过或无相关测试

**Step 4: 提交**

```bash
git add src/renderer/pages/settings/SettingsSider.tsx
git commit -m "feat(settings): remove about menu item from settings sidebar"
```

---

## Task 2: 从路由中移除 About 页面

**文件：**
- 修改: `src/renderer/router.tsx`

**Step 1: 查找并移除 About 路由**

打开 `src/renderer/router.tsx`，找到 About 相关的路由配置（通常在 settings 路由下），移除：

```typescript
// 移除这个路由配置
{
  path: 'about',
  element: <About />,
}
```

**Step 2: 移除 About 导入**

在文件顶部移除：

```typescript
import About from '@/renderer/pages/settings/About';
```

**Step 3: 运行应用验证路由正常**

```bash
bun run start
```

预期：应用启动正常，设置页面不显示"关于"菜单项

**Step 4: 提交**

```bash
git add src/renderer/router.tsx
git commit -m "feat(router): remove about page route"
```

---

## Task 3: 创建技能扫描工具

**文件：**
- 创建: `src/renderer/utils/skillScanner.ts`
- 创建: `tests/unit/renderer/utils/skillScanner.test.ts`

**Step 1: 编写技能扫描工具的测试**

创建 `tests/unit/renderer/utils/skillScanner.test.ts`：

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { parseSkillMetadata, SkillInfo } from '@/renderer/utils/skillScanner';

describe('skillScanner', () => {
  describe('parseSkillMetadata', () => {
    it('should parse SKILL.md frontmatter correctly', () => {
      const content = `---
name: test-skill
description: A test skill
version: 1.0.0
author: Test Author
---

# Test Skill Content`;

      const result = parseSkillMetadata(content);

      expect(result.name).toBe('test-skill');
      expect(result.description).toBe('A test skill');
      expect(result.version).toBe('1.0.0');
      expect(result.author).toBe('Test Author');
    });

    it('should handle missing optional fields', () => {
      const content = `---
name: minimal-skill
description: Minimal skill
---`;

      const result = parseSkillMetadata(content);

      expect(result.name).toBe('minimal-skill');
      expect(result.description).toBe('Minimal skill');
      expect(result.version).toBeUndefined();
      expect(result.author).toBeUndefined();
    });

    it('should return empty object for invalid frontmatter', () => {
      const content = 'No frontmatter here';
      const result = parseSkillMetadata(content);

      expect(Object.keys(result).length).toBe(0);
    });
  });
});
```

**Step 2: 运行测试验证失败**

```bash
bun run test -- tests/unit/renderer/utils/skillScanner.test.ts
```

预期：FAIL - skillScanner 模块不存在

**Step 3: 实现技能扫描工具**

创建 `src/renderer/utils/skillScanner.ts`：

```typescript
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

    const value = valueParts.join(':').trim().replace(/^["']|["']$/g, '');
    const trimmedKey = key.trim();

    if (trimmedKey === 'name') metadata.name = value;
    if (trimmedKey === 'description') metadata.description = value;
    if (trimmedKey === 'version') metadata.version = value;
    if (trimmedKey === 'author') metadata.author = value;
    if (trimmedKey === 'icon') metadata.icon = value;
  }

  return metadata;
}
```

**Step 4: 运行测试验证通过**

```bash
bun run test -- tests/unit/renderer/utils/skillScanner.test.ts
```

预期：PASS

**Step 5: 提交**

```bash
git add src/renderer/utils/skillScanner.ts tests/unit/renderer/utils/skillScanner.test.ts
git commit -m "feat(utils): add skill metadata parser"
```

---

## Task 4: 创建 SkillCard 组件

**文件：**
- 创建: `src/renderer/pages/settings/components/SkillCard.tsx`

**Step 1: 创建 SkillCard 组件**

创建 `src/renderer/pages/settings/components/SkillCard.tsx`：

```typescript
/**
 * @license
 * Copyright 2025 AionUi (aionui.com)
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Card } from '@arco-design/web-react';
import type { SkillInfo } from '@/renderer/utils/skillScanner';
import './SkillCard.module.css';

interface SkillCardProps {
  skill: SkillInfo;
}

const SkillCard: React.FC<SkillCardProps> = ({ skill }) => {
  return (
    <Card className='skill-card' hoverable>
      <div className='skill-card__content'>
        {skill.icon && (
          <div className='skill-card__icon'>
            <img src={skill.icon} alt={skill.name} />
          </div>
        )}
        <div className='skill-card__header'>
          <h3 className='skill-card__title'>{skill.name || skill.id}</h3>
        </div>
        <p className='skill-card__description'>{skill.description || 'No description'}</p>
        <div className='skill-card__footer'>
          {skill.version && <span className='skill-card__version'>v{skill.version}</span>}
          {skill.author && <span className='skill-card__author'>{skill.author}</span>}
        </div>
      </div>
    </Card>
  );
};

export default SkillCard;
```

**Step 2: 创建 SkillCard 样式**

创建 `src/renderer/pages/settings/components/SkillCard.module.css`：

```css
.skill-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.skill-card__content {
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 12px;
}

.skill-card__icon {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-fill-2);
  border-radius: 8px;
  overflow: hidden;
}

.skill-card__icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.skill-card__header {
  flex-shrink: 0;
}

.skill-card__title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-1);
  line-height: 1.4;
}

.skill-card__description {
  margin: 0;
  font-size: 12px;
  color: var(--color-text-2);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex-grow: 1;
}

.skill-card__footer {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 11px;
  color: var(--color-text-3);
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid var(--color-border-2);
}

.skill-card__version,
.skill-card__author {
  padding: 2px 6px;
  background: var(--color-fill-2);
  border-radius: 4px;
}
```

**Step 3: 提交**

```bash
git add src/renderer/pages/settings/components/SkillCard.tsx src/renderer/pages/settings/components/SkillCard.module.css
git commit -m "feat(components): add SkillCard component"
```

---

## Task 5: 创建 SkillsManagement 页面

**文件：**
- 创建: `src/renderer/pages/settings/SkillsManagement.tsx`

**Step 1: 创建技能管理页面**

创建 `src/renderer/pages/settings/SkillsManagement.tsx`：

```typescript
/**
 * @license
 * Copyright 2025 AionUi (aionui.com)
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Spin, Empty } from '@arco-design/web-react';
import { useTranslation } from 'react-i18next';
import SettingsPageWrapper from './components/SettingsPageWrapper';
import SkillCard from './components/SkillCard';
import type { SkillInfo } from '@/renderer/utils/skillScanner';
import { parseSkillMetadata } from '@/renderer/utils/skillScanner';
import './SkillsManagement.module.css';

const SkillsManagement: React.FC = () => {
  const { t } = useTranslation();
  const [skills, setSkills] = useState<SkillInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSkills = async () => {
      try {
        setLoading(true);
        setError(null);

        const skillDirs = [
          '/Users/l/Desktop/os2.0/AionUi/skills',
          '/Users/l/.claude/skills',
        ];

        const allSkills: SkillInfo[] = [];

        for (const dir of skillDirs) {
          try {
            const entries = await window.electron?.fs?.readdir?.(dir);
            if (!entries) continue;

            for (const entry of entries) {
              const skillPath = `${dir}/${entry}`;
              const skillMdPath = `${skillPath}/SKILL.md`;

              try {
                const content = await window.electron?.fs?.readFile?.(skillMdPath, 'utf-8');
                if (content) {
                  const metadata = parseSkillMetadata(content);
                  allSkills.push({
                    id: entry,
                    path: skillPath,
                    source: dir.includes('.claude') ? 'user' : 'project',
                    ...metadata,
                  });
                }
              } catch {
                // 跳过无法读取的技能
              }
            }
          } catch {
            // 跳过无法访问的目录
          }
        }

        setSkills(allSkills.sort((a, b) => (a.name || a.id).localeCompare(b.name || b.id)));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load skills');
      } finally {
        setLoading(false);
      }
    };

    void loadSkills();
  }, []);

  return (
    <SettingsPageWrapper>
      <div className='skills-management'>
        <h2 className='skills-management__title'>{t('settings.skills', { defaultValue: 'Skills' })}</h2>

        {loading && <Spin className='skills-management__spinner' />}

        {error && <div className='skills-management__error'>{error}</div>}

        {!loading && skills.length === 0 && !error && <Empty description={t('common.noData', { defaultValue: 'No data' })} />}

        {!loading && skills.length > 0 && (
          <div className='skills-management__grid'>
            {skills.map((skill) => (
              <SkillCard key={skill.id} skill={skill} />
            ))}
          </div>
        )}
      </div>
    </SettingsPageWrapper>
  );
};

export default SkillsManagement;
```

**Step 2: 创建样式文件**

创建 `src/renderer/pages/settings/SkillsManagement.module.css`：

```css
.skills-management {
  width: 100%;
  padding: 20px;
}

.skills-management__title {
  margin: 0 0 20px 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text-1);
}

.skills-management__spinner {
  display: flex;
  justify-content: center;
  padding: 40px 0;
}

.skills-management__error {
  padding: 16px;
  background: var(--color-fill-3);
  border: 1px solid var(--color-border-2);
  border-radius: 8px;
  color: var(--color-text-2);
  font-size: 14px;
}

.skills-management__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

@media (max-width: 768px) {
  .skills-management__grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
}

@media (max-width: 480px) {
  .skills-management__grid {
    grid-template-columns: 1fr;
  }
}
```

**Step 3: 提交**

```bash
git add src/renderer/pages/settings/SkillsManagement.tsx src/renderer/pages/settings/SkillsManagement.module.css
git commit -m "feat(pages): add SkillsManagement page"
```

---

## Task 6: 添加技能管理路由

**文件：**
- 修改: `src/renderer/router.tsx`
- 修改: `src/renderer/pages/settings/SettingsSider.tsx:14`

**Step 1: 在路由中添加技能管理**

打开 `src/renderer/router.tsx`，在 settings 路由下添加：

```typescript
import SkillsManagement from '@/renderer/pages/settings/SkillsManagement';

// 在 settings 的子路由中添加
{
  path: 'skills',
  element: <SkillsManagement />,
}
```

**Step 2: 在 SettingsSider 中添加技能菜单项**

打开 `src/renderer/pages/settings/SettingsSider.tsx`，修改 `BUILTIN_TAB_IDS`：

```typescript
// 修改前
const BUILTIN_TAB_IDS = ['gemini', 'model', 'agent', 'tools', 'display', 'webui', 'system'] as const;

// 修改后
const BUILTIN_TAB_IDS = ['gemini', 'model', 'agent', 'tools', 'display', 'webui', 'system', 'skills'] as const;
```

**Step 3: 添加技能菜单项定义**

在 `builtinMap` 中添加（使用合适的图标，如 Puzzle）：

```typescript
import { Puzzle } from '@icon-park/react';

// 在 builtinMap 中添加
skills: { id: 'skills', label: t('settings.skills', { defaultValue: 'Skills' }), icon: <Puzzle />, path: 'skills' },
```

**Step 4: 运行应用验证**

```bash
bun run start
```

预期：应用启动，设置页面显示"Skills"菜单项，点击可进入技能管理页面

**Step 5: 提交**

```bash
git add src/renderer/router.tsx src/renderer/pages/settings/SettingsSider.tsx
git commit -m "feat(router): add skills management route and menu item"
```

---

## Task 7: 更新应用名称为 LoctekToolOS

**文件：**
- 修改: `src/renderer/components/Titlebar/index.tsx:28`
- 修改: `src/renderer/i18n/locales/en-US.json`
- 修改: `src/renderer/i18n/locales/zh-CN.json`

**Step 1: 更新 Titlebar 中的应用名称**

打开 `src/renderer/components/Titlebar/index.tsx`，找到第 28 行：

```typescript
// 修改前
const appTitle = useMemo(() => 'AionUi', []);

// 修改后
const appTitle = useMemo(() => 'LoctekToolOS', []);
```

**Step 2: 更新英文翻译**

打开 `src/renderer/i18n/locales/en-US.json`，找到应用名称相关的键（如果存在），或添加：

```json
{
  "app": {
    "name": "LoctekToolOS"
  }
}
```

**Step 3: 更新中文翻译**

打开 `src/renderer/i18n/locales/zh-CN.json`，添加或更新：

```json
{
  "app": {
    "name": "LoctekToolOS"
  }
}
```

**Step 4: 运行应用验证**

```bash
bun run start
```

预期：标题栏显示 "LoctekToolOS"

**Step 5: 提交**

```bash
git add src/renderer/components/Titlebar/index.tsx src/renderer/i18n/locales/en-US.json src/renderer/i18n/locales/zh-CN.json
git commit -m "feat(branding): update app name to LoctekToolOS"
```

---

## Task 8: 集成 Loctek Logo

**文件：**
- 复制: `loctek_logo.png` → `src/renderer/assets/loctek-logo.png`
- 修改: `src/renderer/components/Titlebar/index.tsx`

**Step 1: 复制 Logo 文件**

```bash
cp /Users/l/Desktop/os2.0/AionUi/loctek_logo.png /Users/l/Desktop/os2.0/AionUi/src/renderer/assets/loctek-logo.png
```

**Step 2: 更新 Titlebar 组件使用新 Logo**

打开 `src/renderer/components/Titlebar/index.tsx`，找到 `AionLogoMark` 组件，替换为：

```typescript
import locitekLogo from '@/renderer/assets/loctek-logo.png';

const AionLogoMark: React.FC = () => (
  <img
    src={locitekLogo}
    alt='LoctekToolOS'
    className='app-titlebar__brand-logo'
    style={{ width: '24px', height: '24px', objectFit: 'contain' }}
  />
);
```

**Step 3: 调整 Logo 样式**

在 Titlebar 的样式文件中（如果有），确保 `.app-titlebar__brand-logo` 的尺寸合适：

```css
.app-titlebar__brand-logo {
  width: 24px;
  height: 24px;
  object-fit: contain;
}
```

**Step 4: 运行应用验证**

```bash
bun run start
```

预期：标题栏显示 Loctek logo 而不是 SVG

**Step 5: 提交**

```bash
git add src/renderer/assets/loctek-logo.png src/renderer/components/Titlebar/index.tsx
git commit -m "feat(branding): integrate Loctek logo"
```

---

## Task 9: 添加 i18n 翻译键

**文件：**
- 修改: `src/renderer/i18n/locales/en-US.json`
- 修改: `src/renderer/i18n/locales/zh-CN.json`

**Step 1: 添加技能管理翻译**

打开 `src/renderer/i18n/locales/en-US.json`，在 `settings` 部分添加：

```json
{
  "settings": {
    "skills": "Skills"
  }
}
```

**Step 2: 添加中文翻译**

打开 `src/renderer/i18n/locales/zh-CN.json`，在 `settings` 部分添加：

```json
{
  "settings": {
    "skills": "技能管理"
  }
}
```

**Step 3: 运行应用验证翻译**

```bash
bun run start
```

预期：设置页面显示正确的翻译

**Step 4: 提交**

```bash
git add src/renderer/i18n/locales/en-US.json src/renderer/i18n/locales/zh-CN.json
git commit -m "feat(i18n): add skills management translations"
```

---

## Task 10: 运行完整测试套件

**Step 1: 运行所有测试**

```bash
bun run test
```

预期：所有测试通过

**Step 2: 运行 lint 检查**

```bash
bun run lint
```

预期：没有 lint 错误

**Step 3: 运行格式检查**

```bash
bun run format
```

预期：代码格式正确

**Step 4: 手动测试应用**

```bash
bun run start
```

验证清单：
- [ ] 标题栏显示 "LoctekToolOS" 和 Loctek logo
- [ ] 设置页面侧边栏不显示"关于"菜单项
- [ ] 设置页面侧边栏显示"Skills"菜单项
- [ ] 点击"Skills"进入技能管理页面
- [ ] 技能卡片正确显示（名称、描述、版本、作者）
- [ ] 响应式布局正常工作

**Step 5: 提交最终测试结果**

```bash
git add -A
git commit -m "test: verify all features working correctly"
```

---

## 总结

这个实现计划包含 10 个任务，涵盖：
1. 移除"关于"菜单项（2 个步骤）
2. 从路由移除 About 页面（2 个步骤）
3. 创建技能扫描工具（3 个步骤）
4. 创建 SkillCard 组件（2 个步骤）
5. 创建 SkillsManagement 页面（2 个步骤）
6. 添加技能管理路由（3 个步骤）
7. 更新应用名称（3 个步骤）
8. 集成 Loctek Logo（3 个步骤）
9. 添加 i18n 翻译（3 个步骤）
10. 运行完整测试（3 个步骤）

每个任务都是独立的，可以逐个完成并提交。
