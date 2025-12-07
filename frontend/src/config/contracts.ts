// Contract ABIs and addresses

// EduCoin ABI (simplified for frontend use)
export const eduCoinABI = [
  // Read functions
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address account) view returns (uint256)",
  "function TOTAL_SUPPLY() view returns (uint256)",
  "function FAUCET_ALLOCATION() view returns (uint256)",
  "function LIQUIDITY_TRIGGER() view returns (uint256)",
  "function totalDistributed() view returns (uint256)",
  "function liquidityTriggered() view returns (bool)",
  
  // Events
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event LiquidityTriggered(uint256 amount)"
];

// EduFaucet ABI (simplified for frontend use)
export const eduFaucetABI = [
  // Read functions
  "function claimAmount() view returns (uint256)",
  "function cooldownPeriod() view returns (uint256)",
  "function lastClaimedAt(address) view returns (uint256)",
  "function canClaim(address user) view returns (bool)",
  "function timeUntilNextClaim(address user) view returns (uint256)",
  
  // Write functions
  "function claimTokens()",
  
  // Events
  "event TokensClaimed(address indexed user, uint256 amount, uint256 timestamp)"
];

// CourseAccess ABI (simplified for frontend use)
export const courseAccessABI = [
  // Read functions
  "function getCourseCount() view returns (uint256)",
  "function getCourse(uint256 courseId) view returns (string name, bool isGated, string contentURI)",
  "function canAccessCourse(address user, uint256 courseId) view returns (bool)",
  
  // Events
  "event CourseAdded(uint256 indexed courseId, string name, bool isGated)",
  "event CourseUpdated(uint256 indexed courseId, string name, bool isGated)"
];

// Contract addresses (these would be updated after deployment)
export const eduCoinAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
export const eduFaucetAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
export const courseAccessAddress = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
