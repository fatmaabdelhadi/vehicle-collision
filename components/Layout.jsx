import Link from 'next/link';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <Link href="/">
              <h1 className="text-2xl font-bold text-gray-900 cursor-pointer hover:text-blue-600 transition-colors">
                Vehicle Collisions Dashboard
              </h1>
            </Link>
            <nav className="space-x-6">
              <Link href="/">
                <span className="text-gray-600 hover:text-gray-900 cursor-pointer font-medium">Home</span>
              </Link>
              <Link href="/explore">
                <span className="text-gray-600 hover:text-gray-900 cursor-pointer font-medium">Explore</span>
              </Link>
              <Link href="/report">
                <span className="text-gray-600 hover:text-gray-900 cursor-pointer font-medium">Report</span>
              </Link>
              <Link href="/about">
                <span className="text-gray-600 hover:text-gray-900 cursor-pointer font-medium">About</span>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-gray-600 text-sm">
            Vehicle Collisions Dashboard - Data Engineering & Visualization Project
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;

