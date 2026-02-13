export function BackgroundBlobs() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Base gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#e8f5f0] via-[#f0e8f5] to-[#e8f0f5]" />
      
      {/* Mint blob - top left */}
      <div 
        className="absolute -top-32 -right-32 h-[500px] w-[500px] rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(circle, #a8e6cf 0%, transparent 70%)" }}
      />
      
      {/* Lavender blob - center right */}
      <div 
        className="absolute top-1/3 -left-48 h-[600px] w-[600px] rounded-full opacity-50 blur-3xl"
        style={{ background: "radial-gradient(circle, #d4b8e8 0%, transparent 70%)" }}
      />
      
      {/* Sky Blue blob - bottom */}
      <div 
        className="absolute -bottom-32 right-1/4 h-[450px] w-[450px] rounded-full opacity-50 blur-3xl"
        style={{ background: "radial-gradient(circle, #87ceeb 0%, transparent 70%)" }}
      />
      
      {/* Additional soft mint blob */}
      <div 
        className="absolute top-1/2 right-1/3 h-[350px] w-[350px] rounded-full opacity-40 blur-3xl"
        style={{ background: "radial-gradient(circle, #b8e8d4 0%, transparent 70%)" }}
      />
    </div>
  )
}
