// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract EduCoin is ERC20, Ownable {
    uint256 public constant TOTAL_SUPPLY = 21_000_000 * 10**18;
    uint256 public constant FAUCET_ALLOCATION = (TOTAL_SUPPLY * 30) / 100;
    uint256 public constant LIQUIDITY_TRIGGER = TOTAL_SUPPLY / 2;
    
    uint256 public totalDistributed;
    bool public liquidityTriggered;
    address public faucetContract;
    address public liquidityPool;
    
    event LiquidityTriggered(uint256 amount);
    
    constructor() ERC20("Education Coin", "EDU-COIN") Ownable(msg.sender) {
        // Initially mint tokens to this contract
        _mint(address(this), TOTAL_SUPPLY);
    }
    
    function setFaucetContract(address _faucetContract) external onlyOwner {
        require(_faucetContract != address(0), "Invalid faucet address");
        faucetContract = _faucetContract;
    }
    
    function setLiquidityPool(address _liquidityPool) external onlyOwner {
        require(_liquidityPool != address(0), "Invalid liquidity pool address");
        liquidityPool = _liquidityPool;
    }
    
    function transferToFaucet(uint256 amount) external onlyOwner {
        require(faucetContract != address(0), "Faucet not set");
        require(amount <= FAUCET_ALLOCATION, "Exceeds faucet allocation");
        
        IERC20(address(this)).transfer(faucetContract, amount);
    }
    
    function distributeFaucet(address to, uint256 amount) external {
        require(msg.sender == faucetContract, "Only faucet can distribute");
        require(totalDistributed + amount <= FAUCET_ALLOCATION, "Exceeds faucet allocation");
        
        totalDistributed += amount;
        IERC20(address(this)).transfer(to, amount);
        
        // Check if liquidity should be triggered
        if (!liquidityTriggered && totalDistributed >= LIQUIDITY_TRIGGER) {
            triggerLiquidity();
        }
    }
    
    function triggerLiquidity() internal {
        require(!liquidityTriggered, "Liquidity already triggered");
        require(liquidityPool != address(0), "Liquidity pool not set");
        
        liquidityTriggered = true;
        uint256 remainingTokens = TOTAL_SUPPLY - totalDistributed;
        
        IERC20(address(this)).transfer(liquidityPool, remainingTokens);
        
        emit LiquidityTriggered(remainingTokens);
    }
}
