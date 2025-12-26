import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Package,
  ClipboardCheck,
  FileText,
  Settings,
  LogOut,
  X,
} from "lucide-react";

const Sidebar = ({ isOpen, onClose, onLogout, isStaff = false }) => {
  const adminMenuItems = [
    { path: "/admin", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/admin/attendance", icon: ClipboardCheck, label: "Attendance" },
    { path: "/admin/billing", icon: ShoppingBag, label: "Billing" },
    { path: "/admin/stock", icon: Package, label: "Stock" },
    { path: "/admin/staff", icon: Users, label: "Staff" },
    { path: "/admin/reports", icon: FileText, label: "Reports" },
    { path: "/admin/settings", icon: Settings, label: "Settings" },
  ];

  const staffMenuItems = [
    { path: "/staff", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/staff/attendance", icon: ClipboardCheck, label: "Attendance" },
    { path: "/staff/billing", icon: ShoppingBag, label: "Billing" },
  ];

  const menuItems = isStaff ? staffMenuItems : adminMenuItems;

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-screen w-64 bg-gradient-to-b from-green-800 to-green-900 text-white z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Logo Section */}
        <div className="flex items-center justify-between p-6 border-b border-green-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center overflow-hidden">
              <img
                src="/logo.png"
                alt="JK"
                className="w-full h-full object-contain p-1"
              />
            </div>
            <div>
              <h1 className="font-bold text-lg">JK Fancy Store</h1>
              <p className="text-xs text-green-300">
                {isStaff ? "Staff Panel" : "Admin Panel"}
              </p>
            </div>
          </div>

          {/* Close button for mobile */}
          <button
            onClick={onClose}
            className="lg:hidden text-white hover:bg-green-700 p-1 rounded"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-6 scrollbar-hide">
          <ul className="space-y-2 px-4">
            {menuItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                      isActive
                        ? "bg-green-700 shadow-lg"
                        : "hover:bg-green-700/50"
                    }`
                  }
                  end
                >
                  <item.icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-green-700">
          <button
            onClick={onLogout}
            className="flex items-center space-x-3 w-full px-4 py-3 rounded-lg hover:bg-red-600 transition-colors duration-200"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
