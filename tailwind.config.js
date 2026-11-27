/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gemini: {
          bg: '#131314',
          navy: '#0B0F1A',
          surface: '#1E1F20',
          elevated: '#282A2C',
          border: '#2C2D2E',
          'border-hover': '#3C4043',
          text: '#E3E3E3',
          muted: '#9AA0A6',
          blue: '#4E82EE',
          cyan: '#38BDF8',
          purple: '#9B72CF',
          pink: '#D96570',
        },
      },
      fontFamily: {
        sans: [
          '"Google Sans"',
          '"Noto Sans"',
          '"Noto Sans Kannada"',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        kannada: [
          '"Noto Sans Kannada"',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          'Menlo',
          'Consolas',
          'monospace',
        ],
      },
      backgroundImage: {
        'gemini-gradient': 'linear-gradient(135deg, #38BDF8 0%, #4E82EE 35%, #9B72CF 70%, #D96570 100%)',
        'gemini-gradient-subtle': 'linear-gradient(135deg, rgba(56, 189, 248, 0.14) 0%, rgba(78, 130, 238, 0.14) 40%, rgba(155, 114, 207, 0.14) 100%)',
        'mic-gradient': 'linear-gradient(135deg, #EA4335 0%, #9B72CF 60%, #38BDF8 100%)',
      },
      boxShadow: {
        'gemini-glow': '0 0 28px -3px rgba(78, 130, 238, 0.35), 0 0 18px -4px rgba(155, 114, 207, 0.3)',
        'cyan-glow': '0 0 24px -4px rgba(56, 189, 248, 0.35)',
        'mic-glow': '0 0 22px 2px rgba(234, 67, 53, 0.45)',
        'card-glow': '0 8px 30px -6px rgba(0, 0, 0, 0.65), 0 0 20px -4px rgba(56, 189, 248, 0.14)',
        'pill-dock': '0 12px 34px -6px rgba(0, 0, 0, 0.85), 0 0 0 1px #2C2D2E',
      },
      keyframes: {
        wave: {
          '0%, 100%': { height: '8px' },
          '50%': { height: '24px' },
        },
        sparklePulse: {
          '0%, 100%': { opacity: '0.7', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.12)' },
        },
      },
      animation: {
        wave: 'wave 1.2s ease-in-out infinite',
        'sparkle-pulse': 'sparklePulse 2.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
