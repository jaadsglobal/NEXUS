/** @type {import('tailwindcss').Config} */
module.exports = {
	darkMode: ['class'],
	content: [
		'./moon-crm/pages/**/*.{ts,tsx}',
		'./moon-crm/components/**/*.{ts,tsx}',
		'./moon-crm/app/**/*.{ts,tsx}',
		'./moon-crm/src/**/*.{ts,tsx}',
		'./moon-crm/index.html',
		'./pages/**/*.{ts,tsx}',
		'./components/**/*.{ts,tsx}',
		'./app/**/*.{ts,tsx}',
		'./src/**/*.{ts,tsx}',
		'./index.html',
	],
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px',
			},
		},
		extend: {
			colors: {
				// MoOn CRM Glassmorphism Colors
				primary: {
					50: '#f3f1ff',
					100: '#ebe5ff',
					200: '#d9d0ff',
					300: '#bea8ff',
					400: '#9d77ff',
					500: '#8b5cf6', // Main primary
					600: '#7c3aed',
					700: '#6d28d9',
					800: '#5b21b6',
					900: '#4c1d95',
					DEFAULT: '#8b5cf6',
					foreground: '#ffffff',
				},
				secondary: {
					50: '#f0fdfa',
					100: '#ccfbf1',
					200: '#99f6e4',
					300: '#5eead4',
					400: '#2dd4bf',
					500: '#14b8a6', // Main secondary
					600: '#0d9488',
					700: '#0f766e',
					800: '#115e59',
					900: '#134e4a',
					DEFAULT: '#14b8a6',
					foreground: '#ffffff',
				},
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
				// Semantic colors
				success: '#10b981',
				warning: '#f59e0b',
				error: '#ef4444',
				info: '#3b82f6',
				// Role-based colors
				role: {
					'super-admin': '#7c3aed',
					'admin': '#8b5cf6',
					'agent': '#14b8a6',
					'owner': '#f59e0b',
					'tenant': '#3b82f6',
				},
				// Shadcn compatibility
				border: '#e7e5e4',
				input: '#e7e5e4',
				ring: '#8b5cf6',
				background: '#ffffff',
				foreground: '#1c1917',
				destructive: {
					DEFAULT: '#ef4444',
					foreground: '#ffffff',
				},
				muted: {
					DEFAULT: '#f5f5f4',
					foreground: '#57534e',
				},
				accent: {
					DEFAULT: '#f3f1ff',
					foreground: '#6d28d9',
				},
				popover: {
					DEFAULT: '#ffffff',
					foreground: '#1c1917',
				},
				card: {
					DEFAULT: '#ffffff',
					foreground: '#1c1917',
				},
			},
			borderRadius: {
				lg: '12px',
				md: '8px',
				sm: '4px',
				xl: '16px',
				'2xl': '20px',
			},
			backdropBlur: {
				xs: '2px',
				sm: '4px',
				md: '12px',
				lg: '20px',
				xl: '40px',
			},
			boxShadow: {
				'glass-sm': '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
				'glass-md': '0 4px 6px rgba(0, 0, 0, 0.07), 0 2px 4px rgba(0, 0, 0, 0.03)',
				'glass-lg': '0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)',
				'glass-xl': '0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)',
			},
			keyframes: {
				'accordion-down': {
					from: { height: 0 },
					to: { height: 'var(--radix-accordion-content-height)' },
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: 0 },
				},
				'fade-in': {
					'0%': { opacity: '0', transform: 'translateY(10px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' },
				},
				'fade-out': {
					'0%': { opacity: '1', transform: 'translateY(0)' },
					'100%': { opacity: '0', transform: 'translateY(10px)' },
				},
				'slide-in': {
					'0%': { transform: 'translateX(-100%)' },
					'100%': { transform: 'translateX(0)' },
				},
				'slide-out': {
					'0%': { transform: 'translateX(0)' },
					'100%': { transform: 'translateX(-100%)' },
				},
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in': 'fade-in 0.3s ease-out',
				'fade-out': 'fade-out 0.3s ease-out',
				'slide-in': 'slide-in 0.3s ease-out',
				'slide-out': 'slide-out 0.3s ease-out',
			},
		},
	},
	plugins: [
		require('tailwindcss-animate'),
		function({ addUtilities }) {
			const newUtilities = {
				'.glass-light': {
					backgroundColor: 'rgba(255, 255, 255, 0.15)',
					backdropFilter: 'blur(4px)',
					WebkitBackdropFilter: 'blur(4px)',
				},
				'.glass-medium': {
					backgroundColor: 'rgba(255, 255, 255, 0.25)',
					backdropFilter: 'blur(12px)',
					WebkitBackdropFilter: 'blur(12px)',
				},
				'.glass-heavy': {
					backgroundColor: 'rgba(255, 255, 255, 0.4)',
					backdropFilter: 'blur(20px)',
					WebkitBackdropFilter: 'blur(20px)',
				},
			}
			addUtilities(newUtilities)
		},
	],
}
