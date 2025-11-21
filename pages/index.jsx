import Link from 'next/link';

export default function Home() {

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Vehicle Collisions Dashboard
          </h1>
          <p className="text-xl text-gray-700 mb-8">
            Explore comprehensive vehicle collision data for New York City
          </p>
          <p className="text-lg text-gray-600 mb-12">
            Interactive visualizations, detailed reports, and insightful analytics
            to understand traffic safety patterns across NYC boroughs.
          </p>

          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <Link href="/explore" className="h-full">
              <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow cursor-pointer transform hover:scale-105 h-full flex flex-col">
                <div className="text-4xl mb-4">📊</div>
                <h2 className="text-2xl font-semibold text-gray-800 mb-3">
                  Explore Data
                </h2>
                <p className="text-gray-600 flex-grow">
                  Browse interactive visualizations with advanced filtering options
                </p>
              </div>
            </Link>

            <Link href="/report" className="h-full">
              <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow cursor-pointer transform hover:scale-105 h-full flex flex-col">
                <div className="text-4xl mb-4">📄</div>
                <h2 className="text-2xl font-semibold text-gray-800 mb-3">
                  Generate Report
                </h2>
                <p className="text-gray-600 flex-grow">
                  Create detailed reports with statistics and insights
                </p>
              </div>
            </Link>

            <Link href="/about" className="h-full">
              <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow cursor-pointer transform hover:scale-105 h-full flex flex-col">
                <div className="text-4xl mb-4">👥</div>
                <h2 className="text-2xl font-semibold text-gray-800 mb-3">
                  About the Project
                </h2>
                <p className="text-gray-600 flex-grow">
                  Learn about the project team and contributions
                </p>
              </div>
            </Link>
          </div>

          <div className="mt-16 bg-white rounded-lg shadow-lg p-8 text-left">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Features</h2>
            <ul className="space-y-3 text-gray-700">
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">✓</span>
                <span>Interactive charts with filtering and search capabilities</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">✓</span>
                <span>Multi-dimensional data exploration by borough, year, vehicle type, and more</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">✓</span>
                <span>Natural language search parsing for intuitive data queries</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">✓</span>
                <span>Comprehensive reports with key statistics and insights</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">✓</span>
                <span>Responsive design optimized for desktop and mobile devices</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

