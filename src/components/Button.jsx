import React from "react";

const Button = ({
  children,
  onClick,
  variant = "primary",
  size = "md",
  fullWidth = false,
  disabled = false,
  loading = false,
  icon: Icon,
  type = "button",
}) => {
  const baseClasses =
    "font-medium rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 btn-press";

  const variants = {
    primary:
      "bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg disabled:bg-green-300",
    secondary:
      "bg-gray-600 hover:bg-gray-700 text-white shadow-md hover:shadow-lg disabled:bg-gray-300",
    outline:
      "border-2 border-green-600 text-green-600 hover:bg-green-50 disabled:border-gray-300 disabled:text-gray-300",
    danger:
      "bg-red-600 hover:bg-red-700 text-white shadow-md hover:shadow-lg disabled:bg-red-300",
    success:
      "bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg disabled:bg-green-300",
  };

  const sizes = {
    sm: "px-3 py-2 text-sm",
    md: "px-4 py-3 text-base",
    lg: "px-6 py-4 text-lg",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        ${baseClasses}
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? "w-full" : ""}
        ${disabled || loading ? "opacity-50 cursor-not-allowed" : ""}
      `}
    >
      {loading ? (
        <>
          <div className="spinner w-4 h-4 border-2"></div>
          <span>Loading...</span>
        </>
      ) : (
        <>
          {Icon && <Icon size={18} />}
          <span>{children}</span>
        </>
      )}
    </button>
  );
};

export default Button;
