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
