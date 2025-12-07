import { NextApiRequest, NextApiResponse } from 'next';
import { ethers } from 'ethers';
import { courseAccessABI, courseAccessAddress } from '../../../../config/contracts';

export default async function handler(req: NextApiRequest, NextApiResponse) {
  const { id, address } = req.query;
  
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }
  
  if (!address) {
    return res.status(400).json({ message: 'Address parameter is required' });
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
    
    // Check if user can access the course
    const canAccess = await courseAccessContract.canAccessCourse(address, id);
    
    return res.status(200).json({ canAccess });
  } catch (error) {
    console.error('Error checking course access:', error);
    return res.status(500).json({ message: 'Failed to check course access', canAccess: false });
  }
}
