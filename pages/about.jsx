import Link from 'next/link';

export default function About() {
  const teamMembers = [
    {
      name: 'Team Member 1',
      role: 'Data Engineer',
      researchQuestions: [
        'What are the most common contributing factors to vehicle collisions?',
        'How do crash patterns vary by borough and time of day?',
      ],
      contributions: [
        'Data cleaning and preprocessing',
        'CSV integration and standardization',
        'Data quality assurance',
      ],
    },
    {
      name: 'Team Member 2',
      role: 'Frontend Developer',
      researchQuestions: [
        'How can we create an intuitive interface for exploring collision data?',
        'What visualizations best represent temporal and spatial patterns?',
      ],
      contributions: [
        'Dashboard UI/UX design',
        'Interactive visualization components',
        'Filter panel and search functionality',
      ],
    },
    {
      name: 'Team Member 3',
      role: 'Backend Developer',
      researchQuestions: [
        'How can we optimize data loading for large CSV files?',
        'What API structure best supports client-side filtering?',
      ],
      contributions: [
        'API route implementation',
        'Data parsing and transformation',
        'Performance optimization',
      ],
    },
    {
      name: 'Team Member 4',
      role: 'Data Analyst',
      researchQuestions: [
        'What trends exist in vehicle collision data over time?',
        'Which boroughs have the highest crash rates?',
      ],
      contributions: [
        'Statistical analysis',
        'Report generation logic',
        'Insight extraction',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <Link href="/">
              <h1 className="text-2xl font-bold text-gray-900 cursor-pointer">
                Vehicle Collisions Dashboard
              </h1>
            </Link>
            <nav className="space-x-4">
              <Link href="/">
                <span className="text-gray-600 hover:text-gray-900 cursor-pointer">Home</span>
              </Link>
              <Link href="/explore">
                <span className="text-gray-600 hover:text-gray-900 cursor-pointer">Explore</span>
              </Link>
              <Link href="/report">
                <span className="text-gray-600 hover:text-gray-900 cursor-pointer">Report</span>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Project Description */}
          <section className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">About the Project</h1>
            <p className="text-lg text-gray-700 mb-4">
              The Vehicle Collisions Dashboard is an interactive web application designed to explore
              and analyze vehicle collision data for New York City. This project was developed as part
              of a Data Engineering & Visualization course.
            </p>
            <p className="text-lg text-gray-700 mb-4">
              Our goal is to provide users with powerful tools to understand traffic safety patterns,
              identify trends, and generate insights from comprehensive collision data.
            </p>
            <h2 className="text-2xl font-bold text-gray-900 mt-6 mb-4">Key Features</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>Interactive data visualizations with Plotly.js</li>
              <li>Advanced filtering by borough, year, vehicle type, and more</li>
              <li>Natural language search query parsing</li>
              <li>Automated report generation with statistics and insights</li>
              <li>Responsive design for desktop and mobile devices</li>
            </ul>
          </section>

          {/* Technology Stack */}
          <section className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Technology Stack</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-900 mb-2">Frontend</h3>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Next.js 14</li>
                  <li>• React 18</li>
                  <li>• TailwindCSS</li>
                  <li>• Plotly.js</li>
                </ul>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-semibold text-green-900 mb-2">State Management</h3>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Zustand</li>
                  <li>• React Hooks</li>
                </ul>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <h3 className="font-semibold text-orange-900 mb-2">Data Processing</h3>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• PapaParse</li>
                  <li>• Node.js API Routes</li>
                </ul>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="font-semibold text-purple-900 mb-2">Deployment</h3>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Vercel</li>
                  <li>• Git/GitHub</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Project Goals */}
          <section className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Project Goals</h2>
            <div className="space-y-3 text-gray-700">
              <p>
                <strong className="text-gray-900">Data Accessibility:</strong> Make complex collision
                data accessible to users through intuitive interfaces and visualizations.
              </p>
              <p>
                <strong className="text-gray-900">Insight Generation:</strong> Enable users to discover
                patterns, trends, and insights through interactive exploration.
              </p>
              <p>
                <strong className="text-gray-900">Performance:</strong> Optimize data loading and
                processing for large datasets to ensure smooth user experience.
              </p>
              <p>
                <strong className="text-gray-900">Usability:</strong> Create a responsive, accessible
                dashboard that works seamlessly across devices.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

