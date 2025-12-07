// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "./EduCoin.sol";

contract EduFaucet is Ownable {
    EduCoin public eduCoin;
    uint256 public claimAmount = 100 * 10**18; // 100 EDU-COIN per claim
    uint256 public cooldownPeriod = 1 weeks;
    
    mapping(address => uint256) public lastClaimedAt;
    
    event TokensClaimed(address indexed user, uint256 amount, uint256 timestamp);
    
    constructor(address _eduCoinAddress) Ownable(msg.sender) {
        eduCoin = EduCoin(_eduCoinAddress);
    }
    
    function claimTokens() external {
        require(canClaim(msg.sender), "Cooldown period not elapsed");
        
        lastClaimedAt[msg.sender] = block.timestamp;
        eduCoin.distributeFaucet(msg.sender, claimAmount);
        
        emit TokensClaimed(msg.sender, claimAmount, block.timestamp);
    }
    
    function canClaim(address user) public view returns (bool) {
        return block.timestamp >= lastClaimedAt[user] + cooldownPeriod || lastClaimedAt[user] == 0;
    }
    
    function setClaimAmount(uint256 _claimAmount) external onlyOwner {
        claimAmount = _claimAmount;
    }
    
    function setCooldownPeriod(uint256 _cooldownPeriod) external onlyOwner {
        cooldownPeriod = _cooldownPeriod;
    }
    
    function timeUntilNextClaim(address user) external view returns (uint256) {
        if (canClaim(user)) {
            return 0;
        }
        return lastClaimedAt[user] + cooldownPeriod - block.timestamp;
    }
}
