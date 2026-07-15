import { describe, expect, it } from 'vitest'
import type { SourceDefinition } from '../types'
import { parseProjectMarkdown } from './parseMarkdown'

const source: SourceDefinition = {
  key: 'products',
  label: '产品与应用',
  shortLabel: '产品',
  description: '测试来源',
  path: 'README.md',
}

describe('parseProjectMarkdown', () => {
  it('parses dates, developers, statuses and project descriptions', () => {
    const markdown = `
### 2026 年 7 月 15 号添加
#### Alice(上海) - [Github](https://github.com/alice)
* :white_check_mark: [Alpha](https://alpha.example.com/)：一个好用的产品 - [查看仓库](https://github.com/alice/alpha)
* :clock8: [Beta](https://beta.example.com)：正在开发的项目。- [技术架构拆解](https://example.com/architecture)
`

    const projects = parseProjectMarkdown(markdown, source)

    expect(projects).toHaveLength(2)
    expect(projects[0]).toMatchObject({
      name: 'Alpha',
      developer: 'Alice(上海)',
      developerUrl: 'https://github.com/alice',
      status: 'live',
      addedAt: '2026-07-15',
      description: '一个好用的产品',
    })
    expect(projects[1].status).toBe('building')
    expect(projects[1].description).toBe('正在开发的项目。')
  })

  it('ignores examples in comments and bullets outside dated sections', () => {
    const markdown = `
* [说明](https://example.com)：不应成为项目
<!--
### 2025 年 1 月 1 号添加
* :white_check_mark: [Hidden](https://hidden.example.com)：隐藏项目
-->
`

    expect(parseProjectMarkdown(markdown, source)).toEqual([])
  })
})
