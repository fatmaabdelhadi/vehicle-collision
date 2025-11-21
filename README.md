# Vehicle Collisions Dashboard

An interactive web application for exploring and analyzing vehicle collision data in New York City. Built with Next.js, React, Plotly.js, and TailwindCSS.

## 🎯 Project Overview

The Vehicle Collisions Dashboard provides a comprehensive interface for exploring vehicle collision data in NYC. Users can filter data by borough, year, vehicle type, contributing factors, and more, with interactive visualizations that update in real-time.

## ✨ Features

- **Interactive Visualizations**: Multiple chart types including bar charts, line charts, heatmaps, maps, and pie charts
- **Advanced Filtering**: Filter by borough, year, vehicle type, contributing factor, person type, and injury type
- **Natural Language Search**: Search queries automatically parse boroughs, years, person types, and injury types
- **Dynamic Reports**: Generate comprehensive reports with key statistics and insights
- **Responsive Design**: Optimized for both desktop and mobile devices
- **Performance Optimized**: Efficient data loading and memoized computations for large datasets

## 🛠️ Technology Stack

- **Framework**: Next.js 14
- **UI Library**: React 18
- **Styling**: TailwindCSS
- **Charts**: Plotly.js
- **State Management**: Zustand
- **Data Parsing**: PapaParse
- **Deployment**: Vercel-ready

## 📋 Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

## 🚀 Getting Started

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd vehicle-collisions
```

2. Install dependencies:
```bash
npm install
# or
yarn install
```

3. Ensure the CSV file is in place:
   - The dataset file should be located at `public/data/integrated_cleaned_persons.csv`
   - If the file is large (>200MB), make sure it's properly copied to this location

### Running Locally

1. Start the development server:
```bash
npm run dev
# or
yarn dev
```

2. Open your browser and navigate to:
```
http://localhost:3000
```

### Building for Production

1. Build the application:
```bash
npm run build
# or
yarn build
```

2. Start the production server:
```bash
npm start
# or
yarn start
```

## 📁 Project Structure

```
vehicle-collisions/
├── components/
│   ├── Charts/
│   │   ├── BarChart.jsx       # Crashes per borough
│   │   ├── LineChart.jsx      # Crashes over time
│   │   ├── Heatmap.jsx        # Hour vs day of week
│   │   ├── MapPlot.jsx        # NYC map visualization
│   │   └── PieChart.jsx       # Contributing factors
│   ├── FilterPanel.jsx        # Filter controls
│   └── SearchBar.jsx          # Search with NLP parsing
├── pages/
│   ├── api/
│   │   └── loadData.js        # CSV loading API route
│   ├── index.jsx              # Home page
│   ├── explore.jsx            # Main dashboard
│   ├── report.jsx             # Report generation
│   ├── about.jsx              # Team information
│   └── _app.js                # App wrapper
├── public/
│   └── data/
│       └── integrated_cleaned_persons.csv  # Dataset
├── store/
│   └── useStore.js            # Zustand state management
├── styles/
│   └── globals.css            # Global styles
├── next.config.js             # Next.js configuration
├── tailwind.config.js         # TailwindCSS configuration
└── package.json               # Dependencies
```

## 🔧 Configuration

### Mapbox Token (Optional)

For enhanced map visualizations, you can add a Mapbox access token:

1. Create a `.env.local` file in the root directory
2. Add your Mapbox token:
```
NEXT_PUBLIC_MAPBOX_TOKEN=your_mapbox_token_here
```

Note: The application works without a Mapbox token, but the map visualization will use OpenStreetMap instead.

## 📊 Data Format

The application expects a CSV file with the following columns (or similar):
- `BOROUGH`: Borough name
- `CRASH_DATETIME_x` or `CRASH_DATETIME_y`: Crash date/time
- `VEHICLE TYPE CODE 1-5`: Vehicle types
- `CONTRIBUTING FACTOR VEHICLE 1-5`: Contributing factors
- `NUMBER OF PERSONS INJURED/KILLED`: Injury statistics
- `PERSON_TYPE`: Person type (Pedestrian, Cyclist, Occupant)
- And other relevant columns

## 🚢 Deployment to Vercel

1. **Prepare the repository**:
   - Ensure all files are committed to Git
   - Push to GitHub, GitLab, or Bitbucket

2. **Deploy to Vercel**:
   - Visit [vercel.com](https://vercel.com)
   - Import your repository
   - Vercel will automatically detect Next.js and configure the build settings
   - Click "Deploy"

3. **Environment Variables** (if needed):
   - Add any environment variables in the Vercel dashboard
   - For example: `NEXT_PUBLIC_MAPBOX_TOKEN`

4. **Verify Deployment**:
   - Once deployed, Vercel will provide a URL
   - Test all features to ensure everything works correctly

### Important Notes for Deployment

- **Large CSV Files**: If your CSV file is very large (>200MB), consider:
  - Using serverless functions with increased timeout limits
  - Implementing pagination or data sampling
  - Using a database instead of CSV for production

- **Build Time**: Large datasets may increase build time. Consider:
  - Optimizing data loading
  - Using incremental static regeneration (ISR)
  - Pre-processing data before deployment

## 👥 Team Members

### Team Member 1 - Data Engineer
- **Research Questions**: 
  - What are the most common contributing factors to vehicle collisions?
  - How do crash patterns vary by borough and time of day?
- **Contributions**: 
  - Data cleaning and preprocessing
  - CSV integration and standardization
  - Data quality assurance

### Team Member 2 - Frontend Developer
- **Research Questions**: 
  - How can we create an intuitive interface for exploring collision data?
  - What visualizations best represent temporal and spatial patterns?
- **Contributions**: 
  - Dashboard UI/UX design
  - Interactive visualization components
  - Filter panel and search functionality

### Team Member 3 - Backend Developer
- **Research Questions**: 
  - How can we optimize data loading for large CSV files?
  - What API structure best supports client-side filtering?
- **Contributions**: 
  - API route implementation
  - Data parsing and transformation
  - Performance optimization

### Team Member 4 - Data Analyst
- **Research Questions**: 
  - What trends exist in vehicle collision data over time?
  - Which boroughs have the highest crash rates?
- **Contributions**: 
  - Statistical analysis
  - Report generation logic
  - Insight extraction

## 📝 Usage Guide

### Exploring Data

1. Navigate to the "Explore Data" page
2. Use the filter panel on the left to refine your search:
   - Select a borough, year, vehicle type, etc.
   - Or use the search bar with natural language queries
3. Click "Generate Report" to view a comprehensive report
4. All visualizations update automatically based on your filters

### Generating Reports

1. Apply desired filters on the Explore page
2. Click "Generate Report" button
3. View comprehensive statistics and insights
4. Print or export the report as PDF using browser print functionality

### Search Examples

Try these natural language queries:
- "Brooklyn 2022 pedestrian crashes"
- "Manhattan cyclist killed"
- "Queens 2020"
- "pedestrian injured"

## 🐛 Troubleshooting

### Data Not Loading

- Verify the CSV file exists at `public/data/integrated_cleaned_persons.csv`
- Check the browser console for errors
- Ensure the file is not corrupted
- Check API route logs for parsing errors

### Performance Issues

- Large datasets may take time to load initially
- Filters are memoized for performance
- Consider reducing the dataset size for testing

### Build Errors

- Ensure all dependencies are installed: `npm install`
- Check Node.js version (18+ required)
- Clear `.next` folder and rebuild

## 📄 License

This project is part of a Data Engineering & Visualization course project.

## 🙏 Acknowledgments

- NYC Open Data for providing collision data
- Plotly.js team for excellent charting library
- Next.js team for the amazing framework
- Vercel for seamless deployment platform

---

**Built with ❤️ by the Vehicle Collisions Dashboard Team**

