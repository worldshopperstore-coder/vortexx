export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-900 px-4
                    bg-[radial-gradient(ellipse_at_top_left,_theme(colors.brand.950)_0%,_transparent_60%),
                          radial-gradient(ellipse_at_bottom_right,_theme(colors.purple.950)_0%,_transparent_60%)]">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl gradient-brand flex items-center justify-center mb-4 shadow-2xl shadow-brand-500/30">
            <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none">
              <path d="M8 24C8 15.163 15.163 8 24 8s16 7.163 16 16-7.163 16-16 16S8 32.837 8 24Z" fill="white" fillOpacity=".15"/>
              <path d="M24 14c-1.657 3.314-2.5 6.5-2.5 10s.843 6.686 2.5 10M14 20c3.314 1.657 6.5 2.5 10 2.5s6.686-.843 10-2.5M14 28c3.314-1.657 6.5-2.5 10-2.5s6.686.843 10 2.5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <h1 className="font-display text-2xl font-bold text-surface-50">Vortex</h1>
          <p className="text-surface-200 text-sm mt-1">Topluluğunuz için bir alan</p>
        </div>
        {children}
      </div>
    </div>
  );
}
