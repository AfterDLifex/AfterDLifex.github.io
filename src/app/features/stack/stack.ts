import { Component } from '@angular/core';

interface StackItem {
  name: string;
  color: string;
}

interface StackCategory {
  title: string;
  items: StackItem[];
  delay: number;
}

const STACK_CATEGORIES: StackCategory[] = [
  {
    title: 'Frontend',
    delay: 0,
    items: [
      { name: 'Angular', color: '#DD0031' },
      { name: 'TypeScript', color: '#3178C6' },
      { name: 'RxJS', color: '#B7178C' },
      { name: 'HTML5', color: '#E34F26' },
      { name: 'CSS3 / SCSS', color: '#1572B6' },
      { name: 'Sass', color: '#CC6699' },
    ],
  },
  {
    title: 'Backend & Desktop',
    delay: 100,
    items: [
      { name: 'Rust', color: '#000000' },
      { name: 'Tauri v2', color: '#24C8D8' },
      { name: 'SQLite', color: '#003B57' },
      { name: 'JavaScript', color: '#F7DF1E' },
    ],
  },
  {
    title: 'Tools & Design',
    delay: 200,
    items: [
      { name: 'VS Code', color: '#007ACC' },
      { name: 'Git', color: '#F05032' },
      { name: 'Figma', color: '#F24E1E' },
      { name: 'Glassmorphism', color: '#7c8cfd' },
    ],
  },
];

@Component({
  selector: 'app-stack',
  templateUrl: './stack.html',
})
export class StackComponent {
  protected readonly categories = STACK_CATEGORIES;
}
