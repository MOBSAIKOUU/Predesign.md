/** Composes the dashboard's existing editable regions into ten explicit report layouts. */
import {
  ArrowRight,
  Search,
  Plus,
  LayoutDashboard,
  TrendingUp,
  Folder,
  Users,
  Settings,
} from 'lucide-react';
import SelectableElement from '../../preview/SelectableElement';
import DesignAction from '../../preview/DesignAction';
import PreviewText from '../../preview/PreviewText';
import styles from './DashboardDesignPreview.module.css';

const navigationIcons = [LayoutDashboard, TrendingUp, Folder, Users, Settings];
const compositions = {
  minimalism: styles.minimalism,
  flat: styles.flat,
  glass: styles.glass,
  neumorphism: styles.neumorphism,
  bento: styles.bento,
  brutalism: styles.brutalism,
  editorial: styles.editorial,
  technical: styles.technical,
  rounded: styles.rounded,
  studio: styles.studio,
};

function DashboardNavigation({ element, selection }) {
  return (
    <aside className={styles.navigation} data-design-navigation>
      <SelectableElement element={element} {...selection} className={styles.navigationContent}>
        <strong className={styles.brand}>
          {element.text.brand}
          <span>.</span>
        </strong>
        <small className={styles.workspace}>{element.text.workspace}</small>
        <nav aria-label="Sample dashboard navigation">
          {navigationIcons.map((Icon, index) => (
            <span key={index} className={index === 0 ? styles.active : ''}>
              <Icon size={16} />
              <span>{element.text[`item${index + 1}`]}</span>
            </span>
          ))}
        </nav>
      </SelectableElement>
    </aside>
  );
}

function MetricCards({ metrics }) {
  return (
    <div className={styles.metricGrid}>
      {metrics.map((metric) => (
        <article
          className={styles.metric}
          data-design-surface
          data-design-metric
          key={metric.label}
        >
          <small>{metric.label}</small>
          <strong>{metric.value}</strong>
          <span className={styles.change}>
            <PreviewText text={metric.change} width="40px" />
          </span>
          <span className={styles.sparkBars} aria-hidden="true">
            {metric.bars.map((height, index) => (
              <i key={index} style={{ height: `${height}%` }} />
            ))}
          </span>
        </article>
      ))}
    </div>
  );
}

function ActivityChart({ heading }) {
  return (
    <section className={styles.chart} data-design-surface>
      <div className={styles.sectionHeading}>
        <h2>{heading}</h2>
        <small>Last 7 days</small>
      </div>
      <div className={styles.chartPlot}>
        <div className={styles.chartAxis}>
          <span>30k</span>
          <span>20k</span>
          <span>10k</span>
        </div>
        <svg
          viewBox="0 0 600 150"
          preserveAspectRatio="none"
          aria-label="Sample rising activity trend"
          role="img"
        >
          <path
            d="M0,120 C45,120 60,70 100,88 S155,115 200,70 S250,95 300,55 S350,75 400,42 S450,55 500,24 S550,38 600,8 L600,150 L0,150 Z"
            fill="var(--preview-accent)"
            opacity=".12"
          />
          <path
            d="M0,120 C45,120 60,70 100,88 S155,115 200,70 S250,95 300,55 S350,75 400,42 S450,55 500,24 S550,38 600,8"
            stroke="var(--preview-accent)"
            strokeWidth="3"
            fill="none"
          />
        </svg>
      </div>
      <div className={styles.chartDays}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
    </section>
  );
}

function ProjectReport({ element, projects, selection, systemStyles }) {
  return (
    <section
      className={styles.report}
      data-design-surface
      style={{
        '--preview-surface': element.styles.backgroundColor ?? systemStyles.surfaceColor,
        '--preview-text': element.styles.textColor ?? systemStyles.textColor,
        '--preview-accent': element.styles.accentColor ?? systemStyles.primaryColor,
        color: element.styles.textColor ?? systemStyles.textColor,
      }}
    >
      <SelectableElement element={element} {...selection}>
        <div className={styles.sectionHeading}>
          <h2>{element.text.heading}</h2>
          <span>
            {element.text.action} <ArrowRight size={12} />
          </span>
        </div>
        <div className={styles.tableScroll}>
          <table>
            <thead>
              <tr>
                <th>Project name</th>
                <th>Status</th>
                <th>Team</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.name}>
                  <td>
                    <strong>{project.name}</strong>
                    <small className={styles.projectDetail}>
                      <PreviewText text={project.detail} width="65px" />
                    </small>
                  </td>
                  <td>
                    <span className={styles.status}>{project.status}</span>
                  </td>
                  <td>{project.members.join(' · ')}</td>
                  <td>
                    <span className={styles.progress}>
                      <i style={{ width: `${project.progress}%` }} />
                    </span>
                    <small>{project.progress}%</small>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SelectableElement>
    </section>
  );
}

export default function DashboardDesignPreview({ design, selectedElementId, onElementSelect }) {
  const { elements, layout, template } = design;
  const selection = { selectedElementId, onElementSelect };
  const title = elements['dashboard-title'];
  const header = elements['dashboard-header'];
  const metrics = elements['dashboard-metrics'];
  const button = elements['dashboard-primary-button'];
  return (
    <div
      className={`${styles.dashboard} ${compositions[layout.designStyleId]}`}
      data-design-root
      data-family="dashboard"
      data-layout-style={layout.designStyleId}
      data-navigation={layout.navigation}
      data-composition={layout.composition}
    >
      <DashboardNavigation element={elements['dashboard-sidebar']} selection={selection} />
      <main className={styles.main} data-design-main>
        <SelectableElement element={header} {...selection} className={styles.utility}>
          <span>Workspace / Overview</span>
          <span>
            <Search size={13} />
            {header.text.search}
          </span>
        </SelectableElement>
        <div className={styles.introduction}>
          <SelectableElement element={title} {...selection}>
            <h1>{title.text.heading}</h1>
            <p>
              <PreviewText text={title.text.description} width="180px" />
            </p>
          </SelectableElement>
          <DesignAction className={styles.primaryAction} element={button} {...selection}>
            <Plus size={13} />
            <span>{button.text.label}</span>
          </DesignAction>
        </div>
        <SelectableElement element={metrics} {...selection} className={styles.insights}>
          <MetricCards metrics={template.sampleContent.metrics} />
          <ActivityChart heading={metrics.text.heading} />
          <ProjectReport
            element={elements['dashboard-table']}
            projects={template.sampleContent.projects}
            systemStyles={design.systemStyles}
            selection={selection}
          />
        </SelectableElement>
      </main>
    </div>
  );
}
