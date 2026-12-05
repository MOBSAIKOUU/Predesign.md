/** Records pinned upstream credits, adaptation notes, and license notices shared by the guidance picker and exported briefs. */
import awesomeDesignLicense from '../../third-party/guidance/awesome-design-md/LICENSE?raw';

export const guidanceSources = {
  unslop: {
    id: 'unslop',
    title: 'Unslop',
    author: 'Damir Sokolovsky',
    repositoryUrl: 'https://github.com/heydamir/unslop',
    revision: '8091f22aaf303843caf45528541f746b4767e3de',
    sourceUrl:
      'https://github.com/heydamir/unslop/blob/8091f22aaf303843caf45528541f746b4767e3de/skills/unslop/SKILL.md',
    licenseName: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    localLicenseFile: 'guidance-licenses/unslop-LICENSE.txt',
    changes:
      'Condensed the screen audit and ordered design passes. Fixed user choices take precedence; installation, image generation, video, scripts, and external-tool steps are excluded.',
  },
  awesomeDesignMd: {
    id: 'awesome-design-md',
    title: 'Awesome DESIGN.md',
    author: 'VoltAgent',
    repositoryUrl: 'https://github.com/voltagent/awesome-design-md',
    revision: 'dd50aa80080529ed23ef8e5a908e3fbd298ce625',
    sourceUrl:
      'https://github.com/voltagent/awesome-design-md/blob/dd50aa80080529ed23ef8e5a908e3fbd298ce625/README.md',
    licenseName: 'MIT',
    licenseUrl:
      'https://github.com/voltagent/awesome-design-md/blob/dd50aa80080529ed23ef8e5a908e3fbd298ce625/LICENSE',
    localLicenseFile: 'guidance-licenses/awesome-design-md-LICENSE.txt',
    licenseText: awesomeDesignLicense.trim(),
    changes:
      'Adapted the repository overview’s plain-Markdown DESIGN.md workflow into implementation guidance. Individual website analyses, brand-specific tokens, imagery, and layout choices are excluded.',
  },
};
