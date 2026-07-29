export default function Page() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl font-bold mb-8">🎯 Typing Master - MVP Ready</h1>
        <div className="space-y-4">
          <a
            href="/pages/level-selection"
            className="block w-full max-w-sm mx-auto bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Browse Lessons 📚
          </a>
          <a
            href="/pages/lesson/lesson1"
            className="block w-full max-w-sm mx-auto bg-green-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-green-700 transition-colors"
          >
            Quick Start 🚀
          </a>
        </div>
      </div>
    </main>
  );
}