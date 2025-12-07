import { NextApiRequest, NextApiResponse } from 'next';
import { ethers } from 'ethers';
import { courseAccessABI, courseAccessAddress } from '../../../../config/contracts';

export default async function handler(req: NextApiRequest, NextApiResponse) {
  const { id } = req.query;
  
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }
  
  try {
    // Connect to provider (using environment variables in production)
    const provider = new ethers.JsonRpcProvider(process.env.RPC_URL || 'http://localhost:8545');
    
    // Create contract instance
    const courseAccessContract = new ethers.Contract(
      courseAccessAddress,
      courseAccessABI,
      provider
    );
    
    // Get course data
    const course = await courseAccessContract.getCourse(id);
    
    return res.status(200).json({
      name: course.name,
      isGated: course.isGated,
      contentURI: course.contentURI
    });
  } catch (error) {
    console.error('Error fetching course:', error);
    return res.status(500).json({ message: 'Failed to fetch course data' });
  }
}
