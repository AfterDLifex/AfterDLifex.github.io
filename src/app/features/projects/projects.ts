import { Component, computed, signal } from '@angular/core';
import {
  PAIRED_REPOS,
  REPO_GROUPS,
  RepoItem,
  formatUpdated,
  reposByGroup,
} from './projects.data';

export interface RepoPair {
  id: string;
  source?: RepoItem;
  release?: RepoItem;
}

export interface RepoGroupView {
  id: RepoItem['group'];
  title: string;
  tag: string;
  icon: string;
  repos: RepoItem[];
}

const GROUP_ICONS: Record<RepoItem['group'], string> = {
  app: 'M4 5h16v11H4z M9 20h6 M12 16v4 M8 9h8 M8 12.5h5',
  ecosystem: 'M12 3l8 4.5v9L12 21l-8-4.5v-9z M12 12l8-4.5 M12 12v9 M12 12L4 7.5',
  tool: 'M14.5 6.5a4 4 0 0 0-5.6 5.1L4 16.5V20h3.5l4.9-4.9a4 4 0 0 0 5.1-5.6l-2.6 2.6-2.4-.6-.6-2.4z',
  infra: 'M4 6h16v12H4z M8 6v12 M16 6v12 M4 10h16 M4 14h16',
};

function buildPairs(): RepoPair[] {
  const ids = [...new Set(PAIRED_REPOS.map((r) => r.pairId).filter(Boolean))] as string[];
  return ids.map((id) => ({
    id,
    source: PAIRED_REPOS.find((r) => r.pairId === id && r.pairRole === 'source'),
    release: PAIRED_REPOS.find((r) => r.pairId === id && r.pairRole === 'release'),
  }));
}

@Component({
  selector: 'app-projects',
  templateUrl: './projects.html',
})
export class ProjectsComponent {
  protected readonly pairs = buildPairs();
  protected readonly groups: RepoGroupView[] = REPO_GROUPS.map((g) => ({
    ...g,
    icon: GROUP_ICONS[g.id],
    repos: reposByGroup(g.id),
  })).filter((g) => g.repos.length > 0);

  protected readonly formatUpdated = formatUpdated;

  protected readonly totalRepos =
    PAIRED_REPOS.length +
    reposByGroup('app').length +
    reposByGroup('ecosystem').length +
    reposByGroup('tool').length +
    reposByGroup('infra').length;

  // ---- Interactive repo explorer ----
  protected readonly query = signal('');
  protected readonly expanded = signal<string | null>(null);

  protected readonly filteredGroups = computed<RepoGroupView[]>(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.groups;
    return this.groups
      .map((g) => ({
        ...g,
        repos: g.repos.filter(
          (r) =>
            r.repo.toLowerCase().includes(q) ||
            (r.label ?? '').toLowerCase().includes(q) ||
            r.description.toLowerCase().includes(q) ||
            (r.language ?? '').toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.repos.length > 0);
  });

  protected readonly matchCount = computed(() =>
    this.filteredGroups().reduce((n, g) => n + g.repos.length, 0),
  );

  toggle(repo: string): void {
    this.expanded.update((cur) => (cur === repo ? null : repo));
  }

  isExpanded(repo: string): boolean {
    return this.expanded() === repo;
  }
}
