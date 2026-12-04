import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'DataPress',
  tagline: '',
  favicon: 'img/favicon.ico',

  url: 'https://docs.alexacrm.com',
  baseUrl: '/',

  organizationName: 'AlexaCRM',
  projectName: 'alexacrm.github.io',
  trailingSlash: true,

  onBrokenLinks: 'warn',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          path: 'datapress',
          sidebarPath: require.resolve('./sidebars.ts'),
          lastVersion: 'current',
          onlyIncludeVersions: ['current'],
        },
        blog: false, 
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      } satisfies Preset.Options,
    ],
  ],
  plugins: [
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'wpcrm',
        path: 'wpcrm',
        routeBasePath: 'wpcrm',
        sidebarPath: require.resolve('./sidebars.ts'),
      }, 
    ],
    [
      "@docusaurus/plugin-client-redirects",
      {
        redirects: [
          {
            to: '/getting-started',
            from: ['/integration-cds', '/integration-cds/getting-started'],
          },
          {
            to: '/views', 
            from: ['/integration-cds/views'],
          },
          {
            to: '/twig/overview/', 
            from: ['/integration-cds/twig'],
          },
          {
            to: '/fetchxml', 
            from: ['/integration-cds/fetchxml'],
          },
          {
            to: '/forms/forms', 
            from: ['/integration-cds/forms'],
          },
          {
            to: '/forms/gravity-forms', 
            from: ['/integration-cds/gravity-forms'],
          },
          {
            to: '/binding/table-binding', 
            from: ['/integration-cds/table-binding'],
          },
          {
            to: '/binding/table-binding', 
            from: ['/datapress/binding/table-binding'],
          },
          {
            to: '/binding/user-binding', 
            from: ['/integration-cds/user-binding'],
          },
          {
            to: '/knowledge-base/webhooks', 
            from: ['/integration-cds/webhooks'],
          },
          {
            to: '/binding/fields', 
            from: ['/integration-cds/fields-binding'],
          },
          {
            to: '/forms/html-forms', 
            from: ['/forms/custom-forms'],
          },
          {
            to: '/forms/html-forms-example', 
            from: ['/forms/custom-forms-example'],
          },
          {
            to: '/forms/html-forms-details', 
            from: ['/forms/custom-forms-details'],
          },          
        ],
      }
    ],
    [
      require.resolve("docusaurus-plugin-search-local"),
      {
        indexDocs: true,
        indexBlog: false,
        indexPages: true,
        hashed: true,
        docsRouteBasePath: ['/', '/wpcrm'],
        docsDir: ['datapress', 'wpcrm'],
      },
    ]
  ],

  themeConfig: {
    image: 'img/dataverse.png',
    docs: {
      sidebar: {
        hideable: true,
      },
    },   
    metadata: [
      {name: 'keywords', content: 'DataPress, Dataverse, AlexaCRM, DataPress documentation'},
      {name: 'description', content: 'DataPress documentation - a WordPress plugin'}, 
      {name: 'application-name', content: 'DataPress by AlexaCRM'}
    ],
    navbar: {
      title: 'AlexaCRM',
      logo: {
        alt: 'AlexaCRM Logo',
        src: 'img/iconAlexaCRM.png',
        href: 'https://alexacrm.com/'
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'tutorialSidebar',
          position: 'left',
          label: 'DataPress',
        },
        {
          to: '/category/knowledge-base',
          label: 'Knowledge base',
          position: 'left',
        },
        {
          to: '/wpcrm',    
          label: 'On-Premises',
          position: 'left',
          activeBaseRegex: `/wpcrm/`,
        },
        {
          href: 'https://github.com/AlexaCRM',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Community',
          items: [
            {
              href: 'https://github.com/AlexaCRM',
              label: 'GitHub',
              position: 'right',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'Documentation v.2',
              to: '/getting-started',
            },
            {
              label: 'On-Premises (v1) Dynamics 365 Integration Documentation',
              to: '/wpcrm',
            },
            {
              label: 'Knowledge base for On-Premises (v1) Dynamics 365 Integration Plugin',
              to: '/wpcrm/category/knowledge-base',
            },
            {
              label: 'Knowledge base for DataPress',
              to: '/category/knowledge-base',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} AlexaCRM`,
    },
    prism: {
      theme: prismThemes.vsLight,
      darkTheme: prismThemes.vsDark,
      additionalLanguages: ['php', 'csharp', 'twig']
    },
  } satisfies Preset.ThemeConfig,

  headTags: [
  {
    tagName: 'link',
    attributes: {
      rel: 'preconnect',
      href: 'https://docs.alexacrm.com',
    },
  },
  {
    tagName: 'script',
    attributes: {
      type: 'application/ld+json',
    },
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org/',
      '@type': 'Organization',
      name: 'AlexaCRM',
      url: 'https://docs.alexacrm.com/',
      logo: 'https://docs.alexacrm.com/img/logos/dataverse-icon.svg',
    }),
  },
  {
    tagName: 'script',
    attributes: {
      src: 'https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js',
      async: true,
    },
  },
  {
    tagName: 'script',
    attributes: {
      src: 'https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-php.min.js',
      async: true,
    },
  },
  {
    tagName: 'script',
    attributes: {
      src: 'https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-csharp.min.js',
      async: true,
    },
  },
  {
    tagName: 'script',
    attributes: {
      src: 'https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-twig.min.js',
      async: true,
    },
  },
],

  stylesheets: [
    {
      href: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css',
      type: 'text/css',
    },
  ],
};

export default config;
