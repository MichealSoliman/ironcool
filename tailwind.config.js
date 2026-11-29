/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./*.html",
    "./articles/**/*.html",
    "./articles-info/**/*.html",
    "./services/**/*.html"
  ],
  safelist: [
    // Navbar & Mobile Menu JS-toggled & Structural Classes
    'fixed', 'top-0', 'left-0', 'right-0', 'w-full', 'z-50', 'z-40', 'h-16', 'bg-gray-800', 'bg-gray-900',
    'shadow-md', 'shadow-sm', 'shadow-lg', 'sticky-top', 'transition-all', 'duration-300',
    'max-w-7xl', 'mx-auto', 'px-2', 'px-3', 'px-4', 'sm:px-6', 'lg:px-8', 'py-2', 'pt-2', 'pb-3',
    'flex', 'inline-flex', 'items-center', 'justify-between', 'justify-center', 'flex-1',
    'space-x-4', 'rtl:space-x-reverse', 'space-y-1', 'space-y-2', 'space-y-4',
    'sm:hidden', 'sm:block', 'hidden', 'block', 'show', 'd-none', 'd-block', 'active', 'disabled', 'rotate-180',
    'text-gray-300', 'text-gray-400', 'text-white', 'text-sm', 'text-base', 'text-lg', 'font-medium', 'font-bold',
    'hover:bg-gray-700', 'hover:text-white', 'hover:bg-blue-700', 'hover:bg-blue-800',
    'focus:outline-none', 'focus:ring-2', 'focus:ring-white', 'focus:ring-offset-2', 'focus:ring-offset-gray-800',
    'rounded-md', 'rounded-lg', 'rounded-full', 'rounded-circle', 'sr-only',
    'animate', 'animated', 'ripple', 'lazy', 'opacity-0', 'opacity-100', 'translate-x-0', '-translate-x-full', 'translate-x-full',
    // Safelisted custom & arbitrary classes
    'group-hover:translate-x-[-100%]', 'hover:bg-primary', 'hover:text-primary', 'bg-primary', 'text-primary', 'py-3.5', 'border-gray-150'
  ],
  theme: {
    extend: {
      colors: {
        primary: 'var(--primary, #06A3DA)',
        gray: {
          150: '#eef0f4',
        }
      }
    },
  },
  plugins: [],
}
