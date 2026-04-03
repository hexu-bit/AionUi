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
import { fs } from '@/common/adapter/ipcBridge';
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

        const skillDirs = ['/Users/l/Desktop/os2.0/AionUi/skills', '/Users/l/.claude/skills'];

        const allSkills: SkillInfo[] = [];

        for (const dir of skillDirs) {
          try {
            const entries = await fs.getFilesByDir.invoke({ dir, root: dir });
            if (!entries) continue;

            for (const entry of entries) {
              if (!entry.isDir) continue;

              const skillMdPath = `${dir}/${entry.name}/SKILL.md`;

              try {
                const content = await fs.readFile.invoke({ path: skillMdPath });
                if (content) {
                  const metadata = parseSkillMetadata(content);
                  allSkills.push({
                    id: entry.name,
                    path: `${dir}/${entry.name}`,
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
