/** Renders the dashboard as explicit sidebar, header, metrics, and table markup using resolved design values. */
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bell,
  ChevronDown,
  CircleHelp,
  Command,
  Ellipsis,
  Folder,
  LayoutDashboard,
  Plus,
  Search,
  Settings,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import SelectableElement from '../../preview/SelectableElement';
import Skeleton from '../../preview/Skeleton';
import PreviewText from '../../preview/PreviewText';
import styles from './DashboardPreview.module.css';
import DashboardDesignPreview from './DashboardDesignPreview';

const metricIcons = [TrendingUp, Folder, Users, LayoutDashboard];

export default function DashboardPreview({ design, selectedElementId, onElementSelect }) {
  if (design.layout) {
    return (
      <DashboardDesignPreview
        design={design}
        selectedElementId={selectedElementId}
        onElementSelect={onElementSelect}
      />
    );
  }
  const { elements } = design;
  const metricCards = design.template.sampleContent.metrics.map((metric, index) => ({
    ...metric,
    icon: metricIcons[index],
  }));
  const projects = design.template.sampleContent.projects;
  const sidebar = elements['dashboard-sidebar'];
  const header = elements['dashboard-header'];
  const title = elements['dashboard-title'];
  const button = elements['dashboard-primary-button'];
  const metrics = elements['dashboard-metrics'];
  const table = elements['dashboard-table'];
  const selection = { selectedElementId, onElementSelect };
  const navigationIcons = [LayoutDashboard, TrendingUp, Folder, Users, Settings];

  return (
    <div className={styles.dashboard}>
      <SelectableElement element={sidebar} {...selection} className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.brandSymbol}>a</span>
          <strong>
            {sidebar.text.brand}
            <span>.</span>
          </strong>
        </div>
        <div className={styles.workspacePicker}>
          <span className={styles.workspaceIcon}>W</span>
          <span>{sidebar.text.workspace}</span>
          <ChevronDown size={11} />
        </div>
        <span className={styles.navCaption}>WORKSPACE</span>
        <nav className={styles.navigation} aria-label="Sample dashboard navigation">
          {navigationIcons.map((Icon, index) => (
            <span className={index === 0 ? styles.activeNav : ''} key={index}>
              <Icon size={14} />
              <span>{sidebar.text[`item${index + 1}`]}</span>
              {index === 2 && <small>6</small>}
            </span>
          ))}
        </nav>
        <div className={styles.sidebarBottom}>
          <span>
            <CircleHelp size={13} />
            Help
            <ArrowUpRight size={10} />
          </span>
          <div className={styles.upgrade}>
            <Sparkles size={14} />
            <strong>Workspace</strong>
            <p>
              <Skeleton lines={2} />
            </p>
            <span>
              Upgrade <ArrowRight size={11} />
            </span>
          </div>
          <div className={styles.profile}>
            <span className={styles.avatar}>U</span>
            <div>
              <strong>User</strong>
              <small>
                <Skeleton width="70px" />
              </small>
            </div>
            <ChevronDown size={11} />
          </div>
        </div>
      </SelectableElement>

      <div className={styles.workspace}>
        <SelectableElement element={header} {...selection} className={styles.header}>
          <span className={styles.breadcrumb}>
            Workspace <span>/</span> <strong>Overview</strong>
          </span>
          <div className={styles.headerTools}>
            <span className={styles.search}>
              <Search size={12} />
              {header.text.search}
              <kbd>
                <Command size={8} />K
              </kbd>
            </span>
            <Bell size={14} />
            <span className={styles.smallAvatar}>U</span>
          </div>
        </SelectableElement>

        <main className={styles.main}>
          <div className={styles.intro}>
            <SelectableElement element={title} {...selection} className={styles.pageTitle}>
              <h1>{title.text.heading}</h1>
              <p>
                <PreviewText text={title.text.description} width="160px" />
              </p>
            </SelectableElement>
            <SelectableElement element={button} {...selection} className={styles.primaryButton}>
              <Plus size={12} />
              <span>{button.text.label}</span>
            </SelectableElement>
          </div>

          <SelectableElement element={metrics} {...selection} className={styles.metrics}>
            <div className={styles.metricGrid}>
              {metricCards.map(({ label, value, change, icon: Icon, bars }) => (
                <div className={styles.metricCard} key={label}>
                  <div className={styles.metricLabel}>
                    {label}
                    <Icon size={12} />
                  </div>
                  <strong className={styles.metricValue}>{value}</strong>
                  <div className={styles.metricBottom}>
                    <span>
                      <PreviewText text={change} width="35px" />
                    </span>
                    <span className={styles.sparkBars}>
                      {bars.map((height, index) => (
                        <i key={index} style={{ height: `${height}%` }} />
                      ))}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className={styles.chartCard}>
              <div className={styles.chartHeader}>
                <div>
                  <h2>{metrics.text.heading}</h2>
                  <p>
                    <Skeleton width="90px" />
                  </p>
                </div>
                <span>
                  Last 7 days <ChevronDown size={10} />
                </span>
              </div>
              <div className={styles.chart}>
                <div className={styles.chartAxis}>
                  <span>30k</span>
                  <span>20k</span>
                  <span>10k</span>
                </div>
                <div className={styles.chartPlot}>
                  <div className={styles.chartGrid} />
                  <svg
                    viewBox="0 0 600 95"
                    preserveAspectRatio="none"
                    aria-label="Sample rising activity trend"
                    role="img"
                  >
                    <path
                      d="M0,78 C30,78 40,55 65,57 S100,72 130,49 S165,39 192,43 S225,62 255,35 S300,51 332,29 S375,20 400,28 S450,34 478,15 S535,27 560,8 S585,10 600,3 L600,95 L0,95 Z"
                      fill="var(--preview-accent)"
                      opacity=".07"
                    />
                    <path
                      d="M0,78 C30,78 40,55 65,57 S100,72 130,49 S165,39 192,43 S225,62 255,35 S300,51 332,29 S375,20 400,28 S450,34 478,15 S535,27 560,8 S585,10 600,3"
                      fill="none"
                      stroke="var(--preview-accent)"
                      strokeWidth="2.5"
                    />
                  </svg>
                  <div className={styles.chartDays}>
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                      <span key={day}>{day}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </SelectableElement>

          <SelectableElement element={table} {...selection} className={styles.tableCard}>
            <div className={styles.tableHeading}>
              <h2>
                {table.text.heading}
                <span>6</span>
              </h2>
              <span>
                {table.text.action}
                <ArrowRight size={10} />
              </span>
            </div>
            <div className={styles.tableScroll}>
              <table>
                <thead>
                  <tr>
                    <th>
                      Project name <ArrowDown size={9} />
                    </th>
                    <th>Status</th>
                    <th>Team</th>
                    <th>Progress</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => (
                    <tr key={project.name}>
                      <td>
                        <div className={styles.projectCell}>
                          <span className={`${styles.projectIcon} ${styles[project.tone]}`}>
                            {project.initials}
                          </span>
                          <span>
                            <strong>{project.name}</strong>
                            <small>
                              <PreviewText text={project.detail} width="70px" />
                            </small>
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`${styles.status} ${project.status === 'Review' ? styles.review : ''}`}
                        >
                          <i />
                          {project.status}
                        </span>
                      </td>
                      <td>
                        <div className={styles.memberStack}>
                          {project.members.map((member) => (
                            <span key={member}>{member}</span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <div className={styles.progress}>
                          <i>
                            <span style={{ width: `${project.progress}%` }} />
                          </i>
                          <small>{project.progress}%</small>
                        </div>
                      </td>
                      <td>
                        <Ellipsis size={13} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SelectableElement>
          <div className={styles.pageFooter}>
            <Skeleton width="80px" />
            <Skeleton width="100px" />
          </div>
        </main>
      </div>
    </div>
  );
}
