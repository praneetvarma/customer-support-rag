export default function Navbar() {
  return (
    <nav className="w-full bg-blue-600 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">
          AI Customer Support Assistant
        </h1>

        <p className="text-sm">
          Powered by RAG + Gemini
        </p>
      </div>
    </nav>
  );
}