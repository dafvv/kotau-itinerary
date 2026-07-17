export function PageLoading() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center w-full h-full pointer-events-auto">
      <div className="text-center animate-in fade-in duration-200">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" />
        <p className="text-xs font-bold text-text-secondary tracking-wide">Memuat...</p>
      </div>
    </div>
  )
}
