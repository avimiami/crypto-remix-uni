import { expect } from "chai";
import { ethers } from "hardhat";
import { Contract, Signer } from "ethers";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("EduFaucet", function () {
  let eduCoin: Contract;
  let eduFaucet: Contract;
  let owner: Signer;
  let user1: Signer;
  let user2: Signer;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();
    
    // Deploy EduCoin
    const EduCoin = await ethers.getContractFactory("EduCoin");
    eduCoin = await EduCoin.deploy();
    
    // Deploy EduFaucet
    const EduFaucet = await ethers.getContractFactory("EduFaucet");
    eduFaucet = await EduFaucet.deploy(await eduCoin.getAddress());
    
    // Set up EduCoin with faucet
    await eduCoin.setFaucetContract(await eduFaucet.getAddress());
    
    // Transfer tokens to faucet
    const faucetAllocation = await eduCoin.FAUCET_ALLOCATION();
    await eduCoin.transferToFaucet(faucetAllocation);
  });

  it("Should allow users to claim tokens", async function () {
    const user1Address = await user1.getAddress();
    const claimAmount = await eduFaucet.claimAmount();
    
    // User should be able to claim
    await expect(eduFaucet.connect(user1).claimTokens())
      .to.emit(eduFaucet, "TokensClaimed")
      .withArgs(user1Address, claimAmount, await time.latest());
    
    // Check user balance
    const user1Balance = await eduCoin.balanceOf(user1Address);
    expect(user1Balance).to.equal(claimAmount);
  });

  it("Should enforce cooldown period", async function () {
    // First claim
    await eduFaucet.connect(user1).claimTokens();
    
    // Trying to claim again immediately should fail
    await expect(eduFaucet.connect(user1).claimTokens())
      .to.be.revertedWith("Cooldown period not elapsed");
    
    // Advance time by less than cooldown period
    await time.increase(3 * 24 * 60 * 60); // 3 days
    
    // Should still fail
    await expect(eduFaucet.connect(user1).claimTokens())
      .to.be.revertedWith("Cooldown period not elapsed");
    
    // Advance time to complete cooldown period
    await time.increase(4 * 24 * 60 * 60); // 4 more days (total 7 days)
    
    // Should be able to claim now
    await expect(eduFaucet.connect(user1).claimTokens()).to.not.be.reverted;
  });

  it("Should allow owner to change claim amount", async function () {
    const newClaimAmount = ethers.parseEther("200");
    await eduFaucet.setClaimAmount(newClaimAmount);
    expect(await eduFaucet.claimAmount()).to.equal(newClaimAmount);
  });

  it("Should allow owner to change cooldown period", async function () {
    const newCooldown = 2 * 24 * 60 * 60; // 2 days
    await eduFaucet.setCooldownPeriod(newCooldown);
    expect(await eduFaucet.cooldownPeriod()).to.equal(newCooldown);
  });

  it("Should correctly report time until next claim", async function () {
    // Initial claim
    await eduFaucet.connect(user1).claimTokens();
    
    // Get cooldown period
    const cooldownPeriod = await eduFaucet.cooldownPeriod();
    
    // Check time until next claim
    const timeUntilNextClaim = await eduFaucet.timeUntilNextClaim(await user1.getAddress());
    expect(timeUntilNextClaim).to.be.closeTo(cooldownPeriod, 5); // Allow small deviation due to block time
    
    // Advance time partially
    const advanceTime = Number(cooldownPeriod) / 2;
    await time.increase(advanceTime);
    
    // Check updated time
    const updatedTime = await eduFaucet.timeUntilNextClaim(await user1.getAddress());
    expect(updatedTime).to.be.closeTo(cooldownPeriod - BigInt(advanceTime), 5);
  });

  it("Should return 0 for time until next claim when user can claim", async function () {
    // User who has never claimed should have 0 time until next claim
    expect(await eduFaucet.timeUntilNextClaim(await user2.getAddress())).to.equal(0);
    
    // User who claimed and waited the full period should have 0 time
    await eduFaucet.connect(user1).claimTokens();
    await time.increase(Number(await eduFaucet.cooldownPeriod()) + 10); // Add buffer
    expect(await eduFaucet.timeUntilNextClaim(await user1.getAddress())).to.equal(0);
  });
});
