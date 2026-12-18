import { AfterViewInit, Component, OnDestroy, signal } from '@angular/core';

interface NavLink {
  id: string;
  label: string;
}

const NAV_LINKS: NavLink[] = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'extensions', label: 'Extensions' },
  { id: 'projects', label: 'Projects' },
  { id: 'stack', label: 'Stack' },
  { id: 'connect', label: 'Connect' },
];

const SECTION_IDS = ['hero', 'about', 'extensions', 'projects', 'stack', 'philosophy', 'connect'];

@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.html',
})
export class NavigationComponent implements AfterViewInit, OnDestroy {
  protected readonly links = NAV_LINKS;
  protected readonly scrolled = signal(false);
  protected readonly menuOpen = signal(false);
  protected readonly activeId = signal('hero');

  private onScroll = () => this.handleScroll();

  ngAfterViewInit(): void {
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.handleScroll();
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.onScroll);
  }

  scrollTo(id: string, event: Event): void {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    this.menuOpen.set(false);
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  private handleScroll(): void {
    this.scrolled.set(window.scrollY > 50);

    const scrollPos = window.scrollY + 200;
    for (const id of SECTION_IDS) {
      const section = document.getElementById(id);
      if (!section) continue;
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        this.activeId.set(id);
        break;
      }
    }
  }
}
