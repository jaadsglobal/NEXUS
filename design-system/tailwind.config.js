/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary Colors (Violet)
        primary: {
          50: '#f3f1ff',
          100: '#ebe5ff', 
          200: '#d9d0ff',
          300: '#bea8ff',
          400: '#9d77ff',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        // Secondary Colors (Teal)
        secondary: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        // Neutral Colors (Warm grays)
        neutral: {
          50: '#fafaf9',
          100: '#f5f5f4',
          200: '#e7e5e4',
          300: '#d6d3d1',
          400: '#a8a29e',
          500: '#78716c',
          600: '#57534e',
          700: '#44403c',
          800: '#292524',
          900: '#1c1917',
        },
        // Glass Surface Colors
        glass: {
          light: 'rgba(255, 255, 255, 0.15)',
          medium: 'rgba(255, 255, 255, 0.25)',
          heavy: 'rgba(255, 255, 255, 0.4)',
        },
        // Role-based Colors
        role: {
          'super-admin': '#7c3aed',
          'admin': '#8b5cf6',
          'agent': '#14b8a6',
          'owner': '#f59e0b',
          'tenant': '#3b82f6',
        },
        // Semantic Colors
        success: '#10b981',
        warning: '#f59e0b', 
        error: '#ef4444',
        info: '#3b82f6',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Monaco', 'monospace'],
      },
      fontSize: {
        'xs': '0.75rem',
        'sm': '0.875rem', 
        'base': '1rem',
        'lg': '1.125rem',
        'xl': '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
        '5xl': '3rem',
      },
      spacing: {
        '18': '4.5rem',
        '72': '18rem',
        '84': '21rem',
        '96': '24rem',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      backdropBlur: {
        'xs': '2px',
        'sm': '4px',
        'md': '12px',
        'lg': '20px',
        'xl': '40px',
      },
      boxShadow: {
        'glass-sm': '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
        'glass-md': '0 4px 6px rgba(0, 0, 0, 0.07), 0 2px 4px rgba(0, 0, 0, 0.03)',
        'glass-lg': '0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)',
        'glass-xl': '0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)',
      },
      animation: {
        'modal-in': 'modal-in 0.3s ease-out',
        'slide-in-right': 'slide-in-right 0.3s ease-out',
        'skeleton-loading': 'skeleton-loading 1.5s ease-in-out infinite',
        'fade-in': 'fade-in 0.2s ease-out',
        'scale-in': 'scale-in 0.2s ease-out',
      },
      keyframes: {
        'modal-in': {
          '0%': {
            opacity: '0',
            transform: 'scale(0.95) translateY(-10px)',
          },
          '100%': {
            opacity: '1',
            transform: 'scale(1) translateY(0)',
          },
        },
        'slide-in-right': {
          '0%': {
            transform: 'translateX(100%)',
            opacity: '0',
          },
          '100%': {
            transform: 'translateX(0)',
            opacity: '1',
          },
        },
        'skeleton-loading': {
          '0%': {
            'background-position': '200% 0',
          },
          '100%': {
            'background-position': '-200% 0',
          },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { 
            opacity: '0',
            transform: 'scale(0.95)',
          },
          '100%': { 
            opacity: '1',
            transform: 'scale(1)',
          },
        },
      },
      backgroundImage: {
        'gradient-glass': 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.1) 100%)',
      },
      // Custom utilities for glassmorphism
      utilities: {
        '.glass-light': {
          'background-color': 'rgba(255, 255, 255, 0.15)',
          'backdrop-filter': 'blur(4px)',
          '-webkit-backdrop-filter': 'blur(4px)',
        },
        '.glass-medium': {
          'background-color': 'rgba(255, 255, 255, 0.25)',
          'backdrop-filter': 'blur(12px)',
          '-webkit-backdrop-filter': 'blur(12px)',
        },
        '.glass-heavy': {
          'background-color': 'rgba(255, 255, 255, 0.4)',
          'backdrop-filter': 'blur(20px)',
          '-webkit-backdrop-filter': 'blur(20px)',
        },
        '.glass-border': {
          'border': '1px solid rgba(255, 255, 255, 0.2)',
        },
        '.text-gradient': {
          'background': 'linear-gradient(135deg, var(--tw-gradient-from), var(--tw-gradient-to))',
          '-webkit-background-clip': 'text',
          'background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
    require('@tailwindcss/aspect-ratio'),
    // Custom plugin for glassmorphism utilities
    function({ addUtilities, theme }) {
      const glassUtilities = {
        '.glass-light': {
          'background-color': 'rgba(255, 255, 255, 0.15)',
          'backdrop-filter': 'blur(4px)',
          '-webkit-backdrop-filter': 'blur(4px)',
          'border': '1px solid rgba(255, 255, 255, 0.2)',
        },
        '.glass-medium': {
          'background-color': 'rgba(255, 255, 255, 0.25)', 
          'backdrop-filter': 'blur(12px)',
          '-webkit-backdrop-filter': 'blur(12px)',
          'border': '1px solid rgba(255, 255, 255, 0.2)',
        },
        '.glass-heavy': {
          'background-color': 'rgba(255, 255, 255, 0.4)',
          'backdrop-filter': 'blur(20px)',
          '-webkit-backdrop-filter': 'blur(20px)',
          'border': '1px solid rgba(255, 255, 255, 0.2)',
        },
        '.glass-hover': {
          'transition': 'all 0.3s ease',
          '&:hover': {
            'transform': 'translateY(-2px)',
            'box-shadow': theme('boxShadow.glass-lg'),
            'background-color': 'rgba(255, 255, 255, 0.3)',
          },
        },
        '.glass-active': {
          '&:active': {
            'transform': 'scale(0.95)',
            'box-shadow': theme('boxShadow.glass-sm'),
          },
        },
        '.text-gradient-primary': {
          'background': `linear-gradient(135deg, ${theme('colors.primary.500')}, ${theme('colors.secondary.500')})`,
          '-webkit-background-clip': 'text',
          'background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
        },
        '.btn-glass': {
          'background-color': 'rgba(255, 255, 255, 0.25)',
          'backdrop-filter': 'blur(12px)',
          '-webkit-backdrop-filter': 'blur(12px)',
          'border': '1px solid rgba(255, 255, 255, 0.2)',
          'transition': 'all 0.3s ease',
          '&:hover': {
            'background-color': 'rgba(255, 255, 255, 0.35)',
            'transform': 'translateY(-1px)',
            'box-shadow': theme('boxShadow.glass-lg'),
          },
          '&:active': {
            'transform': 'scale(0.98)',
          },
        },
      };
      
      addUtilities(glassUtilities);
    },
    // Custom plugin for role-based utilities
    function({ addUtilities, theme }) {
      const roleUtilities = {};
      const roles = ['super-admin', 'admin', 'agent', 'owner', 'tenant'];
      
      roles.forEach(role => {
        const color = theme(`colors.role.${role}`);
        roleUtilities[`.role-${role}`] = {
          'color': color,
        };
        roleUtilities[`.bg-role-${role}`] = {
          'background-color': color,
        };
        roleUtilities[`.border-role-${role}`] = {
          'border-color': color,
        };
        roleUtilities[`.role-badge-${role}`] = {
          'background-color': `${color}20`,
          'color': color,
          'border': `1px solid ${color}40`,
        };
      });
      
      addUtilities(roleUtilities);
    },
  ],
  // Dark mode support
  darkMode: 'class',
  // Responsive breakpoints
  screens: {
    'xs': '475px',
    'sm': '640px',
    'md': '768px',
    'lg': '1024px',
    'xl': '1280px',
    '2xl': '1536px',
  },
}