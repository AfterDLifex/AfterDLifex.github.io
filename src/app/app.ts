import { AfterViewInit, Component, OnDestroy, inject } from '@angular/core';
import { CosmicFxService } from './core/services/cosmic-fx.service';
import { ThreeCosmosService } from './core/services/three-cosmos.service';
import { CosmicBackgroundComponent } from './features/cosmic-background/cosmic-background';
import { NavigationComponent } from './features/navigation/navigation';
import { HeroComponent } from './features/hero/hero';
import { AboutComponent } from './features/about/about';
import { ExtensionsComponent } from './features/extensions/extensions';
import { ProjectsComponent } from './features/projects/projects';
import { StackComponent } from './features/stack/stack';
import { PhilosophyComponent } from './features/philosophy/philosophy';
import { ConnectComponent } from './features/connect/connect';
import { FooterComponent } from './features/footer/footer';

@Component({
  selector: 'app-root',
  imports: [
    CosmicBackgroundComponent,
    NavigationComponent,
    HeroComponent,
    AboutComponent,
    ExtensionsComponent,
    ProjectsComponent,
    StackComponent,
    PhilosophyComponent,
    ConnectComponent,
    FooterComponent,
  ],
  templateUrl: './app.html',
})
export class App implements AfterViewInit, OnDestroy {
  private fx = inject(CosmicFxService);
  private cosmos = inject(ThreeCosmosService);

  ngAfterViewInit(): void {
    this.fx.init();
    this.cosmos.init();
  }

  ngOnDestroy(): void {
    this.fx.destroy();
    this.cosmos.destroy();
  }
}
