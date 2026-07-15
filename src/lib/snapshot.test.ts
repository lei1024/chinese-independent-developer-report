import { describe, expect, it } from 'vitest'
import type { Project } from '../types'
import { createSnapshot, getChanges } from './snapshot'

const project: Project = {
  id: 'example.com/app',
  name: 'Example',
  url: 'https://example.com/app',
  description: '第一版',
  status: 'live',
  developer: 'Alice',
  addedLabel: '2026 年 7 月 15 号添加',
  addedAt: '2026-07-15',
  source: 'products',
}

describe('project snapshots', () => {
  it('finds added, updated and removed projects', () => {
    const snapshot = createSnapshot([project], 'old-sha')
    const current = [
      { ...project, description: '第二版' },
      { ...project, id: 'new.example.com', url: 'https://new.example.com' },
    ]
    const result = getChanges(current, snapshot)

    expect(result.updated).toBe(1)
    expect(result.added).toBe(1)
    expect(result.removed).toBe(0)
    expect(result.byProject.get(project.id)).toBe('updated')
  })
})
