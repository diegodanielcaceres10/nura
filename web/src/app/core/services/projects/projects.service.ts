import { Injectable } from '@angular/core';
import { ProjectItem } from '../../models/project.model';

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private readonly projects: ProjectItem[] = [
    {
      id: 'luma',
      favicon: 'assets/projects/luma/logo.png',
      title: 'Luma',
      type: 'Fullstack',
      shortDescription: 'PROJECTS_CARD_LUMA_SHORT_DESC',
      isAiAssisted: true,
      bannerImage: 'assets/projects/luma/banner.webp',
      techStackMain: ['Flutter', 'Angular'],
      techStackExtended: ['Flutter', 'Supabase', 'Angular 22', 'TailwindCSS 4', 'Google Gemini API'],
      status: 'COMPLETED',
      year: 2026,
      fullDescription: 'PROJECTS_CARD_LUMA_FULL_DESC',
      techStackFull: [
        { category: 'App', items: ['Flutter', 'PWA', 'Supabase', 'Google Auth', 'Biometric Lock', 'PDF Export', 'Web Push (FCM)'] },
        { category: 'Backend', items: ['Supabase', 'Edge Functions', 'Google Gemini API', 'Firebase Cloud Messaging'] },
        { category: 'DB', items: ['PostgreSQL', 'Row Level Security'] },
        { category: 'Landing Page', items: ['Angular 22 (SSG)', 'TailwindCSS 4', 'Vitest'] },
        { category: 'DevOps', items: ['Docker', 'GitHub Actions', 'GitHub Releases', 'GitHub Pages', 'Cloudflare Pages', 'Render', 'Firebase App Distribution', 'Firebase Crashlytics'] },
      ],
      keyFeatures: ['PROJECTS_CARD_LUMA_FEATURE_1', 'PROJECTS_CARD_LUMA_FEATURE_2', 'PROJECTS_CARD_LUMA_FEATURE_3', 'PROJECTS_CARD_LUMA_FEATURE_4', 'PROJECTS_CARD_LUMA_FEATURE_5', 'PROJECTS_CARD_LUMA_FEATURE_6', 'PROJECTS_CARD_LUMA_FEATURE_7', 'PROJECTS_CARD_LUMA_FEATURE_8', 'PROJECTS_CARD_LUMA_FEATURE_9', 'PROJECTS_CARD_LUMA_FEATURE_10'],
      challenges: ['PROJECTS_CARD_LUMA_CHALLENGE_1', 'PROJECTS_CARD_LUMA_CHALLENGE_2', 'PROJECTS_CARD_LUMA_CHALLENGE_3'],
      aiMetrics: [
        { value: '3', labelKey: 'LUMA_METRIC_USERS', icon: 'fa-solid fa-users' },
      ],
      aiDetail: {
        tools: ['Claude Code', 'Google Gemini API'],
        workflow: ['LUMA_AI_WORKFLOW_1', 'LUMA_AI_WORKFLOW_2', 'LUMA_AI_WORKFLOW_3', 'LUMA_AI_WORKFLOW_4'],
        productFeatures: ['LUMA_AI_PRODUCT_1', 'LUMA_AI_PRODUCT_2', 'LUMA_AI_PRODUCT_3', 'LUMA_AI_PRODUCT_4'],
        quality: ['LUMA_AI_QUALITY_1', 'LUMA_AI_QUALITY_2', 'LUMA_AI_QUALITY_3', 'LUMA_AI_QUALITY_4'],
      },
      galleryPortrait: ['assets/projects/luma/screen-login.webp', 'assets/projects/luma/screen-home.webp', 'assets/projects/luma/screen-accounts.webp', 'assets/projects/luma/screen-categories.webp', 'assets/projects/luma/screen-charts.webp', 'assets/projects/luma/screen-comparison.webp'],
      galleryLandscape: ['assets/projects/luma/landscape-login.webp', 'assets/projects/luma/landscape-home.webp', 'assets/projects/luma/landscape-accounts.webp', 'assets/projects/luma/landscape-categories.webp', 'assets/projects/luma/landscape-charts.webp', 'assets/projects/luma/landscape-comparison.webp'],
      links: {
        repo: 'https://github.com/diegodanielcaceres10/luma',
        demo: 'https://development.luma-e16.pages.dev/',
        landing: 'https://diegodanielcaceres10.github.io/luma/',
        androidAPK: 'https://github.com/diegodanielcaceres10/luma/releases/latest/download/luma-dev.apk',
      },
      cardTheme: {
        accent: '#34d399',
        gradient: { from: '#10302a', to: '#0b141f', angle: 145 },
      },
    },
    {
      id: 'ionic-plugin-lab',
      favicon: 'assets/projects/ionic-plugin-lab/logo.png',
      title: 'Ionic Plugin Lab',
      type: 'Mobile',
      shortDescription: 'PROJECTS_CARD_IONIC_PLUGIN_LAB_SHORT_DESC',
      techStackMain: ['Ionic', 'Angular', 'Capacitor', 'TypeScript'],
      techStackExtended: ['Ionic 8', 'Angular 20', 'TypeScript', 'Capacitor', 'Karma + Jasmine'],
      status: 'COMPLETED',
      year: 2026,
      fullDescription: 'PROJECTS_CARD_IONIC_PLUGIN_LAB_FULL_DESC',
      techStackFull: [
        { category: 'Frontend', items: ['Angular 20', 'Ionic 8', 'TypeScript'] },
        { category: 'DevOps', items: ['Docker (build APK)'] },
        { category: 'Testing', items: ['Karma + Jasmine'] },
      ],
      keyFeatures: ['PROJECTS_CARD_IONIC_PLUGIN_LAB_FEATURE_1', 'PROJECTS_CARD_IONIC_PLUGIN_LAB_FEATURE_2', 'PROJECTS_CARD_IONIC_PLUGIN_LAB_FEATURE_3', 'PROJECTS_CARD_IONIC_PLUGIN_LAB_FEATURE_4', 'PROJECTS_CARD_IONIC_PLUGIN_LAB_FEATURE_5', 'PROJECTS_CARD_IONIC_PLUGIN_LAB_FEATURE_6', 'PROJECTS_CARD_IONIC_PLUGIN_LAB_FEATURE_7'],
      challenges: ['PROJECTS_CARD_IONIC_PLUGIN_LAB_CHALLENGE_1', 'PROJECTS_CARD_IONIC_PLUGIN_LAB_CHALLENGE_2', 'PROJECTS_CARD_IONIC_PLUGIN_LAB_CHALLENGE_3'],
      galleryPortrait: ['assets/projects/ionic-plugin-lab/screen-splash.png', 'assets/projects/ionic-plugin-lab/screen-home.png', 'assets/projects/ionic-plugin-lab/screen-camera.png', 'assets/projects/ionic-plugin-lab/screen-biometrics.png', 'assets/projects/ionic-plugin-lab/screen-favorites.png', 'assets/projects/ionic-plugin-lab/screen-logs.png'],
      links: {
        repo: 'https://github.com/diegodanielcaceres10/ionic-plugin-lab',
        androidAPK: 'https://github.com/diegodanielcaceres10/ionic-plugin-lab/releases/latest/download/app-release.apk',
      },
      cardTheme: {
        accent: '#8b7cf6',
        gradient: { from: '#1f1c46', to: '#0b141f', angle: 145 },
      },
    },
    {
      id: 'riu-frontend-diego-daniel-caceres',
      icon: 'fa-solid fa-bolt',
      title: 'RIU Frontend',
      type: 'Challenge',
      shortDescription: 'PROJECTS_CARD_RIU_FRONTEND_DIEGO_DANIEL_CACERES_SHORT_DESC',
      techStackMain: ['Angular', 'RxJS', 'Vitest'],
      techStackExtended: ['Angular 21', 'RxJS', 'Vitest', 'Angular Material', 'Reactive Forms'],
      status: 'COMPLETED',
      year: 2026,
      fullDescription: 'PROJECTS_CARD_RIU_FRONTEND_DIEGO_DANIEL_CACERES_FULL_DESC',
      techStackFull: [
        { category: 'Frontend', items: ['Angular 21', 'TypeScript', 'Angular Material', 'RxJS', 'Reactive Forms'] },
        { category: 'Testing', items: ['Vitest'] },
        { category: 'DevOps', items: ['Docker', 'GitHub Actions', 'GitHub Pages'] },
      ],
      keyFeatures: ['PROJECTS_CARD_RIU_FRONTEND_DIEGO_DANIEL_CACERES_FEATURE_1', 'PROJECTS_CARD_RIU_FRONTEND_DIEGO_DANIEL_CACERES_FEATURE_2', 'PROJECTS_CARD_RIU_FRONTEND_DIEGO_DANIEL_CACERES_FEATURE_3', 'PROJECTS_CARD_RIU_FRONTEND_DIEGO_DANIEL_CACERES_FEATURE_4', 'PROJECTS_CARD_RIU_FRONTEND_DIEGO_DANIEL_CACERES_FEATURE_5', 'PROJECTS_CARD_RIU_FRONTEND_DIEGO_DANIEL_CACERES_FEATURE_6'],
      challenges: ['PROJECTS_CARD_RIU_FRONTEND_DIEGO_DANIEL_CACERES_CHALLENGE_1', 'PROJECTS_CARD_RIU_FRONTEND_DIEGO_DANIEL_CACERES_CHALLENGE_2'],
      galleryLandscape: ['assets/projects/riu-frontend/screen-home.webp', 'assets/projects/riu-frontend/screen-list.png', 'assets/projects/riu-frontend/screen-form.webp'],
      links: {
        repo: 'https://github.com/diegodanielcaceres10/RIU-Frontend-diego-daniel-caceres',
        demo: 'https://diegodanielcaceres10.github.io/RIU-Frontend-diego-daniel-caceres/',
      },
    },
    {
      id: 'nura',
      favicon: 'assets/projects/nura/favicon.png',
      logo: 'assets/projects/nura/logo.png',
      title: 'Nura - Portfolio',
      type: 'Web',
      shortDescription: 'PROJECTS_CARD_NURA_SHORT_DESC',
      techStackMain: ['Angular', 'TypeScript', 'SCSS'],
      techStackExtended: ['Angular 21', 'TypeScript', 'SCSS', 'SSG', 'Cypress'],
      status: 'COMPLETED',
      year: 2026,
      fullDescription: 'PROJECTS_CARD_NURA_FULL_DESC',
      techStackFull: [
        { category: 'Frontend', items: ['Angular 21', 'TypeScript', 'SCSS', 'Angular Router', 'i18n (EN, ES, PT, IT, DE, FR)'] },
        { category: 'Testing', items: ['Vitest', 'Cypress'] },
        { category: 'DevOps', items: ['Docker', 'Lighthouse CI (desktop + mobile)', 'GitHub Actions', 'GitHub Pages'] },
      ],
      keyFeatures: ['PROJECTS_CARD_NURA_FEATURE_1', 'PROJECTS_CARD_NURA_FEATURE_2', 'PROJECTS_CARD_NURA_FEATURE_3', 'PROJECTS_CARD_NURA_FEATURE_4', 'PROJECTS_CARD_NURA_FEATURE_5'],
      challenges: ['PROJECTS_CARD_NURA_CHALLENGE_1', 'PROJECTS_CARD_NURA_CHALLENGE_2'],
      links: { repo: 'https://github.com/diegodanielcaceres10/nura' },
    },
    {
      id: 'oilgroup',
      favicon: 'assets/projects/oilgroup/favicon.png',
      logo: 'assets/projects/oilgroup/logo.png',
      title: 'Oilgroup',
      type: 'Fullstack',
      shortDescription: 'PROJECTS_CARD_OILGROUP_SHORT_DESC',
      techStackMain: ['Angular', 'Node.js', 'Express', 'MySQL'],
      techStackExtended: ['Angular 11', 'Node.js', 'Express', 'MySQL'],
      status: 'COMPLETED',
      year: 2024,
      fullDescription: 'PROJECTS_CARD_OILGROUP_FULL_DESC',
      techStackFull: [
        { category: 'Frontend', items: ['Angular 11', 'TypeScript', 'amCharts 4', 'RxJS'] },
        { category: 'Backend', items: ['Node.js', 'Express'] },
        { category: 'DB', items: ['MySQL', 'Cloudinary', 'Google APIs', 'Nodemailer', 'PDF Creator'] },
        { category: 'DevOps', items: ['Multi-env (dev/qua/hom/prd)'] },
      ],
      keyFeatures: ['PROJECTS_CARD_OILGROUP_FEATURE_1', 'PROJECTS_CARD_OILGROUP_FEATURE_2', 'PROJECTS_CARD_OILGROUP_FEATURE_3', 'PROJECTS_CARD_OILGROUP_FEATURE_4', 'PROJECTS_CARD_OILGROUP_FEATURE_5', 'PROJECTS_CARD_OILGROUP_FEATURE_6', 'PROJECTS_CARD_OILGROUP_FEATURE_7'],
      challenges: ['PROJECTS_CARD_OILGROUP_CHALLENGE_1', 'PROJECTS_CARD_OILGROUP_CHALLENGE_2'],
      links: { repo: 'https://github.com/diegodanielcaceres10/oilgroup' },
      cardTheme: {
        accent: '#e03a3a',
        gradient: { from: '#2e1015', to: '#0b141f', angle: 145 },
      },
    },
    {
      id: 'angularjsonform',
      favicon: 'assets/projects/angularjsonform/favicon.png',
      logo: 'assets/projects/angularjsonform/logo.png',
      title: 'Angular JSON Form',
      type: 'Library',
      shortDescription: 'PROJECTS_CARD_ANGULARJSONFORM_SHORT_DESC',
      techStackMain: ['Angular', 'TypeScript'],
      techStackExtended: ['Angular', 'TypeScript', 'npm'],
      status: 'ARCHIVED',
      year: 2023,
      fullDescription: 'PROJECTS_CARD_ANGULARJSONFORM_FULL_DESC',
      techStackFull: [
        { category: 'Lib', items: ['Angular', 'TypeScript'] },
        { category: 'Demo', items: ['Angular Web'] },
      ],
      keyFeatures: ['PROJECTS_CARD_ANGULARJSONFORM_FEATURE_1', 'PROJECTS_CARD_ANGULARJSONFORM_FEATURE_2', 'PROJECTS_CARD_ANGULARJSONFORM_FEATURE_3', 'PROJECTS_CARD_ANGULARJSONFORM_FEATURE_4', 'PROJECTS_CARD_ANGULARJSONFORM_FEATURE_5', 'PROJECTS_CARD_ANGULARJSONFORM_FEATURE_6', 'PROJECTS_CARD_ANGULARJSONFORM_FEATURE_7'],
      challenges: ['PROJECTS_CARD_ANGULARJSONFORM_CHALLENGE_1', 'PROJECTS_CARD_ANGULARJSONFORM_CHALLENGE_2'],
      links: {
        repo: 'https://github.com/diegodanielcaceres10/angular-json-form',
        npm: 'https://www.npmjs.com/package/angular-json-form',
      },
      metrics: { npmDownloads: undefined },
      cardTheme: {
        accent: '#d9784a',
        gradient: { from: '#2d1a10', to: '#0b141f', angle: 145 },
      },
    },
    {
      id: 'octoautodrive',
      favicon: 'assets/projects/octoautodrive/favicon.png',
      logo: 'assets/projects/octoautodrive/logo.png',
      title: 'Octo Auto Drive',
      type: 'Fullstack',
      shortDescription: 'PROJECTS_CARD_OCTOAUTODRIVE_SHORT_DESC',
      techStackMain: ['Angular', 'Node.js', 'Express'],
      techStackExtended: ['Angular 13', 'Node.js', 'Express', 'Socket.IO', 'MySQL'],
      status: 'COMPLETED',
      year: 2023,
      fullDescription: 'PROJECTS_CARD_OCTOAUTODRIVE_FULL_DESC',
      techStackFull: [
        { category: 'Frontend', items: ['Angular 13', 'TypeScript', 'i18n', 'Chart.js', 'Socket.IO'] },
        { category: 'Backend', items: ['Node.js', 'Express', 'Socket.IO', 'JWT (auth)'] },
        { category: 'DB', items: ['MySQL', 'Cloudinary', 'Google APIs', 'Facebook API', 'Nodemailer'] },
        { category: 'DevOps', items: ['Forever', 'Multi-env (dev/qua/hom/prd)'] },
      ],
      keyFeatures: ['PROJECTS_CARD_OCTOAUTODRIVE_FEATURE_1', 'PROJECTS_CARD_OCTOAUTODRIVE_FEATURE_2', 'PROJECTS_CARD_OCTOAUTODRIVE_FEATURE_3', 'PROJECTS_CARD_OCTOAUTODRIVE_FEATURE_4', 'PROJECTS_CARD_OCTOAUTODRIVE_FEATURE_5', 'PROJECTS_CARD_OCTOAUTODRIVE_FEATURE_6', 'PROJECTS_CARD_OCTOAUTODRIVE_FEATURE_7', 'PROJECTS_CARD_OCTOAUTODRIVE_FEATURE_8'],
      challenges: ['PROJECTS_CARD_OCTOAUTODRIVE_CHALLENGE_1', 'PROJECTS_CARD_OCTOAUTODRIVE_CHALLENGE_2'],
      links: { repo: 'https://github.com/diegodanielcaceres10/octoautodrive' },
      cardTheme: {
        accent: '#3b82c4',
        gradient: { from: '#0f2742', to: '#0b141f', angle: 145 },
      },
    },
  ];

  getAll(): ProjectItem[] {
    // Return a copy so callers cannot reorder or empty the catalog.
    return [...this.projects];
  }

  getAiAssisted(): ProjectItem[] {
    return this.projects.filter((p) => p.isAiAssisted);
  }

  getById(id: string): ProjectItem | undefined {
    return this.projects.find((p) => p.id === id);
  }
}
