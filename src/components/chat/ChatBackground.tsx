export function ChatBackground() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.15)_0%,rgba(0,0,0,0)_50%)]" />
      <div className="absolute top-[-10%] -left-10 w-[40rem] h-[40rem] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] -right-10 w-[40rem] h-[40rem] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />
    </div>
  );
}
