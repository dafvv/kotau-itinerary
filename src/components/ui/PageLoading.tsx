export function PageLoading() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center w-full h-full pointer-events-auto">
      <div className="text-center animate-in fade-in duration-150">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin border-4 border-neutral-900 border-t-bauhaus-yellow shadow-hard-sm" />
        <p className="text-xs font-black text-neutral-900 uppercase tracking-widest">Memuat...</p>
      </div>
    </div>
  )
}
