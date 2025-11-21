export default async function handler(req, res) {
  try {
    return res.status(200).json({ 
      message: 'API is working',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return res.status(500).json({ 
      error: 'Test failed',
      details: error.message
    });
  }
}

