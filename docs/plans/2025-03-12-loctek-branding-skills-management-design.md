# LoctekToolOS 品牌更新与技能管理设计文档

**日期**: 2025-03-12
**作者**: Claude Code
**状态**: 设计已批准

## 概述

本文档描述了三项相关的功能更新：
1. 隐藏设置页面中的"关于"部分
2. 新增技能管理页面，以卡片形式展示已安装的技能
3. 将应用品牌从 "AionUi" 更新为 "LoctekToolOS"，并集成 Loctek logo

## 需求

### 功能需求

1. **隐藏"关于"页面**
   - 从设置侧边栏菜单中完全移除"关于"选项
   - 不再显示 About.tsx 页面

2. **技能管理页面**
   - 新增设置页面用于查看已安装的技能
   - 以卡片网格形式展示技能
   - 显示信息：名称、描述、图标、版本、作者
   - 扫描两个目录：
     - `/Users/l/Desktop/os2.0/AionUi/skills/` （项目技能）
     - `/Users/l/.claude/skills/` （用户技能）
   - 从 SKILL.md 文件解析元数据

3. **品牌更新**
   - 应用名称：AionUi → LoctekToolOS
   - 应用 logo：SVG → loctek_logo.png
   - 更新所有显示应用名称的位置

### 非功能需求

- 保持现有设置页面的设计风格
- 响应式布局（桌面、平板、手机）
- 性能：技能扫描应该异步进行，不阻塞 UI

## 设计

### 架构

```
Settings Page
├── SettingsSider (导航菜单)
│   ├── Gemini
│   ├── Model
│   ├── Agent
│   ├── Tools
│   ├── Display
│   ├── WebUI
│   ├── System
│   └── Skills (新增) ← 替代 About
└── Content Area
    └── SkillsManagement (新增)
        ├── SkillCard (组件)
        ├── SkillCard
        └── ...
```

### 数据结构

**SkillInfo 接口：**
```typescript
interface SkillInfo {
  id: string;                    // 技能目录名称
  name: string;                  // 技能名称
  description: string;           // 技能描述
  version?: string;              // 版本号
  author?: string;               // 作者
  icon?: string;                 // 图标 URL
  path: string;                  // 技能目录路径
  source: 'project' | 'user';    // 来源
}
```

### 技能元数据解析

从 SKILL.md 文件的 frontmatter 中提取：

```markdown
---
name: skill-creator
description: Guide for creating effective skills
version: 1.0.0
author: Anthropic
icon: ./icon.png
---
```

### 页面布局

**SkillsManagement 页面：**
- 标题：技能管理
- 内容区域：响应式卡片网格
  - 桌面：3 列
  - 平板：2 列
  - 手机：1 列

**SkillCard 组件：**
```
┌─────────────────────┐
│   [Icon]            │
├─────────────────────┤
│ Skill Name          │
├─────────────────────┤
│ Skill description   │
│ text truncated...   │
├─────────────────────┤
│ v1.0.0 | Author     │
└─────────────────────┘
```

### 文件修改

**新建文件：**
1. `src/renderer/pages/settings/SkillsManagement.tsx` - 技能管理页面
2. `src/renderer/pages/settings/components/SkillCard.tsx` - 技能卡片组件
3. `src/renderer/utils/skillScanner.ts` - 技能扫描工具

**修改文件：**
1. `src/renderer/pages/settings/SettingsSider.tsx`
   - 移除 'about' 从 BUILTIN_TAB_IDS
   - 移除 about 菜单项定义

2. `src/renderer/router.tsx`
   - 移除 About 路由
   - 添加 SkillsManagement 路由

3. `src/renderer/components/Titlebar/index.tsx`
   - 更新 appTitle 为 'LoctekToolOS'
   - 替换 AionLogoMark SVG 为 Loctek logo 图片

4. `src/renderer/i18n/locales/en-US.json` 等
   - 更新应用名称相关的翻译

5. `src/renderer/assets/`
   - 复制 loctek_logo.png

## 实现细节

### 技能扫描算法

```typescript
async function scanSkills(): Promise<SkillInfo[]> {
  const skillDirs = [
    '/Users/l/Desktop/os2.0/AionUi/skills',
    '/Users/l/.claude/skills'
  ];

  const skills: SkillInfo[] = [];

  for (const dir of skillDirs) {
    const entries = await fs.readdir(dir);
    for (const entry of entries) {
      const skillPath = path.join(dir, entry);
      const skillMdPath = path.join(skillPath, 'SKILL.md');

      if (await fileExists(skillMdPath)) {
        const metadata = parseSkillMetadata(skillMdPath);
        skills.push({
          id: entry,
          path: skillPath,
          source: dir.includes('.claude') ? 'user' : 'project',
          ...metadata
        });
      }
    }
  }

  return skills;
}
```

### 样式方案

- 使用 UnoCSS 原子类处理布局和响应式
- CSS modules 用于组件特定样式
- Arco Design Card 组件作为基础
- 颜色：使用 Arco Design 语义色

## 测试策略

1. **单元测试**
   - 技能扫描函数
   - 元数据解析函数

2. **集成测试**
   - SkillsManagement 页面加载
   - 卡片渲染正确性

3. **手动测试**
   - 验证"关于"菜单项已移除
   - 验证技能卡片正确显示
   - 验证应用名称和 logo 更新
   - 响应式布局测试

## 风险与缓解

| 风险 | 影响 | 缓解措施 |
|------|------|--------|
| 技能目录不存在 | 页面加载失败 | 添加错误处理，显示友好提示 |
| SKILL.md 格式不一致 | 元数据解析失败 | 使用默认值，记录警告日志 |
| 大量技能导致性能问题 | UI 卡顿 | 异步加载，虚拟滚动 |

## 后续考虑

- 技能搜索/过滤功能
- 技能详情页面（点击卡片查看完整信息）
- 技能排序选项（按名称、日期等）
- 技能启用/禁用功能（如需要）
