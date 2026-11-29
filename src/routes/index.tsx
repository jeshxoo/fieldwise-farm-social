import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Clock3,
  CloudRain,
  CloudSun,
  Download,
  Droplets,
  Leaf,
  LayoutDashboard,
  Map,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Sprout,
  Sun,
  Thermometer,
  Tractor,
  TrendingUp,
  Wheat,
  Wind,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import farmerImage from "@/assets/fieldwise-farmer.png";
import farmImage from "@/assets/fieldwise-farm-view.jpg";

type SectionId = "overview" | "fields" | "crop-plan" | "automation" | "reports" | "integrations";
type FieldRecord = {
  name: string;
  crop: string;
  region: "North" | "South";
  acres: number;
  moisture: number;
  status: "Healthy" | "Watch" | "Needs attention";
};
type FarmTask = { id: string; title: string; due: string; category: string; priority: "High" | "Normal" };

const navigation: Array<{ id: SectionId; label: string; icon: LucideIcon }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "fields", label: "Fields", icon: Map },
  { id: "crop-plan", label: "Crop plan", icon: CalendarDays },
  { id: "automation", label: "Automation", icon: Zap },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "integrations", label: "Connections", icon: Activity },
];

const farmFields: FieldRecord[] = [
  { name: "North field 01", crop: "Corn · early growth", region: "North", acres: 48, moisture: 72, status: "Healthy" },
  { name: "North field 02", crop: "Soybeans · vegetative", region: "North", acres: 36, moisture: 58, status: "Watch" },
  { name: "South orchard", crop: "Apples · fruit set", region: "South", acres: 24, moisture: 66, status: "Healthy" },
  { name: "South field 03", crop: "Wheat · heading", region: "South", acres: 42, moisture: 41, status: "Needs attention" },
];

const startingTasks: FarmTask[] = [
  { id: "task-1", title: "Check irrigation line · North 02", due: "9:30 AM", category: "Watering", priority: "High" },
  { id: "task-2", title: "Walk the south orchard", due: "11:00 AM", category: "Crop health", priority: "Normal" },
  { id: "task-3", title: "Log weekly equipment inspection", due: "2:00 PM", category: "Equipment", priority: "Normal" },
];

const weeklyWaterData = [
  { day: "Mon", water: 42, plan: 52 },
  { day: "Tue", water: 50, plan: 52 },
  { day: "Wed", water: 39, plan: 48 },
  { day: "Thu", water: 61, plan: 54 },
  { day: "Fri", water: 48, plan: 50 },
  { day: "Sat", water: 43, plan: 46 },
  { day: "Sun", water: 36, plan: 44 },
];

const seasonWaterData = [
  { day: "May", water: 46, plan: 55 },
  { day: "Jun", water: 50, plan: 57 },
  { day: "Jul", water: 64, plan: 60 },
  { day: "Aug", water: 55, plan: 59 },
  { day: "Sep", water: 47, plan: 54 },
  { day: "Oct", water: 38, plan: 48 },
  { day: "Nov", water: 34, plan: 42 },
];

const alerts = [
  { title: "Soil moisture trending low", detail: "South field 03 · 41% moisture", icon: Droplets, tone: "alert" },
  { title: "Rain likely tomorrow", detail: "North fields · 65% chance", icon: CloudRain, tone: "weather" },
  { title: "Equipment check due", detail: "Sprayer 2 · today at 2:00 PM", icon: Tractor, tone: "task" },
];

const cropStages = [
  { crop: "Corn", field: "North 01", stage: "Early growth", progress: 36, color: "crop-green" },
  { crop: "Soybeans", field: "North 02", stage: "Vegetative", progress: 52, color: "crop-sky" },
  { crop: "Apples", field: "South orchard", stage: "Fruit set", progress: 68, color: "crop-amber" },
  { crop: "Wheat", field: "South 03", stage: "Heading", progress: 81, color: "crop-teal" },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fieldwise Farm Dashboard | Farm Operations" },
      {
        name: "description",
        content: "Monitor fields, plan crops, organize daily farm work, and preview irrigation automation in Fieldwise.",
      },
      { property: "og:title", content: "Fieldwise Farm Dashboard | Farm Operations" },
      {
        property: "og:description",
        content: "A clear workspace for field health, crop planning, farm tasks, and automation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [activeSection, setActiveSection] = useState<SectionId>("overview");
  const [fieldFilter, setFieldFilter] = useState<"All fields" | "North" | "South">("All fields");
  const [searchText, setSearchText] = useState("");
  const [tasks, setTasks] = useState<FarmTask[]>(startingTasks);
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(() => new Set());
  const [automation, setAutomation] = useState({ soil: true, frost: true, water: false });
  const [chartRange, setChartRange] = useState<"Week" | "Season">("Week");
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [connectionDialog, setConnectionDialog] = useState<"WhatsApp Business" | "Meta Ads" | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [alertsRead, setAlertsRead] = useState(false);
  const [notice, setNotice] = useState("");

  const normalizedSearch = searchText.trim().toLowerCase();
  const visibleFields = farmFields.filter((field) => {
    const matchesRegion = fieldFilter === "All fields" || field.region === fieldFilter;
    const matchesSearch = `${field.name} ${field.crop} ${field.status}`.toLowerCase().includes(normalizedSearch);
    return matchesRegion && matchesSearch;
  });
  const visibleTasks = tasks.filter((task) => `${task.title} ${task.category}`.toLowerCase().includes(normalizedSearch));
  const completedCount = tasks.filter((task) => completedTasks.has(task.id)).length;
  const chartData = chartRange === "Week" ? weeklyWaterData : seasonWaterData;
  const dateLabel = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  const activeLabel = navigation.find((item) => item.id === activeSection)?.label ?? "Overview";

  function navigateToSection(section: SectionId) {
    setActiveSection(section);
    document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function toggleTask(taskId: string) {
    setCompletedTasks((current) => {
      const next = new Set(current);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  }

  function toggleRule(rule: keyof typeof automation, enabled: boolean) {
    setAutomation((current) => ({ ...current, [rule]: enabled }));
  }

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = newTaskTitle.trim();
    if (!title) return;
    setTasks((current) => [
      ...current,
      { id: `task-${Date.now()}`, title, due: "Today", category: "Farm operations", priority: "Normal" },
    ]);
    setNewTaskTitle("");
    setTaskDialogOpen(false);
    setNotice("Task added to today’s list.");
  }

  function exportReport() {
    const rows = [
      ["Field", "Crop", "Region", "Acres", "Soil moisture", "Condition"],
      ...farmFields.map((field) => [field.name, field.crop, field.region, String(field.acres), `${field.moisture}%`, field.status]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n");
    const file = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "fieldwise-sample-field-report.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice("Sample field report downloaded.");
  }

  function dismissNotice() {
    setNotice("");
  }

  return (
    <div className="fieldwise-app">
      <aside className="farm-sidebar">
        <Link to="/" className="brand-lockup" aria-label="Fieldwise home">
          <span className="brand-mark"><Sprout aria-hidden="true" /></span>
          <span className="brand-name">Fieldwise</span>
        </Link>

        <button className="farm-switcher" type="button" title="Sample farm workspace">
          <span className="farm-switcher-icon"><Tractor aria-hidden="true" /></span>
          <span className="farm-switcher-copy"><small>FARM WORKSPACE</small><strong>Juniper Ridge</strong></span>
          <ChevronDown className="farm-switcher-chevron" aria-hidden="true" />
        </button>

        <p className="sidebar-caption">OPERATIONS</p>
        <nav className="sidebar-navigation" aria-label="Farm workspace sections">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <Button
                key={item.id}
                type="button"
                variant="ghost"
                className={`sidebar-link${isActive ? " sidebar-link-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => navigateToSection(item.id)}
              >
                <Icon aria-hidden="true" />
                <span>{item.label}</span>
                {item.id === "automation" && <span className="nav-count">3</span>}
              </Button>
            );
          })}
        </nav>

        <div className="sidebar-lower">
          <div className="season-card">
            <div className="season-card-top"><span className="season-icon"><Sun aria-hidden="true" /></span><span>GROWING SEASON</span></div>
            <strong>Season 2026</strong>
            <p>Day 38 of 122</p>
            <progress className="season-progress" value={38} max={122} aria-label="Growing season progress" />
            <div className="season-card-foot"><span>Spring planting</span><span>31%</span></div>
          </div>
          <div className="sidebar-profile">
            <span className="profile-avatar"><Sprout aria-hidden="true" /></span>
            <span><strong>Farm team</strong><small>Workspace preview</small></span>
            <MoreHorizontal aria-hidden="true" />
          </div>
        </div>
      </aside>

      <div className="workspace-main">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><ChevronRight aria-hidden="true" /><strong>{activeLabel}</strong></div>
          <div className="topbar-tools">
            <label className="search-field">
              <Search aria-hidden="true" />
              <Input
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                aria-label="Search fields and tasks"
                placeholder="Search fields and tasks"
              />
              <kbd>/</kbd>
            </label>
            <span className="preview-status"><span className="status-dot" />Sample data</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="top-icon-button"
              aria-label="Open farm alerts"
              title="Farm alerts"
              onClick={() => setNotificationsOpen(true)}
            >
              <Bell aria-hidden="true" />
              {!alertsRead && <span className="notification-badge">3</span>}
            </Button>
            <span className="topbar-user-mark"><Sprout aria-hidden="true" /></span>
          </div>
        </header>

        <main className="dashboard-content">
          <section id="overview" className="overview-section">
            <div className="page-heading">
              <div>
                <p className="eyebrow">{dateLabel} <span>·</span> Growing season</p>
                <h1>Your farm, at a glance.</h1>
                <p className="page-subtitle">A clear view of field health, work, and what needs attention.</p>
              </div>
              <div className="heading-actions">
                <Button type="button" variant="outline" className="report-button" onClick={exportReport}>
                  <Download aria-hidden="true" /> Export report
                </Button>
                <Button type="button" className="primary-action" onClick={() => setTaskDialogOpen(true)}>
                  <Plus aria-hidden="true" /> Add task
                </Button>
              </div>
            </div>

            <section className="farm-hero" aria-label="Juniper Ridge sample farm">
              <img src={farmImage} alt="Green crop rows across the Juniper Ridge sample farm" width={1536} height={1024} loading="eager" />
              <div className="farm-hero-shade" />
              <div className="farm-hero-copy">
                <span className="hero-location"><MapPin aria-hidden="true" /> JUNIPER RIDGE FARM</span>
                <h2>Every acre, in good hands.</h2>
                <p>Fieldwork, crop plans, and the next right move—all in one place.</p>
                <div className="hero-detail-row">
                  <span><Wheat aria-hidden="true" />248 active acres</span>
                  <span><ShieldCheck aria-hidden="true" />Sample workspace</span>
                </div>
              </div>
              <div className="hero-vitality">
                <span className="vitality-icon"><Check aria-hidden="true" /></span>
                <span><small>FIELD VITALITY</small><strong>Healthy</strong><em><TrendingUp aria-hidden="true" /> +2.4% this week</em></span>
                <ArrowUpRight className="vitality-arrow" aria-hidden="true" />
              </div>
            </section>

            <div className="metrics-grid" aria-label="Farm summary metrics">
              <article className="metric-card">
                <span className="metric-icon metric-icon-green"><Map aria-hidden="true" /></span>
                <div className="metric-label">Active fields <span className="metric-trend"><ArrowUpRight aria-hidden="true" /> 2</span></div>
                <div className="metric-value">12 <small>fields</small></div>
                <p>Across 248 acres</p>
              </article>
              <article className="metric-card">
                <span className="metric-icon metric-icon-blue"><Droplets aria-hidden="true" /></span>
                <div className="metric-label">Average soil moisture <span className="metric-trend"><ArrowUpRight aria-hidden="true" /> 4.8%</span></div>
                <div className="metric-value">68<small>%</small></div>
                <p>Within target range</p>
              </article>
              <article className="metric-card">
                <span className="metric-icon metric-icon-amber"><CheckCircle2 aria-hidden="true" /></span>
                <div className="metric-label">Tasks completed <span className="metric-trend">Today</span></div>
                <div className="metric-value">{completedCount}<small> / {tasks.length}</small></div>
                <p>Keep the day moving</p>
              </article>
              <article className="metric-card">
                <span className="metric-icon metric-icon-teal"><CloudRain aria-hidden="true" /></span>
                <div className="metric-label">Rain expected <span className="metric-trend">24 hours</span></div>
                <div className="metric-value">8<small> mm</small></div>
                <p>Light showers overnight</p>
              </article>
            </div>
          </section>

          <div className="primary-dashboard-grid">
            <section id="fields" className="panel field-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">FIELD MONITORING</p>
                  <h2>Field health</h2>
                  <p className="panel-subtitle">Conditions across your active acres.</p>
                </div>
                <Button type="button" variant="ghost" size="icon" className="panel-icon-button" aria-label="More field options" title="More field options">
                  <MoreHorizontal aria-hidden="true" />
                </Button>
              </div>

              <div className="field-filters" role="tablist" aria-label="Filter fields by region">
                {(["All fields", "North", "South"] as const).map((filter) => (
                  <Button
                    key={filter}
                    type="button"
                    variant="ghost"
                    className={`filter-tab${fieldFilter === filter ? " filter-tab-active" : ""}`}
                    role="tab"
                    aria-selected={fieldFilter === filter}
                    onClick={() => setFieldFilter(filter)}
                  >
                    {filter}
                  </Button>
                ))}
              </div>

              <div className="field-map-visual" role="img" aria-label="Illustrated map of sample fields with crop conditions">
                <div className="map-caption"><span className="map-pin-dot" />Juniper Ridge · 12 fields</div>
                <svg viewBox="0 0 640 220" className="field-map-svg" aria-hidden="true">
                  <path className="plot-shape plot-shape-one" d="M38 42 C97 24 174 31 204 69 L186 183 C132 194 74 185 40 158 Z" />
                  <path className="plot-shape plot-shape-two" d="M215 44 C282 30 339 43 363 78 L349 178 C304 190 239 186 197 167 Z" />
                  <path className="plot-shape plot-shape-three" d="M383 54 C432 36 512 41 565 63 L583 154 C533 183 464 187 371 174 Z" />
                  <path className="plot-row-line" d="M55 72 C94 63 150 66 191 85 M49 99 C92 91 146 93 187 111 M46 127 C90 119 141 122 183 139 M224 69 C268 58 321 65 352 88 M218 97 C265 86 315 92 349 114 M210 125 C256 115 308 120 347 141 M396 76 C448 61 509 66 565 84 M391 104 C449 87 512 91 573 109 M383 132 C442 116 517 119 579 137" />
                  <path className="map-track" d="M28 202 C130 182 212 198 308 190 C409 182 508 199 612 181" />
                  <circle className="map-marker" cx="286" cy="79" r="8" />
                  <circle className="map-marker-ring" cx="286" cy="79" r="15" />
                </svg>
                <span className="map-label map-label-one">North 01</span>
                <span className="map-label map-label-two">North 02</span>
                <span className="map-label map-label-three">South 03</span>
                <div className="map-legend"><span><i className="legend-dot legend-healthy" />Healthy</span><span><i className="legend-dot legend-watch" />Watch</span></div>
              </div>

              <div className="field-list-heading"><span>FIELD</span><span>SOIL MOISTURE</span><span>CONDITION</span></div>
              <div className="field-list">
                {visibleFields.length > 0 ? visibleFields.map((field) => (
                  <div className="field-row" key={field.name}>
                    <span className="field-row-icon"><Sprout aria-hidden="true" /></span>
                    <span className="field-row-name"><strong>{field.name}</strong><small>{field.crop} · {field.acres} ac</small></span>
                    <span className="field-moisture"><progress value={field.moisture} max={100} aria-label={`${field.name} soil moisture ${field.moisture}%`} /><strong>{field.moisture}%</strong></span>
                    <span className={`health-pill health-${field.status.toLowerCase().replaceAll(" ", "-")}`}>{field.status}</span>
                  </div>
                )) : <p className="empty-state">No fields match “{searchText}”.</p>}
              </div>
              <Button type="button" variant="ghost" className="panel-footer-link" onClick={() => navigateToSection("fields")}>
                View all fields <ArrowRight aria-hidden="true" />
              </Button>
            </section>

            <aside className="insight-column">
              <section className="panel weather-panel">
                <div className="panel-heading compact-heading">
                  <div><p className="eyebrow">LOCAL CONDITIONS</p><h2>Today’s weather</h2></div>
                  <CloudSun className="weather-main-icon" aria-hidden="true" />
                </div>
                <div className="weather-summary"><strong>18°</strong><span><b>Partly cloudy</b><small>Feels like 17°</small></span></div>
                <div className="weather-forecast">
                  <div><Wind aria-hidden="true" /><span>Wind</span><strong>8 km/h</strong></div>
                  <div><Droplets aria-hidden="true" /><span>Rain</span><strong>8 mm</strong></div>
                  <div><Sun aria-hidden="true" /><span>UV index</span><strong>Moderate</strong></div>
                </div>
                <div className="weather-note"><CloudRain aria-hidden="true" /><span>Light showers expected overnight. Irrigation may be lower tomorrow.</span></div>
              </section>

              <section className="farmer-tip-panel">
                <div className="farmer-tip-copy">
                  <span className="tip-kicker"><Leaf aria-hidden="true" /> FIELD NOTE</span>
                  <h3>One small check can save a long day.</h3>
                  <p>South field 03 is a little drier than usual. A quick walk could help confirm the sensor reading.</p>
                  <Button type="button" variant="ghost" className="tip-link" onClick={() => navigateToSection("tasks")}>
                    Add a field check <ArrowRight aria-hidden="true" />
                  </Button>
                </div>
                <img src={farmerImage} alt="Friendly Fieldwise cartoon farmer" width={1024} height={1024} loading="lazy" />
              </section>
            </aside>
          </div>

          <div className="secondary-dashboard-grid">
            <section id="reports" className="panel chart-panel">
              <div className="panel-heading">
                <div><p className="eyebrow">RESOURCE PLANNING</p><h2>Water use</h2><p className="panel-subtitle">Applied irrigation compared with your plan.</p></div>
                <div className="chart-range-tabs" role="tablist" aria-label="Water use range">
                  {(["Week", "Season"] as const).map((range) => (
                    <Button
                      key={range}
                      type="button"
                      variant="ghost"
                      role="tab"
                      aria-selected={chartRange === range}
                      className={`range-tab${chartRange === range ? " range-tab-active" : ""}`}
                      onClick={() => setChartRange(range)}
                    >
                      {range}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="chart-summary"><strong>1,284 <small>m³</small></strong><span><TrendingUp aria-hidden="true" /> 6% below plan</span></div>
              <div className="water-chart" aria-label={`${chartRange} irrigation water use chart`}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="waterFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.2} />
                        <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 5" />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} tickCount={4} />
                    <Tooltip />
                    <Area type="monotone" dataKey="plan" stroke="var(--chart-3)" strokeDasharray="5 5" strokeWidth={2} fill="none" />
                    <Area type="monotone" dataKey="water" stroke="var(--chart-1)" strokeWidth={3} fill="url(#waterFill)" activeDot={{ r: 5 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-legend"><span><i className="chart-legend-dot chart-legend-water" />Applied water</span><span><i className="chart-legend-dot chart-legend-plan" />Planned</span><span className="chart-footnote">Sample sensor data</span></div>
            </section>

            <section id="tasks" className="panel tasks-panel">
              <div className="panel-heading">
                <div><p className="eyebrow">DAILY WORK</p><h2>Today’s tasks <span className="task-count">{tasks.length - completedCount} left</span></h2><p className="panel-subtitle">A steady start for the whole farm.</p></div>
                <Button type="button" variant="ghost" size="icon" className="panel-icon-button" aria-label="Add a task" title="Add a task" onClick={() => setTaskDialogOpen(true)}><Plus aria-hidden="true" /></Button>
              </div>
              <div className="task-list">
                {visibleTasks.length > 0 ? visibleTasks.map((task) => {
                  const done = completedTasks.has(task.id);
                  return (
                    <div className={`task-row${done ? " task-row-done" : ""}`} key={task.id}>
                      <Button type="button" variant="ghost" size="icon" className="task-check" aria-label={`${done ? "Mark incomplete" : "Complete"}: ${task.title}`} onClick={() => toggleTask(task.id)}>
                        {done ? <CheckCircle2 aria-hidden="true" /> : <span className="task-empty-check" />}
                      </Button>
                      <span className="task-row-copy"><strong>{task.title}</strong><small><Clock3 aria-hidden="true" />{task.due} <span>·</span> {task.category}</small></span>
                      <span className={`priority-pill priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
                    </div>
                  );
                }) : <p className="empty-state">No tasks match “{searchText}”.</p>}
              </div>
              <Button type="button" variant="ghost" className="panel-footer-link" onClick={() => setTaskDialogOpen(true)}>
                Add another task <Plus aria-hidden="true" />
              </Button>
            </section>
          </div>

          <section id="crop-plan" className="panel crop-plan-panel">
            <div className="panel-heading crop-heading">
              <div><p className="eyebrow">GROWING SEASON</p><h2>Crop plan</h2><p className="panel-subtitle">Keep the season moving, one field at a time.</p></div>
              <Button type="button" variant="outline" className="small-outline-button" onClick={exportReport}>Export field report <ArrowUpRight aria-hidden="true" /></Button>
            </div>
            <div className="crop-timeline">
              {cropStages.map((crop) => (
                <article className="crop-stage" key={crop.crop}>
                  <div className={`crop-stage-icon ${crop.color}`}><Wheat aria-hidden="true" /></div>
                  <div className="crop-stage-top"><span>{crop.field}</span><span>{crop.progress}%</span></div>
                  <h3>{crop.crop}</h3>
                  <p>{crop.stage}</p>
                  <progress className={`crop-progress ${crop.color}`} value={crop.progress} max={100} aria-label={`${crop.crop} seasonal progress ${crop.progress}%`} />
                  <div className="crop-stage-foot"><span>Season progress</span><span>Week {Math.round(crop.progress / 6) + 2}</span></div>
                </article>
              ))}
            </div>
            <div className="crop-plan-footer"><span><CalendarDays aria-hidden="true" /> Next planning checkpoint</span><strong>December 4 · Winter cover review</strong><Button type="button" variant="ghost" size="icon" className="panel-icon-button" aria-label="Open crop plan details" title="Open crop plan details"><ArrowRight aria-hidden="true" /></Button></div>
          </section>

          <section id="automation" className="automation-section">
            <div className="section-title-row">
              <div><p className="eyebrow">SMART WORKFLOWS</p><h2>Automation</h2><p className="panel-subtitle">Small rules that help your team stay ahead.</p></div>
              <span className="preview-mode"><span className="status-dot" />Preview mode</span>
            </div>
            <div className="automation-grid">
              <article className="automation-rule">
                <span className="rule-icon rule-icon-water"><Droplets aria-hidden="true" /></span>
                <div className="rule-copy"><div className="rule-title-row"><h3>Soil moisture watch</h3><span className={`rule-state${automation.soil ? " rule-state-active" : ""}`}>{automation.soil ? "On" : "Off"}</span></div><p>Flag a field when moisture falls below 32%.</p><small>North and east fields · Sensor rule</small></div>
                <Switch checked={automation.soil} onCheckedChange={(checked) => toggleRule("soil", checked)} aria-label="Enable soil moisture watch" />
              </article>
              <article className="automation-rule">
                <span className="rule-icon rule-icon-weather"><Thermometer aria-hidden="true" /></span>
                <div className="rule-copy"><div className="rule-title-row"><h3>Frost heads-up</h3><span className={`rule-state${automation.frost ? " rule-state-active" : ""}`}>{automation.frost ? "On" : "Off"}</span></div><p>Surface an alert when the forecast drops below 4°C.</p><small>Overnight forecast · Weather rule</small></div>
                <Switch checked={automation.frost} onCheckedChange={(checked) => toggleRule("frost", checked)} aria-label="Enable frost heads-up" />
              </article>
              <article className="automation-rule">
                <span className="rule-icon rule-icon-crop"><Leaf aria-hidden="true" /></span>
                <div className="rule-copy"><div className="rule-title-row"><h3>Rain-aware irrigation</h3><span className={`rule-state${automation.water ? " rule-state-active" : ""}`}>{automation.water ? "On" : "Off"}</span></div><p>Reduce planned watering when rain is expected.</p><small>All fields · Planning rule</small></div>
                <Switch checked={automation.water} onCheckedChange={(checked) => toggleRule("water", checked)} aria-label="Enable rain-aware irrigation" />
              </article>
            </div>
            <div className="automation-notice"><CircleAlert aria-hidden="true" /><span>Preview controls only. These sample rules do not operate real irrigation or farm equipment.</span><Button type="button" variant="ghost" className="notice-link" onClick={() => navigateToSection("integrations")}>Review connections <ArrowRight aria-hidden="true" /></Button></div>
          </section>

          <section id="integrations" className="integration-section">
            <div className="section-title-row">
              <div><p className="eyebrow">FARM COMMUNICATIONS</p><h2>Connected services</h2><p className="panel-subtitle">Connect the farm’s shared business accounts when you’re ready.</p></div>
              <span className="connection-summary"><span className="connection-summary-dot" />0 connected</span>
            </div>
            <div className="integration-grid">
              <article className="integration-card">
                <div className="integration-card-top"><span className="service-logo service-logo-whatsapp"><MessageCircle aria-hidden="true" /><Phone aria-hidden="true" /></span><span className="connection-status">Not linked</span></div>
                <h3>WhatsApp Business</h3>
                <p>Prepare farm updates and operational alerts for your shared business number.</p>
                <div className="integration-permissions"><span><Check aria-hidden="true" />Business account</span><span><Check aria-hidden="true" />Farm-wide connection</span></div>
                <Button type="button" variant="outline" className="integration-action" onClick={() => setConnectionDialog("WhatsApp Business")}>Connection setup <ArrowRight aria-hidden="true" /></Button>
              </article>
              <article className="integration-card">
                <div className="integration-card-top"><span className="service-logo service-logo-meta"><span aria-hidden="true">f</span></span><span className="connection-status">Not linked</span></div>
                <h3>Meta Ads</h3>
                <p>Bring Facebook campaign performance into your farm’s promotion view.</p>
                <div className="integration-permissions"><span><Check aria-hidden="true" />Campaign insights</span><span><Check aria-hidden="true" />Farm-wide connection</span></div>
                <Button type="button" variant="outline" className="integration-action" onClick={() => setConnectionDialog("Meta Ads")}>Connection setup <ArrowRight aria-hidden="true" /></Button>
              </article>
            </div>
            <p className="integration-footnote"><ShieldCheck aria-hidden="true" />Facebook connection covers ad campaigns only; Facebook page posting and messages are not included.</p>
          </section>

          <footer className="dashboard-footer"><span><Sprout aria-hidden="true" />Fieldwise</span><span>Sample farm dashboard · Account connections are not linked in this preview.</span><Button type="button" variant="ghost" className="footer-link" onClick={exportReport}>Download sample report <Download aria-hidden="true" /></Button></footer>
        </main>
      </div>

      <Dialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen}>
        <DialogContent className="fieldwise-dialog">
          <DialogHeader>
            <span className="dialog-kicker">DAILY WORK</span>
            <DialogTitle>Add a farm task</DialogTitle>
            <DialogDescription>Keep the next job in view for your team.</DialogDescription>
          </DialogHeader>
          <form className="task-form" onSubmit={addTask}>
            <label htmlFor="task-title">Task name</label>
            <Input id="task-title" value={newTaskTitle} onChange={(event) => setNewTaskTitle(event.target.value)} placeholder="e.g. Check the west field" autoFocus />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setTaskDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={!newTaskTitle.trim()}>Add task</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={notificationsOpen} onOpenChange={setNotificationsOpen}>
        <DialogContent className="fieldwise-dialog notification-dialog">
          <DialogHeader><span className="dialog-kicker">FARM ALERTS</span><DialogTitle>Things to keep an eye on</DialogTitle><DialogDescription>Sample field and operations updates.</DialogDescription></DialogHeader>
          <div className="alert-list">
            {alerts.map((alert) => {
              const Icon = alert.icon;
              return <div className="alert-row" key={alert.title}><span className={`alert-icon alert-icon-${alert.tone}`}><Icon aria-hidden="true" /></span><span><strong>{alert.title}</strong><small>{alert.detail}</small></span>{!alertsRead && <i className="alert-unread-dot" />}</div>;
            })}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAlertsRead(true)}>{alertsRead ? "All alerts read" : "Mark all read"}</Button>
            <Button type="button" onClick={() => { setNotificationsOpen(false); navigateToSection("automation"); }}>Review automation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={connectionDialog !== null} onOpenChange={(open) => { if (!open) setConnectionDialog(null); }}>
        <DialogContent className="fieldwise-dialog connection-dialog">
          <DialogHeader>
            <span className={`service-logo ${connectionDialog === "Meta Ads" ? "service-logo-meta" : "service-logo-whatsapp"}`}>
              {connectionDialog === "Meta Ads" ? <span aria-hidden="true">f</span> : <><MessageCircle aria-hidden="true" /><Phone aria-hidden="true" /></>}
            </span>
            <span className="dialog-kicker">SHARED FARM ACCOUNT</span>
            <DialogTitle>{connectionDialog ?? "Service"} setup</DialogTitle>
            <DialogDescription>This preview still uses sample data. The farm’s shared account must be linked through the secure workspace connection before live account details appear here.</DialogDescription>
          </DialogHeader>
          <div className="connection-note"><ShieldCheck aria-hidden="true" /><span>Only the farm account owner should approve access. The current preview does not send messages or change campaigns.</span></div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setConnectionDialog(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {notice && <div className="status-toast" role="status" aria-live="polite"><CheckCircle2 aria-hidden="true" />{notice}<Button type="button" variant="ghost" size="icon" aria-label="Dismiss message" onClick={dismissNotice}><X aria-hidden="true" /></Button></div>}
    </div>
  );
}
