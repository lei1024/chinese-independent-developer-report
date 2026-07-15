import type {
  ChangeSummary,
  Project,
  ProjectSnapshot,
} from '../types'

const SNAPSHOT_KEY = 'indie-watch:snapshot:v1'

function fingerprint(project: Project): string {
  return JSON.stringify([
    project.name,
    project.url,
    project.description,
    project.status,
    project.developer,
    project.source,
  ])
}

export function createSnapshot(
  projects: Project[],
  commitSha: string,
): ProjectSnapshot {
  return {
    version: 1,
    commitSha,
    acknowledgedAt: new Date().toISOString(),
    fingerprints: Object.fromEntries(
      projects.map((project) => [project.id, fingerprint(project)]),
    ),
  }
}

export function getChanges(
  projects: Project[],
  snapshot: ProjectSnapshot | null,
): ChangeSummary {
  const byProject = new Map<string, 'added' | 'updated'>()
  if (!snapshot) return { byProject, added: 0, updated: 0, removed: 0 }

  const currentIds = new Set<string>()
  let added = 0
  let updated = 0

  for (const project of projects) {
    currentIds.add(project.id)
    const previous = snapshot.fingerprints[project.id]
    if (!previous) {
      byProject.set(project.id, 'added')
      added += 1
    } else if (previous !== fingerprint(project)) {
      byProject.set(project.id, 'updated')
      updated += 1
    }
  }

  let removed = 0
  for (const id of Object.keys(snapshot.fingerprints)) {
    if (!currentIds.has(id)) removed += 1
  }

  return { byProject, added, updated, removed }
}

export function loadSnapshot(): ProjectSnapshot | null {
  try {
    const raw = localStorage.getItem(SNAPSHOT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as ProjectSnapshot
    return parsed.version === 1 ? parsed : null
  } catch {
    return null
  }
}

export function saveSnapshot(snapshot: ProjectSnapshot) {
  localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot))
}
