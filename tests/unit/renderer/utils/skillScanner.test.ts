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
