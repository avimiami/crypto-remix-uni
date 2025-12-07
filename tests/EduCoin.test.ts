import { expect } from "chai";
import { ethers } from "hardhat";
import { Contract, Signer } from "ethers";

describe("EduCoin", function () {
  let eduCoin: Contract;
  let owner: Signer;
  let faucet: Signer;
  let liquidityPool: Signer;
  let user: Signer;

  beforeEach(async function () {
    [owner, faucet, liquidityPool, user] = await ethers.getSigners();
    
    const EduCoin = await ethers.getContractFactory("EduCoin");
    eduCoin = await EduCoin.deploy();
  });

  it("Should have correct name and symbol", async function () {
    expect(await eduCoin.name()).to.equal("Education Coin");
    expect(await eduCoin.symbol()).to.equal("EDU-COIN");
  });

  it("Should mint total supply to contract on deployment", async function () {
    const totalSupply = await eduCoin.TOTAL_SUPPLY();
    const contractBalance = await eduCoin.balanceOf(await eduCoin.getAddress());
    expect(contractBalance).to.equal(totalSupply);
  });

  it("Should set faucet contract", async function () {
    await eduCoin.setFaucetContract(await faucet.getAddress());
    expect(await eduCoin.faucetContract()).to.equal(await faucet.getAddress());
  });

  it("Should set liquidity pool", async function () {
    await eduCoin.setLiquidityPool(await liquidityPool.getAddress());
    expect(await eduCoin.liquidityPool()).to.equal(await liquidityPool.getAddress());
  });

  it("Should transfer tokens to faucet", async function () {
    await eduCoin.setFaucetContract(await faucet.getAddress());
    
    const faucetAllocation = await eduCoin.FAUCET_ALLOCATION();
    await eduCoin.transferToFaucet(faucetAllocation);
    
    const faucetBalance = await eduCoin.balanceOf(await faucet.getAddress());
    expect(faucetBalance).to.equal(faucetAllocation);
  });

  it("Should not allow transferring more than faucet allocation", async function () {
    await eduCoin.setFaucetContract(await faucet.getAddress());
    
    const faucetAllocation = await eduCoin.FAUCET_ALLOCATION();
    const excessAmount = faucetAllocation + 1n;
    
    await expect(eduCoin.transferToFaucet(excessAmount))
      .to.be.revertedWith("Exceeds faucet allocation");
  });

  it("Should only allow faucet to distribute tokens", async function () {
    await eduCoin.setFaucetContract(await faucet.getAddress());
    await eduCoin.transferToFaucet(await eduCoin.FAUCET_ALLOCATION());
    
    const userAddress = await user.getAddress();
    const distributionAmount = ethers.parseEther("100");
    
    // Non-faucet address should not be able to distribute
    await expect(eduCoin.distributeFaucet(userAddress, distributionAmount))
      .to.be.revertedWith("Only faucet can distribute");
    
    // Faucet should be able to distribute
    await expect(eduCoin.connect(faucet).distributeFaucet(userAddress, distributionAmount))
      .to.not.be.reverted;
    
    const userBalance = await eduCoin.balanceOf(userAddress);
    expect(userBalance).to.equal(distributionAmount);
  });

  it("Should trigger liquidity when distribution reaches threshold", async function () {
    await eduCoin.setFaucetContract(await faucet.getAddress());
    await eduCoin.setLiquidityPool(await liquidityPool.getAddress());
    await eduCoin.transferToFaucet(await eduCoin.FAUCET_ALLOCATION());
    
    const userAddress = await user.getAddress();
    const liquidityTrigger = await eduCoin.LIQUIDITY_TRIGGER();
    
    // Distribute just below the trigger point
    await eduCoin.connect(faucet).distributeFaucet(userAddress, liquidityTrigger - 1n);
    expect(await eduCoin.liquidityTriggered()).to.be.false;
    
    // Distribute the remaining to trigger liquidity
    await expect(eduCoin.connect(faucet).distributeFaucet(userAddress, 1n))
      .to.emit(eduCoin, "LiquidityTriggered");
    
    expect(await eduCoin.liquidityTriggered()).to.be.true;
    
    // Check if tokens were sent to liquidity pool
    const liquidityPoolBalance = await eduCoin.balanceOf(await liquidityPool.getAddress());
    const expectedAmount = await eduCoin.TOTAL_SUPPLY() - liquidityTrigger;
    expect(liquidityPoolBalance).to.equal(expectedAmount);
  });
});
