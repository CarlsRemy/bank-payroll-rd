import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'Bank Payroll RD',
  tagline: 'Genera archivos TXT de nómina y proveedores para bancos de República Dominicana.',
  favicon: 'img/favicon.ico',
  future: {
    v4: true,
  },

  url: 'https://carlsremy.github.io/',
  baseUrl: '/bank-payroll-rd/',
  organizationName: 'carlsremy',
  projectName: 'bank-payroll-rd',

  onBrokenLinks: 'throw',
	markdown: {
		hooks: {
			onBrokenMarkdownLinks: 'warn',
		},
	},

	i18n: {
		defaultLocale: 'es',
		locales: ['es'],
		localeConfigs: {
			es: { label: 'Español' },
		},
	},

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          editUrl: 'https://github.com/carlsremy/payroll-rd/tree/main/doc/docs/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    // Replace with your project's social card
    image: 'img/docusaurus-social-card.jpg',
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Bank Payroll RD',
      logo: {
        alt: 'Logo de PayRollRD',
        src: 'img/logo.svg',
      },
      items: [
        {
					type: 'docSidebar',
					sidebarId: 'docsSidebar',
					position: 'left',
					label: 'Documentación',
				},
        {
          href: 'https://github.com/carlsremy/bank-payroll-rd',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Documentación',
          items: [
            {
              label: 'Descripción general',
              to: '/docs/intro',
            },
            {
              label: 'Guía de uso',
              to: '/docs/guia',
            },
            {
              label: 'Especificaciones Técnicas',
              to: '/docs/specifications',
            },
          ],
        },
        {
          title: 'Recursos',
          items: [
            {
              label: 'npm',
              href: 'https://www.npmjs.com/package/bank-payroll-rd',
            },
            {
              label: 'GitHub',
              href: 'https://github.com/carlsremy/bank-payroll-rd',
            },
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} Bank Payroll RD. Creado con Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
