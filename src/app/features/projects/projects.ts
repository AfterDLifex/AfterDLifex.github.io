import { Component } from '@angular/core';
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
  repos: RepoItem[];
}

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
  protected readonly repoGroups: RepoGroupView[] = REPO_GROUPS.map((g) => ({
    ...g,
    repos: reposByGroup(g.id),
  })).filter((g) => g.repos.length > 0);
  protected readonly formatUpdated = formatUpdated;

  protected readonly totalRepos = PAIRED_REPOS.length + reposByGroup('app').length +
    reposByGroup('ecosystem').length + reposByGroup('tool').length + reposByGroup('infra').length;
}
