import {
  LayoutDashboard,
  House,
  ChartNoAxesCombined,
  BrainCircuit,
  
} from "lucide-react";

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
}

const menuItems = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Properties", icon: House },
  { name: "Price Prediction", icon: BrainCircuit },
  { name: "Market Analysis", icon: ChartNoAxesCombined },
  { name: "Model Performance", icon: BrainCircuit },
];

export default function Sidebar({
  activePage,
  onNavigate
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <h2 className="logo">Estate<span>IQ</span></h2>
      <p className="sidebar-label">MAIN MENU</p>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <a
              href="#"
              key={item.name}
              className={`menu-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.name);
              }}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </a>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        US Real Estate Intelligence
      </div>
    </aside>
  );
}
