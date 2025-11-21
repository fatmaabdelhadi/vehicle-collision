import Link from 'next/link';

function Error({ statusCode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-900 mb-4">
          {statusCode ? `Error ${statusCode}` : 'An Error Occurred'}
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          {statusCode === 404
            ? 'The page you are looking for does not exist.'
            : statusCode === 500
            ? 'An internal server error occurred.'
            : 'Something went wrong. Please try again later.'}
        </p>
        <Link href="/">
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
            Return Home
          </button>
        </Link>
      </div>
    </div>
  );
}

Error.getInitialProps = ({ res, err }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};

export default Error;

